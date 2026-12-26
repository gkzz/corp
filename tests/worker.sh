#!/usr/bin/env bash
# Exercise the same entry points used by the composite action, without credentials.
set -euo pipefail
source_dir="$PWD/.github/actions/publish-worker"
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
cd "$work"
unset GH_TOKEN GITHUB_TOKEN CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID
action="$work/remote action"
mkdir -p "$action/node_modules/.bin" "$work/site"
cp "$source_dir"/{prepare.sh,verify-revision.sh,preview.mjs,package.json,pnpm-lock.yaml} "$action/"
cd "$work/site"
export GITHUB_WORKSPACE="$PWD" GITHUB_ACTION_PATH="$action" GITHUB_OUTPUT="$PWD/output" GITHUB_STEP_SUMMARY="$PWD/summary"
export GITHUB_REPOSITORY=example/site GITHUB_EVENT_NAME=pull_request GITHUB_SHA=merge1
export PR_NUMBER=17 PR_HEAD_SHA=head1 PREVIEW_NAME=pr-17
mkdir -p examples/demo-1/public
printf '%s\n' "$GITHUB_SHA" > examples/demo-1/public/version.txt

cat > gh <<'MOCK'
#!/usr/bin/env bash
set -eu
case "$*" in
  'api repos/example/site/pulls/17')
    if [[ -n "${FIRST_PR:-}" && ! -s waits ]]; then echo "$FIRST_PR"; else echo "$PR_JSON"; fi ;;
  'api repos/example/site/git/ref/heads/main --jq .object.sha') echo "$MAIN_SHA" ;;
  *) exit 2 ;;
esac
exit "${API_STATUS:-0}"
MOCK
cat > "$action/node_modules/.bin/wrangler" <<'MOCK'
#!/usr/bin/env bash
[[ "$*" == 'preview --config wrangler.jsonc --name pr-17 --json' ]] || exit 2
printf '%s\n' "$RESPONSE"
exit "${WRANGLER_STATUS:-0}"
MOCK
cat > sleep <<'MOCK'
#!/usr/bin/env bash
echo "$*" >> waits
MOCK
chmod +x gh sleep "$action/node_modules/.bin/wrangler"
export PATH="$PWD:$PATH"

reject() {
  local label=$1
  shift
  if "$@" >log 2>&1; then
    echo "Expected failure: $label" >&2
    exit 1
  fi
  echo "Rejected: $label"
}

