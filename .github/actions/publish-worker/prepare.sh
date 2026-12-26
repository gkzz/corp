#!/usr/bin/env bash
set -euo pipefail

config="$GITHUB_WORKSPACE/wrangler.jsonc"
if [[ ! -f "$config" || ! -s "$config" || -L "$config" ]]; then
  echo "::error::Expected wrangler.jsonc from a trusted private checkout."
  exit 1
fi
[[ "$ARTIFACT_ID" =~ ^[1-9][0-9]*$ ]] || { echo "::error::Missing or invalid artifact ID"; exit 1; }
# pnpm/action-setup joins this input to GITHUB_WORKSPACE, even for remote actions.
manifest=$(realpath -e --relative-to="$GITHUB_WORKSPACE" "$GITHUB_ACTION_PATH/package.json")
printf 'manifest=%s\n' "$manifest" >> "$GITHUB_OUTPUT"
