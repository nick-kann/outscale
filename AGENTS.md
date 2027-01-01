# OUTSCALE

## Current priority — commercial OUTSCALE

**Start with the [OUTSCALE roadmap and agent handoff](outscale/roadmap.md).** When the user asks to continue or find the next task without specifying a project, use the [Devlog and backlog](outscale/roadmap.md#devlog-and-backlog) as the sole source of priorities. Read the [OUTSCALE README](outscale/README.md), [Team Draft roster and prices](outscale/roster-v8.json) and [art direction](outscale/art/README.md) before making changes.

Write the commercial brand as **OUTSCALE**. The root `index.html` serves the game picker. Keep its implementation, assets and tests under `outscale/`. Keep the retired original games, source artwork and calendars out of this repository and every public build. Keep only the legacy [shop redirect](prototypes/outscale/shop.html) at its original path. Preserve commercial challenge URLs and exclude the gallery, studies and balance tools from Pages.

For Pantheon shared-board work, start from `main` and read the [Pantheon handoff](outscale/pantheon/PANTHEON-HANDOFF.md). Use [board rules](outscale/pantheon/board/RULES.md) for timing and [the board roster builder](outscale/pantheon/board/roster.cjs) for fighter stats and card text. The [handoff](outscale/pantheon/PANTHEON-HANDOFF.md#rules-and-roster-sources) identifies the current rules version, balance evidence and unimplemented proposals. Keep saved matches on their original rules. Update the handoff and roadmap as milestones land.

For shared rules changes, build both the browser and the Cloudflare room engine from the repository root. The [board README](outscale/pantheon/board/README.md#regression-and-simulation-checks) covers browser checks.

```sh
node outscale/pantheon/board/build.mjs
node outscale/pantheon/board/rooms/build.mjs
node --test outscale/pantheon*.test.mjs
```

The shared board is **Pantheon Beta**. Keep the homepage button linked to `?pantheon=1`. Both the picker and old flagged practice bookmarks open `/pantheon/`. The [Cloudflare workflow](.github/workflows/pages.yml) deploys and checks the multiplayer Worker before publishing the Pantheon client from `board/dist/play/` and the old entry redirect. Keep the [eight-card practice game](outscale/pantheon/README.md#agent-handoff) local.

For Pantheon fighter animation, read the [fighter animation guide](outscale/art/fighter-animation.md) and inspect the approved Leonidas walk and victory before drawing frames.

## Checks

Run `npm run check` and `npm test` for code changes. For scoring changes, compare the optimized solver against exhaustive [reference scoring](outscale/balance/reference.mjs). Test changes to the public build with [the site check](scripts/check-site.mjs) against the staged directory. Keep published OUTSCALE puzzles, saves and challenges tied to their original versions. Update the roadmap with open work and record measured results for balance changes.
