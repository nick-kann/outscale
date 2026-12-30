#!/usr/bin/env bash
# Recreate the historical v2 baseline away from the live engine.
set -euo pipefail
study=$(cd "$(dirname "$0")" && pwd)
root=$(git -C "$study" rev-parse --show-toplevel)
baseline=7d8efcda748ead0f9bd621f33ef122bb5c857d2f
mkdir -p "$root/outscale/pantheon/board/dist"
dest=$(mktemp -d "$root/outscale/pantheon/board/dist/legendary.XXXXXXXX")
git -C "$root" archive "$baseline" outscale/roster-v8.json outscale/pantheon/board/{abilities,bot,engine,exchange,planners,tiers}.js outscale/pantheon/board/{core,roster}.cjs outscale/pantheon/{board-abilities,collection-ideas}.md outscale/pantheon/playtests/fighter-results.md | tar -x -C "$dest"
cd "$dest/outscale/pantheon/playtests"
mkdir legendary
cd legendary
cp "$study"/trial/* .
echo "Historical trial output in $PWD"
if [[ ${1:-} == --smoke ]]; then
  node run.cjs screen 0 500 1
else
  bash replicate.sh
fi
