# Super Scadle

This is a static GitHub Pages game with two modes: Power Matchup and Team Draft. Team Draft is on **version 13** (16 encounters, a 265-card roster, and a three-green optimal lineup every day). [TEAM_DRAFT_PLAN.md](TEAM_DRAFT_PLAN.md) holds the balance plan and the full experiment results. [UI_REWORK.md](UI_REWORK.md) is the in-progress visual redesign (chosen: clean dark comic book). [FUTURE_IDEAS.md](FUTURE_IDEAS.md) lists further boss rules, superbosses, team coverage, and character candidates.

## Find the draft code

- [team.js](team.js) defines the roster, ratings, phase weights, versioned scoring, daily shop screening, solver, challenge links, and share text. Version 10 data: `techRatings`, `techPrices`, `techStatOverrides`, `expansionCards`, `techEncounters`, `expansionRuleTags`.
- [draft-encounters.js](draft-encounters.js) defines the new v11 Marvel encounters. The calendar and the rule calculations live in [team.js](team.js).
- [draft/index.html](draft/index.html), [draft.js](draft.js), and [styles.css](styles.css) implement the draft screen, saves, results, comparison, and phone bar. [draft.html](draft.html) redirects old links. [draft-worker.js](draft-worker.js) builds the day off the main thread for the progress bar. [draft-playback.js](draft-playback.js) renders Motion Comic playback using the character effect assignments in [draft-effects.js](draft-effects.js).
- [game.js](game.js) owns the day key (midnight **America/New_York**, both modes) and Power Matchup logic.
- [scripts/precompute-drafts.mjs](scripts/precompute-drafts.mjs) generates the upcoming daily draft files for GitHub Pages.
- [tests/team.test.js](tests/team.test.js) covers scoring, rotation, screening, links, sharing, solver agreement, and playback.
- [art/sprites](art/sprites) holds sprite sources; [scripts/build-draft-sprites.mjs](scripts/build-draft-sprites.mjs) packages them (ImageMagick). [scripts/slice-sprite-sheet.mjs](scripts/slice-sprite-sheet.mjs) splits a generated 2×2 sheet into four sources.

## Rules that still apply

1. Keep the phase ceiling at 15 and the encounter ceiling at 45. Preserve one encounter, three phases, two opening approaches, one shared budget, underspending, hidden ratings until lock-in, and spoiler-free copied results.
2. **Any change to stats, ratings, prices, shops, phases, bosses, or scoring needs a new draft version.** Keep published seeds, ratings, saves, and challenge links tied to their original versions. Tests pin v9 and v10 examples.
3. Prices must fit the character, not only the numbers: street-level humans $2–$4, enhanced or equipped heroes $4–$6, cosmic $6–$7. Prefer correcting an unrealistic rating over pricing a normal person like a god.
4. Keep Power Matchup gameplay out of scope unless asked. Every draft card needs a distinct bitmap sprite checked at playback size. Follow the [character workflow](TEAM_DRAFT_PLAN.md#adding-a-draft-character) and reuse [playback effects](FUTURE_IDEAS.md#motion-comic-playback) across similar characters.

## Balance experiments: how they were run

All balance work used [scripts/stat-experiments.mjs](scripts/stat-experiments.mjs). It loads `team.js` internals without editing them, scores lineups with a scorer verified against `scoreTeam`, and enumerates every legal lineup per shop. Main modes:

- `verify`: scorer vs `scoreTeam` on random v9 lineups, solver vs brute force, unused stats have no effect.
- `singles` / `pairs` / `holdout`: candidate-stat tests on matched missions (weight moved from overlapping stats into the new stat, phases still sum to 6), 365 dates of 2027 and 120 holdout dates of 2028.
- `v10calendar`: replays the published v10 calendar (or `--holdout=1`) and reports median/low/high best, rarity, approach balance, solo vs cheap-pair viability, premium usage, must-pick rates (card in every lineup within 1 point), optimal rates, and cheap-card repetition. Levers: `--backup=8`, `--fit=v9|v8|linear`, `--payout=direct|milder|current`, `--min=380`, `--mix=8/6/4`, `--prices=file.json`, `--card="Name"`, `--attempts=288`.
- `v10diag`, `v10levers`, `v10tune --encounter=N --slot=1 --require=stat:min`: per-encounter screening failures and opening-approach weight search.

Key findings behind v10 (details and tables in TEAM_DRAFT_PLAN.md):

- Of Tech, Smarts, Senses, Capture, and Stealth, only **Tech** clearly helped. Smarts duplicated Tactics, Capture hurt approach balance, Senses and Stealth lacked phases.
- **Direct fit** (fit = points) is the only payout reaching a ~38 daily best. With 25% backups it let cheap pairs hit the cap and made premium cards useless (79/355 days), so backups are **1/8**.
- Opening approaches built on Tactics/Utility always won (cheap humans rate well there); five encounters were reweighted.
- Prices/ratings changed to cut must-picks: Mister Terrific, Static, Beast $5; Catwoman $3; Vision, Ghost Rider $7; $8 tier → $7; Wolverine and Taskmaster Speed 3; Squirrel Girl Defense 3, Tactics 5, Utility 7, Tech 4 at $4.
- Shop split: 6/6/4 had the most variety; **8/6/4** (18 cards) was chosen for slightly better solo/pair balance. Days with no passing shop keep the **closest** candidate instead of a fixed fallback, so every day has its own shop.
- Open balance items: backup rate not retested on the 129-card roster, Spider-Man optimal on ~90% of his v10 days.

## Checks

Run `npm test` (about 70 seconds) and `npm run check`. For scoring changes, compare the optimized solver against exhaustive `scoreTeam` calls. For UI changes, preview with `npm run dev` and headless Chrome (see UI_REWORK.md).
