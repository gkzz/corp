#!/usr/bin/env bash
set -euo pipefail

marker="$GITHUB_WORKSPACE/examples/demo-1/public/version.txt"
revision="$GITHUB_SHA"
if [[ "$GITHUB_EVENT_NAME" == workflow_run ]]; then
  # GITHUB_SHA belongs to the publisher. Check the build marker against the live PR below.
  IFS= read -r revision < "$marker"
  [[ "$revision" =~ ^[0-9a-f]{40}$ ]]
fi
printf '%s\n' "$revision" | cmp - "$marker"
case "$GITHUB_EVENT_NAME" in
  pull_request|workflow_run)
    # A base update can change the test merge without changing the PR head.
    for attempt in 1 2 3; do
      pr=$(gh api "repos/$GITHUB_REPOSITORY/pulls/$PR_NUMBER")
      jq -e --arg head "$PR_HEAD_SHA" '
        .state == "open" and .base.ref == "main" and .head.sha == $head
      ' <<< "$pr" >/dev/null || break
      if jq -e --arg merge "$revision" '.mergeable == true and .merge_commit_sha == $merge' <<< "$pr" >/dev/null; then
        exit 0
      fi
      jq -e 'has("mergeable") and .mergeable == null' <<< "$pr" >/dev/null || break
      if (( attempt < 3 )); then sleep 5; fi
    done
    echo "::error::PR #$PR_NUMBER must be open against main with a current head and confirmed test merge. Refusing to update its Preview."
    exit 1
    ;;
  push)
    head_sha=$(gh api "repos/$GITHUB_REPOSITORY/git/ref/heads/main" --jq '.object.sha')
    if [[ "$head_sha" != "$GITHUB_SHA" ]]; then
      echo "::error::main now points to $head_sha. Refusing to deploy $GITHUB_SHA."
      exit 1
    fi
    ;;
  *) exit 1 ;;
esac
