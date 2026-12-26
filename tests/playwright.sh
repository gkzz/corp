#!/usr/bin/env bash
set -euo pipefail

version=$(sed -n 's/.*"@playwright\/test": "\([0-9.]*\)".*/\1/p' tests/package.json)
manifest=tests/node_modules/@playwright/test/package.json
if [[ -z $version || ! -f $manifest ]] || ! grep -Fq "\"version\": \"$version\"" "$manifest"; then
  echo "Missing or mismatched @playwright/test. Run mise run test:install." >&2
  exit 1
fi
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
  -v "$PWD/tests/e2e:/work/tests/e2e:ro" \
  -v "$PWD/tests/fixtures/consumer/public:/work/tests/fixtures/consumer/public:ro" \
  -v "$PWD/tests/visual/pages.spec.ts:/work/tests/visual/pages.spec.ts:ro" \
  -v "$PWD/tests/visual/snapshots:/work/tests/visual/snapshots:$snapshots" \
  -v "$PWD/test-results:/work/test-results" \
  "mcr.microsoft.com/playwright:v$version-noble" \
  node node_modules/@playwright/test/cli.js test "$@"
