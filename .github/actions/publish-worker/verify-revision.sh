#!/usr/bin/env bash
set -euo pipefail

printf '%s\n' "$GITHUB_SHA" | cmp - exampleSite/public/version.txt
case "$GITHUB_EVENT_NAME" in
  pull_request)
    # A base update can change the test merge without changing the PR head.
    pr=$(gh api "repos/$GITHUB_REPOSITORY/pulls/$PR_NUMBER")
    if ! jq -e --arg head "$PR_HEAD_SHA" --arg merge "$GITHUB_SHA" '
      .state == "open" and .base.ref == "main" and .head.sha == $head
      and .mergeable == true and .merge_commit_sha == $merge
    ' <<< "$pr" >/dev/null; then
      echo "::error::PR #$PR_NUMBER must be open against main with a current head and confirmed test merge. Refusing to update its Preview."
      exit 1
    fi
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
