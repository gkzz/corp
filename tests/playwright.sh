#!/usr/bin/env bash
set -euo pipefail

version=$(sed -n 's/.*"@playwright\/test": "\([0-9.]*\)".*/\1/p' tests/package.json)
manifest=tests/node_modules/@playwright/test/package.json
if [[ -z $version || ! -f $manifest ]] || ! grep -Fq "\"version\": \"$version\"" "$manifest"; then
  echo "Missing or mismatched @playwright/test. Run mise run test:install." >&2
  exit 1
fi
mkdir -p test-results tests/visual/snapshots
mounts=(-v "$PWD/tests:/work/tests:ro")
if [[ ${1:-} == tests/visual/ && ${2:-} == --update-snapshots=changed ]]; then
  mounts+=(-v "$PWD/tests/visual/snapshots:/work/tests/visual/snapshots:rw")
fi

docker run --rm --init --network none --shm-size=1g \
  --user "$(id -u):$(id -g)" -e HOME=/tmp -w /work \
  "${mounts[@]}" \
  -v "$PWD/exampleSite/public:/work/exampleSite/public:ro" \
  -v "$PWD/examples/professional/public:/work/examples/professional/public:ro" \
  -v "$PWD/test-results:/work/test-results" \
  "mcr.microsoft.com/playwright:v$version-noble" \
  node tests/node_modules/@playwright/test/cli.js test --config tests/playwright.config.ts "$@"
