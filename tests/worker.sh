#!/usr/bin/env bash
# Exercise the same entry points used by the composite action, without credentials.
set -euo pipefail
action="$PWD/.github/actions/publish-worker"
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
cd "$work"
unset GH_TOKEN GITHUB_TOKEN CLOUDFLARE_API_TOKEN CLOUDFLARE_ACCOUNT_ID
export GITHUB_ACTION_PATH="$PWD" GITHUB_OUTPUT="$PWD/output" GITHUB_STEP_SUMMARY="$PWD/summary"
export GITHUB_REPOSITORY=example/site GITHUB_EVENT_NAME=pull_request GITHUB_SHA=merge1
export PR_NUMBER=17 PR_HEAD_SHA=head1 PREVIEW_NAME=pr-17
mkdir -p node_modules/.bin exampleSite/public
printf '%s\n' "$GITHUB_SHA" > exampleSite/public/version.txt

cat > gh <<'MOCK'
#!/usr/bin/env bash
set -eu
case "$*" in
  'api repos/example/site/pulls/17') echo "$PR_JSON" ;;
  'api repos/example/site/git/ref/heads/main --jq .object.sha') echo "$MAIN_SHA" ;;
  *) exit 2 ;;
esac
exit "${API_STATUS:-0}"
MOCK
cat > node_modules/.bin/wrangler <<'MOCK'
#!/usr/bin/env bash
[[ "$*" == 'preview --config wrangler.jsonc --name pr-17 --json' ]] || exit 2
printf '%s\n' "$RESPONSE"
exit "${WRANGLER_STATUS:-0}"
MOCK
chmod +x gh node_modules/.bin/wrangler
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

verify=(bash "$action/verify-revision.sh")
export PR_JSON='{"state":"open","base":{"ref":"main"},"head":{"sha":"head1"},"mergeable":true,"merge_commit_sha":"merge1"}'
"${verify[@]}"
echo 'Accepted: current PR'
PR_HEAD_SHA=old reject 'stale head' "${verify[@]}"
PR_JSON=$(jq '.merge_commit_sha="merge2"' <<< "$PR_JSON") reject 'same head, stale merge' "${verify[@]}"
PR_JSON=$(jq '.merge_commit_sha=null' <<< "$PR_JSON") reject 'missing merge SHA' "${verify[@]}"
PR_JSON=$(jq '.mergeable=null' <<< "$PR_JSON") reject 'pending merge calculation' "${verify[@]}"
PR_JSON=$(jq '.mergeable=false' <<< "$PR_JSON") reject 'conflicting PR' "${verify[@]}"
PR_JSON=$(jq '.state="closed"' <<< "$PR_JSON") reject 'closed PR' "${verify[@]}"
PR_JSON=$(jq '.base.ref="other"' <<< "$PR_JSON") reject 'retargeted PR' "${verify[@]}"
API_STATUS=1 reject 'API error despite valid JSON' "${verify[@]}"

export GITHUB_EVENT_NAME=push MAIN_SHA="$GITHUB_SHA"
"${verify[@]}"
echo 'Accepted: current main'
MAIN_SHA=new reject 'stale main' "${verify[@]}"
API_STATUS=1 reject 'main API error' "${verify[@]}"
echo wrong > exampleSite/public/version.txt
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
