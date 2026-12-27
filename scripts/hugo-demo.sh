#!/usr/bin/env bash
set -eo pipefail
hugo version | grep -F '+extended'
if [[ $# == 0 ]]; then
    rm -rf examples/demo-1/public
fi
exec hugo --source examples/demo-1 --minify --panicOnWarning "$@"
