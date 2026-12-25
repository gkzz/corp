#!/usr/bin/env bash
set -euo pipefail

version=$(sed -n 's/.*"@playwright\/test": "\([0-9.]*\)".*/\1/p' tests/package.json)
test -n "$version"
mkdir -p test-results tests/visual/snapshots
snapshots=ro
if [[ ${2:-} == --update-snapshots=changed ]]; then
  snapshots=rw
fi

docker run --rm --init --network none --shm-size=1g \
  --user "$(id -u):$(id -g)" -e HOME=/tmp -w /work \
  -v "$PWD/playwright.config.ts:/work/playwright.config.ts:ro" \
  -v "$PWD/tests/node_modules:/work/node_modules:ro" \
  -v "$PWD/exampleSite/public:/work/exampleSite/public:ro" \
  -v "$PWD/tests/site.ts:/work/tests/site.ts:ro" \
  -v "$PWD/tests/integration:/work/tests/integration:ro" \
  -v "$PWD/tests/fixtures/consumer/public:/work/tests/fixtures/consumer/public:ro" \
  -v "$PWD/tests/visual/pages.spec.ts:/work/tests/visual/pages.spec.ts:ro" \
  -v "$PWD/tests/visual/snapshots:/work/tests/visual/snapshots:$snapshots" \
  -v "$PWD/test-results:/work/test-results" \
  "mcr.microsoft.com/playwright:v$version-noble" \
  node node_modules/@playwright/test/cli.js test "$@"
