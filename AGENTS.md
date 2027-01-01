# OUTSCALE

## Current priority — commercial OUTSCALE

**Start with the [OUTSCALE roadmap and agent handoff](outscale/roadmap.md).** When the user asks to continue or find the next task without specifying a project, use the [Devlog and backlog](outscale/roadmap.md#devlog-and-backlog) as the sole source of priorities. Read the [OUTSCALE README](outscale/README.md), [Team Draft roster and prices](outscale/roster-v8.json) and [art direction](outscale/art/README.md) before making changes.

Write the commercial brand as **OUTSCALE**. The root `index.html` serves the game picker. Keep its implementation, assets and tests under `outscale/`. The original Marvel/DC game opens with `?og`. Keep only the legacy [shop redirect](prototypes/outscale/shop.html) at its original path. Preserve old challenge URLs and exclude the gallery, studies and balance tools from Pages.

For Pantheon shared-board work, start from `main` and read the [Pantheon handoff](outscale/pantheon/PANTHEON-HANDOFF.md). Use [board rules](outscale/pantheon/board/RULES.md) for timing and [the board roster builder](outscale/pantheon/board/roster.cjs) for fighter stats and card text. The [handoff](outscale/pantheon/PANTHEON-HANDOFF.md#rules-and-roster-sources) identifies the current rules version, balance evidence and unimplemented proposals. Keep saved matches on their original rules. Update the handoff and roadmap as milestones land.

For shared rules changes, build both the browser and the Cloudflare room engine from the repository root. The [board README](outscale/pantheon/board/README.md#regression-and-simulation-checks) covers browser checks.

```sh
node outscale/pantheon/board/build.mjs
node outscale/pantheon/board/rooms/build.mjs
node --test outscale/pantheon*.test.mjs
```

The shared board is **Pantheon Beta**. Keep the homepage button linked to `?pantheon=1`. Both the picker and old flagged practice bookmarks open `/pantheon/`. The [Cloudflare workflow](.github/workflows/pages.yml) deploys and checks the multiplayer Worker before publishing the Pantheon client from `board/dist/play/` and the old entry redirect. Keep the [eight-card practice game](outscale/pantheon/README.md#agent-handoff) local.

For Pantheon fighter animation, read the [fighter animation guide](outscale/art/fighter-animation.md) and inspect the approved Leonidas walk and victory before drawing frames.

## Public Marvel and DC game

The original Marvel and DC drafting game has two modes, Team Draft and Gauntlet. The following instructions cover that legacy game. Power Matchup is [archived](docs/archive/power-matchup.md) and remains outside the public build.

| Task | Read first |
| --- | --- |
| Find the next public Team Draft task or track an open issue | [Team Draft roadmap](docs/roadmap.md) |
| Change ratings, prices, shops, phases, or scoring | [Balance workflow](docs/balance/workflow.md) and [balance history](docs/balance/history.md) |
| Add characters or prepare a sprite handoff | [Character workflow](docs/balance/workflow.md#adding-a-draft-character) |
| Change the UI or review playback | [UI notes](docs/ui.md) and [Motion Comic guidance](docs/roadmap.md#motion-comic-playback) |
| Change or playtest Gauntlet | [Gauntlet handoff](docs/gauntlet-v3.md#handoff) and [earlier experiments](docs/gauntlet.md) |
| Revisit experimental super-picks | [Super-pick study](docs/balance/super-picks.md) |

## Rules that still apply

1. Keep the phase ceiling at 15 and the encounter ceiling at 45. Preserve one encounter, three phases, two opening approaches, one shared budget, underspending, hidden ratings until lock-in, and spoiler-free copied results.
2. Any change to stats, ratings, prices, shops, phases, bosses, or scoring needs a new draft version. Keep published seeds, ratings, saves, and challenge links tied to their original versions. Preserve the all-green optimum for current daily drafts.
3. Price cards according to their characters. Street-level humans cost $2–$4, enhanced or equipped heroes $4–$6, and cosmic characters $6–$7. Prefer correcting an unrealistic rating over pricing a normal person like a god.
4. Keep Power Matchup gameplay out of scope unless asked. Every draft card needs a shop portrait, a distinct bitmap sprite checked at playback size, and an appropriate shared playback effect.

## Code map

| Location | What lives there |
| --- | --- |
| [Original Team Draft](og.html) | `?og` serves Marvel/DC Team Draft, `gauntlet.html` serves Gauntlet, and `draft.html` and `draft/index.html` redirect older links. |
| [src/team-draft](src/team-draft) | [team.js](src/team-draft/team.js) owns versioned scoring, shop screening, the solver, encounters, and challenge links. `draft.js` owns the UI and saves, and `draft-worker.js` generates missing daily shops. |
| [src/gauntlet](src/gauntlet) | Gauntlet UI, passives, versioned rules, solver, and daily pack selection. Start with [gauntlet-v7.js](src/gauntlet/gauntlet-v7.js) for the public calendar and [gauntlet-v3.js](src/gauntlet/gauntlet-v3.js) for combat. |
| [src/shared](src/shared) and [src/roster](src/roster) | Shared styles, portraits, result controls, New York date keys, and character data. |
| [src/playback](src/playback) and [art/sprites](art/sprites) | Motion Comic playback, effects, generated bitmap bundle, and source art. |
| [assets](assets), [scripts](scripts), and [tests](tests) | Site artwork, daily generation and balance tools, and the test suite. The [Pages workflow](.github/workflows/pages.yml) copies the public site and runs [precomputation](scripts/precompute-drafts.mjs). |
| [archive](archive) | The local Power Matchup page and UI. Its versioned rules remain in [game.js](src/shared/game.js). |

## Checks

Run `npm run check` and `npm test` for code changes. For scoring changes, compare the optimized solver against exhaustive `scoreTeam` calls. For UI changes, use the [browser preview workflow](docs/ui.md#previewing). Update the roadmap with open work and the balance history with measured results.
