#!/usr/bin/env bash
# Build the full CeZeOs editor as a standalone ACE demonstration.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
source_repo="${1:?pass the CeZeOs checkout path}"
bundler="${ESBUILD:-esbuild}"
temporary="$(mktemp)"
trap 'rm -f "$temporary"' EXIT
"$bundler" "$source_repo/public/app.js" --bundle --format=iife --target=chrome105,safari16 --outfile="$temporary"
python3 "$root/tools/pack-demo.py" "$source_repo/public" "$temporary" "$root/demo/index.html"