export ARTIFACT_ID=42
echo "{}" > package.json
ln -s package.json wrangler.jsonc
reject "symlink config" bash "$action/prepare.sh"
unlink wrangler.jsonc
echo "{}" > wrangler.jsonc
ARTIFACT_ID=bad reject "invalid artifact ID" bash "$action/prepare.sh"
bash "$action/prepare.sh"
manifest=$(sed -n "s/^manifest=//p" output)
[[ -n "$manifest" && "$manifest" != /* ]]
[[ "$manifest" -ef "$action/package.json" ]]
[[ "$(dirname "$manifest")/pnpm-lock.yaml" -ef "$action/pnpm-lock.yaml" ]]

verify=(bash "$action/verify-revision.sh")
export PR_JSON='{"state":"open","base":{"ref":"main"},"head":{"sha":"head1"},"mergeable":true,"merge_commit_sha":"merge1"}'
"${verify[@]}"
echo 'Accepted: current PR'
PR_HEAD_SHA=old reject 'stale head' "${verify[@]}"
PR_JSON=$(jq '.merge_commit_sha="merge2"' <<< "$PR_JSON") reject 'same head, stale merge' "${verify[@]}"
PR_JSON=$(jq '.merge_commit_sha=null' <<< "$PR_JSON") reject 'missing merge SHA' "${verify[@]}"
pending=$(jq '.mergeable=null' <<< "$PR_JSON")
FIRST_PR="$pending" "${verify[@]}"
printf '5\n' | cmp - waits
: > waits
FIRST_PR="$pending" PR_JSON=$(jq '.head.sha="head2"' <<< "$PR_JSON") \
  reject 'head changed during retry' "${verify[@]}"
printf '5\n' | cmp - waits
: > waits
PR_JSON="$pending" reject 'pending merge calculation' "${verify[@]}"
printf '5\n5\n' | cmp - waits
PR_JSON=$(jq '.mergeable=false' <<< "$PR_JSON") reject 'conflicting PR' "${verify[@]}"
PR_JSON=$(jq '.state="closed"' <<< "$PR_JSON") reject 'closed PR' "${verify[@]}"
PR_JSON=$(jq '.base.ref="other"' <<< "$PR_JSON") reject 'retargeted PR' "${verify[@]}"
API_STATUS=1 reject 'API error despite valid JSON' "${verify[@]}"

(
  export GITHUB_EVENT_NAME=workflow_run GITHUB_EVENT_PATH="$PWD/event.json"
  export GITHUB_SHA=publisher
  event='{"action":"completed","repository":{"id":1},"workflow_run":{
    "event":"pull_request","conclusion":"success","actor":{"login":"author"},
    "head_repository":{"id":1},"head_sha":"head1",
    "pull_requests":[{"number":17,"head":{"sha":"head1"},"base":{"ref":"main"}}]}}'
  echo "$event" > event.json
  bash "$action/prepare.sh"
  for change in '.conclusion="failure"' '.event="push"' '.head_repository.id=2' \
    '.actor.login="dependabot[bot]"' '.pull_requests=[]' '.pull_requests += .pull_requests' \
    '.pull_requests[0].base.ref="other"' '.head_sha="old"'; do
    jq ".workflow_run |= ($change)" <<< "$event" > event.json
    reject "$change" bash "$action/prepare.sh"
  done
  merge=0123456789abcdef0123456789abcdef01234567
  printf '%s\n' "$merge" > examples/demo-1/public/version.txt
  PR_JSON=$(jq --arg sha "$merge" '.merge_commit_sha=$sha' <<< "$PR_JSON")
  "${verify[@]}"
  PR_HEAD_SHA=old reject 'stale source run head' "${verify[@]}"
  printf '%040d\n' 0 > examples/demo-1/public/version.txt
  reject 'stale source run merge' "${verify[@]}"
  printf '%s\nextra\n' "$merge" > examples/demo-1/public/version.txt
  reject 'multiline marker' "${verify[@]}"
)
printf '%s\n' "$GITHUB_SHA" > examples/demo-1/public/version.txt
export GITHUB_EVENT_NAME=push MAIN_SHA="$GITHUB_SHA"
"${verify[@]}"
echo 'Accepted: current main'
MAIN_SHA=new reject 'stale main' "${verify[@]}"
API_STATUS=1 reject 'main API error' "${verify[@]}"
echo wrong > examples/demo-1/public/version.txt
reject 'wrong artifact revision' "${verify[@]}"

accept_preview() {
  local expected=$1
  : > output
  : > summary
  node "$action/preview.mjs"
  printf 'url=%s\n' "$expected" | cmp - output
  printf '[Open pr-17](<%s>)\n' "$expected" | cmp - summary
}

reject_preview() {
  : > output
  : > summary
  reject "$1" node "$action/preview.mjs"
  if [[ -s output || -s summary ]]; then
    echo "Unexpected GitHub output for $1" >&2
    exit 1
  fi
}

RESPONSE='{"preview":{"urls":["https://pr-17.example.org/path"]},"deployment":{"urls":["https://deploy.example.org"]}}' \
  accept_preview 'https://pr-17.example.org/path'
RESPONSE='{"preview":{"urls":["http://example.org","https://","https://pr-17.example.org","https://other.example.org"]}}' \
  accept_preview 'https://pr-17.example.org/'

RESPONSE='{"preview_urls":["https://pr-17.example.org"]}' reject_preview 'structured file output'
RESPONSE='{"deployment":{"urls":["https://deploy.example.org"]}}' reject_preview 'deployment only'
RESPONSE='{"preview":{"urls":"https://pr-17.example.org"}}' reject_preview 'URL string instead of array'
RESPONSE='{"preview":' reject_preview 'malformed JSON'
RESPONSE='{"preview":{"urls":[]}}' reject_preview 'empty URL list'
RESPONSE='{"preview":{"urls":["https://","https:///path"]}}' reject_preview 'missing host'
RESPONSE='{"preview":{"urls":["http://example.org"]}}' reject_preview 'insecure URL'
RESPONSE='{"preview":{"urls":null}}' reject_preview 'null URL list'
RESPONSE='{"preview":{"urls":["https://user@example.org"]}}' reject_preview 'URL with user info'
RESPONSE='{"preview":{"urls":["https://example.org/\nextra=value"]}}' reject_preview 'URL with newline'
WRANGLER_STATUS=1 RESPONSE='{"preview":{"urls":["https://pr-17.example.org"]}}' reject_preview 'Wrangler error despite valid JSON'
