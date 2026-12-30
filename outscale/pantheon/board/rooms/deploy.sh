#!/usr/bin/env bash
set -euo pipefail
cd outscale/pantheon/board
export WRANGLER_SEND_METRICS=false
node rooms/build.mjs
log=$(mktemp)
trap 'rm -f "$log"' EXIT
if ! "$RUNNER_TEMP/cloudflare/node_modules/.bin/wrangler" deploy --config rooms/wrangler.jsonc 2>&1 | tee "$log"; then
  # Before first provisioning, Pages must keep publishing the working v2 lobby.
  # Never downgrade an existing service or hide a failed migration.
  if grep -q 'No access to the specified resource' "$log" && node rooms/unprovisioned.mjs; then
    echo '::warning::Pantheon rooms need Workers Scripts Edit. Publishing existing peer links only.'
    exit 0
  fi
  exit 1
fi
origin=$(grep -Eo 'https://outscale-pantheon-rooms\.[a-z0-9-]+\.workers\.dev' "$log" | tail -1)
curl -fsS --retry 8 --retry-all-errors --retry-delay 5 --max-time 15 "$origin/health"
node rooms/check.mjs "$origin"
echo "origin=$origin" >> "$GITHUB_OUTPUT"
