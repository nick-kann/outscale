# Outscale

A daily Marvel and DC drafting game. Build a team on a shared budget, clear three boss phases, and see how your lineup compares with the day's best.

Play at [playoutscale.com](https://playoutscale.com/). Challenge links retain the original puzzle's date and rules.

## Play locally

Run `npm run dev` and open [localhost:4173](http://localhost:4173/). Python serves the local site. Node runs checks, tests, and draft precomputation.

## Deploy

The [Pages workflow](.github/workflows/pages.yml) tests the site and publishes upcoming drafts as static files. It runs when changes reach `main` and refreshes the schedule weekly. On a new repository, choose **GitHub Actions** under **Settings → Pages → Build and deployment → Source**. [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Team Draft

Each day (midnight to midnight Eastern) has one boss encounter with three phases, a $12–$14 budget, and 18 shop cards drawn from a pool of 265. The shop has eight cards at $2–$3, six at $4–$5, and four at $6–$7. You can lock in with money left as soon as you have at least one pick. Select a phase, draft into it, then move or remove picks as needed. On phones, a bar at the bottom of the screen keeps the money left, phase buttons, stat weights, and **Lock lineup** within reach while you browse the shop. Phase descriptions hint at useful skills. Shop cards show the character, portrait, universe, and cost.

Each encounter cycles through three opening scenarios. Choose one of two approaches in Phase 1. Phase 2 draws from five possible missions. The dots beside each stat icon show its weight. Each encounter alternates between two rules, with one shown in Phase 3. Green (+) tags identify counters that grant a team bonus once. Gold (−) tags identify picks that can lose points in the finale. Every daily shop has a highest-scoring lineup that clears all three phases, and the reveal shows an all-green lineup when several tie. Shop selection also targets a best score of at least 38, an approach gap of at most 1.5 points, at most three lineups tied for best, and at most ten within one point. It favors shops where each card can be replaced within 1.3 points of the best score. GitHub Pages serves precomputed drafts, with browser generation available when the daily file is missing.

The results reveal Power, Speed, Defense, Tactics, Utility, and Tech on a 1–7 scale. Tech covers gadgets, computers, and machines; Utility covers versatile powers and improvisation. Ratings of 6 and 7 are reserved for standout abilities. To calculate fit out of 15, the game converts the ratings to `1, 2, 3, 4, 4.5, 4.75, 5` and weights the skills each phase needs. The best-fit character earns their fit as points. Each backup earns an eighth of the previous rate based on their own fit. Each contribution rounds to the nearest tenth. A phase caps at 15 points, an empty phase scores zero, and the encounter totals up to 45.

After locking in, watch an optional pixel scene with the characters assigned to each phase taking action. Playback holds each outcome for 1.2 seconds. Every draft card has its own sprite silhouette, costume art, and signature equipment or power detail. **Copy results** shares your score, the day's best possible score, your lineup rank, one square per phase (🟩 cleared, 🟨 partial, 🟥 failed), and a link. The link names shop positions rather than characters, so it does not spoil the puzzle. Whoever opens it plays the same day, and after locking in sees your draft next to theirs, phase by phase. Each side's opening approach is shown, and tapping a character opens their ratings and how they scored. Results also show how your lineup ranks against every possible three-phase lineup, and today's best lineup sits behind a spoiler. Previous challenge links retain their matching historical shop and rules, including version 9's five stats and scoring curve.

See the [Team Draft roadmap](docs/roadmap.md) for open work, the [balance workflow](docs/balance/workflow.md) for how changes are tested, and the [super-pick study](docs/balance/super-picks.md) for the Franklin Richards and Superboy-Prime prototypes.

## Checks

```sh
npm run check
npm test
```

The tests cover daily determinism, scoring, all-green optima, historical challenge links, playback, and deployment paths.
