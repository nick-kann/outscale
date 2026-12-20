# Team Draft balance workflow

Start with the [roadmap](../roadmap.md#balance-backlog) for open issues and the [balance history](history.md#version-17-rotating-encounters) for the current baseline. The default version is set in [team.js](../../src/team-draft/team.js). Team Draft has 16 encounters, 265 cards, 18 shop slots, a $12–$14 budget, and an all-green highest-scoring lineup every day.

## Run a balance change

1. **Pick a question.** State the issue, the current version, the metric, and what improvement would matter. Compare the current rules and the proposal on the same shops when isolating a card, scoring, or phase change. Use the same dates and regenerate shops when testing the whole daily experience.
2. **Verify scoring.** Compare the optimized solver with exhaustive calls to `scoreTeam` on representative encounters. Include both approaches, alternate finales, reserve bonuses, and other rules touched by the change.
3. **Audit the daily calendar.** Use a full year and a fresh holdout range. Record the version, exact dates, command or script, and any experiment settings. Record sample counts alongside rates. Check the final roster or rules together, since a change in one card can alter which shops are accepted.
4. **Decide and record.** Log the result in [balance history](history.md), or in a linked experiment note if it needs detail. Capture the hypothesis, matched and holdout results, decision, and remaining tradeoffs. Update the roadmap issue with the result and remaining work. For a gameplay change, use a new draft version and verify historical saves and challenge links against their original versions.
5. **Check release paths.** Run `npm run check` and `npm test`. If the daily generator changed, run `node scripts/precompute-drafts.mjs /tmp/outscale-preview 2027-01-01 16` from the repo root. This generates 16 days for the active version. Confirm the reveal agrees with the solver and every generated date has an all-green optimum.

## What to measure

| Measure | How to read it |
| --- | --- |
| Daily best and all-green optimum | Record median and range. At least one maximum-scoring lineup must clear each phase at 12 or higher in the current rules. Check the reveal and the fallback. |
| Opening approaches | Record how often each approach leads and the size of the score gap. The current screen targets a gap of 1.5 points or less. A route can lead often while the other stays close. |
| Must-pick rate | Divide days on which a card appears in **every** near-best lineup by days that card appears in the shop. |
| Cards that rarely compete | Divide days a card appears in **any** near-best lineup by its shop appearances. Track zeroes, low rates, and sample size. Report optimal use separately. |
| Affordable and premium lineups | Count days with a near-best lineup using only $2–$5 cards and days with a near-best lineup using any $6–$7 card. Both can be true on the same day. |
| Shop coverage and fallbacks | Track distinct cards seen, repeat frequency, which checks the closest-shop fallback missed, and any use of a fixed encounter backup. |

A near-best lineup scores within one point of the daily optimum. These are solver measures of competitive options. Player pick rates require play data.

## Tools

- [Team Draft tests](../../tests/team.test.js) verify the actual scorer, solver, and versioned challenges.
- [Calendar audit](../../scripts/audit-draft-calendar.mjs) uses the production solver on versions 13 and later. Run `node scripts/audit-draft-calendar.mjs 14 2027-01-01 365` for a year or change the date and count for a holdout. It writes JSON with per-card rates, encounter results, and screening misses. Run the same dates with the baseline version for a comparison.
- [Backup-rate audit](../../scripts/audit-backup-rates.mjs) isolates the v15 backup rate at 1/6, 1/8, or 1/10. Use `node scripts/audit-backup-rates.mjs 8 regenerate 2027-01-01 365` for regenerated shops. The `matched` mode scores the original shops, `verify` compares the solver with exhaustive scoring and checks the saved backups, and `cards` tests targeted changes in the original shops.
- [Stat experiments](../../scripts/stat-experiments.mjs) has `verify`, candidate-stat sweeps, and the `v10calendar`, `v10diag`, `v10levers`, and `v10tune` modes. These modes model earlier versions.

## Adding a draft character

1. Pick the incarnation and confirm the ID and shop portrait. Give the card a role with ratings that fit its specialties and a price in the character's tier. Compare nearby cards across both publishers.
2. If sprite work runs in parallel, hand off exact IDs, incarnations, and source filenames first. Save each distinct bitmap source as `art/sprites/<id>.jpg`. Use the [roster sheet](../../art/roster-sprite-sheet.jpg) for the three-quarter stance, proportions, outlines, and silhouettes. Pick a backdrop that contrasts with the costume. The [sheet slicer](../../scripts/slice-sprite-sheet.mjs) can split a 2×2 source sheet.
3. Run `node scripts/build-draft-sprites.mjs` and inspect the sprites at playback size for stray backdrop pixels, missing costume pixels, and clipped props. Assign a shared [playback effect](../../src/playback/draft-effects.js) that suits the character. Reserve bespoke sequences for [standout moments](../roadmap.md#motion-comic-playback).
4. Audit the candidate roster and confirm every new card has its portrait, bitmap, and effect. The [v12 sprite handoff](../archive/v12-sprite-handoff.md) is an example of the division of work.
