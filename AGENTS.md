# Outscale

Outscale is a static daily Team Draft game on GitHub Pages. Use [team.js](team.js) for the active Team Draft version. Power Matchup is [archived](docs/archive/power-matchup.md) and remains outside the public build.

## Where to start

| Task | Read first |
| --- | --- |
| Find the next task or track an open issue | [Team Draft roadmap](docs/roadmap.md) |
| Change ratings, prices, shops, phases, or scoring | [Balance workflow](docs/balance/workflow.md) and [balance history](docs/balance/history.md) |
| Add characters or prepare a sprite handoff | [Character workflow](docs/balance/workflow.md#adding-a-draft-character) |
| Change the UI or review playback | [UI notes](docs/ui.md) and [Motion Comic guidance](docs/roadmap.md#motion-comic-playback) |
| Prototype the second daily mode | [Gauntlet design and experiment plan](docs/gauntlet.md) |
| Revisit experimental super-picks | [Super-pick study](docs/balance/super-picks.md) |

## Rules that still apply

1. Keep the phase ceiling at 15 and the encounter ceiling at 45. Preserve one encounter, three phases, two opening approaches, one shared budget, underspending, hidden ratings until lock-in, and spoiler-free copied results.
2. Any change to stats, ratings, prices, shops, phases, bosses, or scoring needs a new draft version. Keep published seeds, ratings, saves, and challenge links tied to their original versions. Preserve the all-green optimum for current daily drafts.
3. Price cards according to their characters. Street-level humans cost $2–$4, enhanced or equipped heroes $4–$6, and cosmic characters $6–$7. Prefer correcting an unrealistic rating over pricing a normal person like a god.
4. Keep Power Matchup gameplay out of scope unless asked. Every draft card needs a shop portrait, a distinct bitmap sprite checked at playback size, and an appropriate shared playback effect.

## Code map

- [team.js](team.js) owns versioned rosters, scoring, shop screening, the solver, the encounter calendar, and challenge links. [draft-encounters.js](draft-encounters.js) holds the four Marvel encounters added in v11. [draft-roster-v12.js](draft-roster-v12.js) holds the expansion cards.
- [index.html](index.html), [draft.js](draft.js), and [styles.css](styles.css) implement the draft UI, saves, and comparisons. [draft.html](draft.html) and [draft/index.html](draft/index.html) redirect old links. [draft-worker.js](draft-worker.js) generates days when the precomputed file is unavailable.
- [draft-playback.js](draft-playback.js) renders Motion Comic playback using [draft-effects.js](draft-effects.js) and bitmap sources from [art/sprites](art/sprites).
- [game.js](game.js) owns the New York date key and the archived Power Matchup rules. [The Pages workflow](.github/workflows/pages.yml) deploys the static site and runs [daily precomputation](scripts/precompute-drafts.mjs).

## Checks

Run `npm run check` and `npm test` for code changes. For scoring changes, compare the optimized solver against exhaustive `scoreTeam` calls. For UI changes, use the [browser preview workflow](docs/ui.md#previewing). Update the roadmap with open work and the balance history with measured results.
