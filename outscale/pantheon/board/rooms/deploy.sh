#!/usr/bin/env bash
set -euo pipefail
cd outscale/pantheon/board
export WRANGLER_SEND_METRICS=false
node rooms/build.mjs
node rooms/access.mjs
log=$(mktemp)
trap 'rm -f "$log"' EXIT
"$RUNNER_TEMP/cloudflare/node_modules/.bin/wrangler" deploy --config rooms/wrangler.jsonc | tee "$log"
origin=$(grep -Eo 'https://outscale-pantheon-rooms\.[a-z0-9-]+\.workers\.dev' "$log" | tail -1)
curl -fsS --retry 8 --retry-all-errors --retry-delay 5 --max-time 15 "$origin/health"
node rooms/check.mjs "$origin"
echo "origin=$origin" >> "$GITHUB_OUTPUT"
