#!/usr/bin/env bash
set -euo pipefail
cd outscale/pantheon/board
export WRANGLER_SEND_METRICS=false
node rooms/build.mjs
log=$(mktemp)
trap 'rm -f "$log"' EXIT
if ! "$RUNNER_TEMP/cloudflare/node_modules/.bin/wrangler" deploy --config rooms/wrangler.jsonc --var "PANTHEON_RELEASE:${GITHUB_SHA:?}" 2>&1 | tee "$log"; then
  # Before first provisioning, Pages must keep publishing the working v2 lobby.
  # Never downgrade an existing service or hide a failed migration.
  if grep -q 'No access to the specified resource' "$log" && node rooms/unprovisioned.mjs; then
    echo '::warning::Pantheon rooms need Workers Scripts Edit. Publishing existing peer links only.'
    exit 0
  fi
  exit 1
fi
origin=$(grep -Eo 'https://outscale-pantheon-rooms\.[a-z0-9-]+\.workers\.dev' "$log" | tail -1)
# A previous Worker can return HTTP 200 with the same board rules version
# while the new lobby protocol is still rolling out.
for attempt in {1..9}; do
  if curl -fsS --max-time 15 "$origin/health" |
      jq -e --arg sha "$GITHUB_SHA" '.rooms == true and .release == $sha' >/dev/null; then
    echo "Pantheon rooms are serving $GITHUB_SHA"
    break
  fi
  if (( attempt == 9 )); then
    echo "::error::Pantheon rooms did not become ready for $GITHUB_SHA"
    exit 1
  fi
  echo "Waiting for Pantheon rooms to serve $GITHUB_SHA (attempt $attempt)"
  sleep 5
done
node rooms/check.mjs "$origin"
echo "origin=$origin" >> "$GITHUB_OUTPUT"
