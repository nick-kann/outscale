# Super Scadle

This is a static GitHub Pages game with two modes. Use [TEAM_DRAFT_PLAN.md](TEAM_DRAFT_PLAN.md) as the working plan for Team Draft. The current request is to **evaluate additional numerical stats**. A new trait or badge system is outside that scope.

## Find the draft code

- [team.js](team.js) defines the draft roster, ratings, phase weights, versioned scoring, daily shop screening, and historical challenge parsing.
- [draft.html](draft.html), [draft.js](draft.js), and [styles.css](styles.css) implement the draft screen and saves. [draft-playback.js](draft-playback.js) handles animation.
- [tests/team.test.js](tests/team.test.js) covers scoring, daily rotation, historical links, solver agreement, and playback.
- [art/sprites](art/sprites) contains sprite sources. [scripts/build-draft-sprites.mjs](scripts/build-draft-sprites.mjs) generates the packaged bitmap data using ImageMagick.

## Start here for balance work

1. Inspect the worktree and preserve pending changes. The plan records the five-stat experiments as baseline evidence. Run fresh comparisons before choosing a new statline or formula.
2. Test proposed ratings on matched rosters and missions. Compare the five-stat control with single-stat additions before testing combinations. Measure score ranges, optimal ties, near-best lineups, both opening approaches, and solo versus cheap-pair viability. Validate the preferred setup on holdout dates.
3. Keep the phase ceiling at 15 and the encounter ceiling at 45. A rare perfect score is optional. Preserve one encounter, three phases, two opening approaches, one shared budget, underspending, hidden character ratings until lock-in, and spoiler-free copied results.
4. Use a new draft version when changing stat schema, ratings, costs, shops, or scoring. Keep published date seeds, historical ratings and weights, saves, and challenge scores tied to their original versions. Check that the scoring path, solver, and UI agree.
5. Keep Power Matchup out of scope unless the user asks to change it. Give each new draft character or variant a distinct sprite and check it at playback size.

## Checks

Run `npm test` and `npm run check`. Use `npm run dev` for a local preview when the environment allows a server. For scoring changes, also compare the optimized solver against exhaustive calls to the regular scoring function on a small set of dates.
