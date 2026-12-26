#!/usr/bin/env bash
set -euo pipefail

if [[ "$GITHUB_EVENT_NAME" == workflow_run ]]; then
  jq -e '
    .action == "completed" and
    (.repository.id as $repo | .workflow_run |
      .event == "pull_request" and .conclusion == "success" and
      .head_repository.id == $repo and .actor.login != "dependabot[bot]" and
      (.pull_requests | length) == 1 and .pull_requests[0].base.ref == "main" and
      .pull_requests[0].head.sha == .head_sha)
  ' "$GITHUB_EVENT_PATH" >/dev/null || { echo "::error::Invalid Preview build run"; exit 1; }
fi

config="$GITHUB_WORKSPACE/wrangler.jsonc"
if [[ ! -f "$config" || ! -s "$config" || -L "$config" ]]; then
  echo "::error::Expected wrangler.jsonc from a trusted private checkout."
  exit 1
fi
[[ "$ARTIFACT_ID" =~ ^[1-9][0-9]*$ ]] || { echo "::error::Missing or invalid artifact ID"; exit 1; }
# pnpm/action-setup joins this input to GITHUB_WORKSPACE, even for remote actions.
manifest=$(realpath -e --relative-to="$GITHUB_WORKSPACE" "$GITHUB_ACTION_PATH/package.json")
printf 'manifest=%s\n' "$manifest" >> "$GITHUB_OUTPUT"
