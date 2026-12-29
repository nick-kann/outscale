# OUTSCALE

[OUTSCALE Team Draft](https://playoutscale.com/team-draft) · [OUTSCALE Gauntlet](https://playoutscale.com/gauntlet) · [Pantheon Beta](https://playoutscale.com/?pantheon=1)

Team Draft and Gauntlet share a roster of 90 figures from myth, history and literature. See the [OUTSCALE guide](outscale/README.md).

- **[Team Draft](outscale/balance/relics-v5.md)** gives you $14 to draft from 18 recruits and equip up to one of three daily relics. Split your team across three missions, then lock in to reveal ratings and challenge a friend.
- **[Gauntlet](outscale/balance/gauntlet.md)** gives you six packs across five boss fights. Recruit one card per pack and field a pair each round. You can use each fighter twice.
- **[Pantheon Beta](outscale/pantheon/README.md)** lets you practice against the General without an account or a timer. Choose a preset deck, place your fighters and tap one to see who they’ll attack before you commit your skills.

## Original Marvel and DC game

The original [Team Draft](https://playoutscale.com/?og) and [Gauntlet](https://playoutscale.com/og-gauntlet) are unofficial Marvel and DC games. Both reset at midnight Eastern.

![Outscale Team Draft showing the boss encounter, phase choices, shared budget, and hero shop](docs/images/team-draft.webp)

| Mode | How it plays |
| --- | --- |
| **Team Draft** | Draft from a shared shop, choose an opening approach, and assign heroes to three phases on one budget. Lock your lineup to reveal ratings and compare your score with the daily best. [Full rules](docs/team-draft.md) |
| **Gauntlet** | Recruit six heroes over five boss fights. Field a duo each round and save your specialists for the bosses ahead. [Current release and earlier previews](docs/gauntlet-v3.md#handoff) |

## How the original games generate puzzles

Team Draft's lineup solver evaluates legal lineups for both opening approaches. It screens the daily shop so at least one highest-scoring lineup clears all three phases, and gives players a benchmark for their own score. Gauntlet's solver checks that each opening pick has a path to winning all five fights.

Challenge links and browser saves keep their original date and rules version. The site serves 120 days of precomputed puzzles, and the browser can generate a puzzle from its date and version when the published file is missing.

## Run locally

Use Python 3 for the local server and Node.js 22 or later for the checks.

```sh
npm run dev
```

Open [OUTSCALE](http://localhost:4173/), [Team Draft](http://localhost:4173/team-draft), [OUTSCALE Gauntlet](http://localhost:4173/gauntlet), [original Team Draft](http://localhost:4173/?og) or [original Gauntlet](http://localhost:4173/og-gauntlet).

```sh
npm run check
npm test
```

## Find your way around

| Area | Start here |
| --- | --- |
| OUTSCALE daily game | [Homepage](index.html) · [Team Draft](outscale/team-draft.html) · [Calendar](outscale/harbor-tides.js) · [Shop](outscale/shop.js) · [Roadmap](outscale/roadmap.md) |
| Original Team Draft rules, daily shops, and UI | [team.js](src/team-draft/team.js) · [draft.js](src/team-draft/draft.js) |
| OUTSCALE Gauntlet | [Game](outscale/gauntlet.html) · [Rules](outscale/gauntlet/rules.js) · [Calendar audit](outscale/balance/gauntlet.md) |
| Original Gauntlet combat, daily selection, and UI | [gauntlet-v3.js](src/gauntlet/gauntlet-v3.js) · [gauntlet-v7.js](src/gauntlet/gauntlet-v7.js) · [gauntlet-ui.js](src/gauntlet/gauntlet-ui.js) |
| Shared UI and character data | [src/shared](src/shared) · [src/roster](src/roster) |
| Motion Comic playback and sprite sources | [draft-playback.js](src/playback/draft-playback.js) · [art/sprites](art/sprites) · [UI notes](docs/ui.md) |
| Daily generation and deployment | [Precompute script](scripts/precompute-drafts.mjs) · [Cloudflare Pages workflow](.github/workflows/pages.yml) |
| Development priorities and balance | [Contributor and agent guide](AGENTS.md) · [Roadmap](docs/roadmap.md) · [Balance workflow](docs/balance/workflow.md) · [Balance history](docs/balance/history.md) |
| Original Power Matchup game | [Archive and local play instructions](docs/archive/power-matchup.md) |

Pushes to `main` run the checks and publish the static site through GitHub Actions. A weekly run refreshes the daily schedule.
