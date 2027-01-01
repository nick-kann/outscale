# OUTSCALE

[OUTSCALE Team Draft](https://playoutscale.com/team-draft) · [OUTSCALE Gauntlet](https://playoutscale.com/gauntlet)

Both daily modes feature the same 90 figures from myth, history and literature. See the [OUTSCALE guide](outscale/README.md).

- **[Team Draft](outscale/balance/relics-v5.md)** gives you $14 to draft from 18 recruits and equip up to one of three daily relics. Split your team across three missions, then lock in to reveal ratings and challenge a friend.
- **[Gauntlet](outscale/README.md#gauntlet)** gives you five packs across five boss fights. Recruit seven fighters and field a pair each round. You can use each fighter twice.

## Run locally

Use Python 3 for the local server and Node.js 22 or later for the checks.

```sh
npm run dev
```

Open [OUTSCALE](http://localhost:4173/), [Team Draft](http://localhost:4173/team-draft), [Gauntlet](http://localhost:4173/gauntlet) or [Pantheon Beta](http://localhost:4173/pantheon/).

```sh
npm run check
npm test
```

## Find your way around

| Area | Start here |
| --- | --- |
| OUTSCALE daily game | [Homepage](index.html) · [Team Draft](outscale/team-draft.html) · [Calendar](outscale/harbor-tides.js) · [Shop](outscale/shop.js) · [Roadmap](outscale/roadmap.md) |
| OUTSCALE Gauntlet | [Game](outscale/gauntlet.html) · [Rules](outscale/gauntlet/rules.js) · [Calendar audit](outscale/balance/gauntlet.md) |
| Pantheon Beta | [Handoff](outscale/pantheon/PANTHEON-HANDOFF.md) |
| Deployment | [Pages workflow](.github/workflows/pages.yml) · [Public file checks](scripts/check-site.mjs) |

Pushes to `main` test and publish the current games to Cloudflare Pages. Their daily challenges use versioned calendars. The retired original games are maintained separately.
