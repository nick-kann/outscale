# Daily superhero draft roadmap

The game is a daily superhero draft for **powerscalers first and comic fans too**. Character incarnations should feel distinct to players who know their feats. The phase goals, shop prices, and results should make sense to someone who just likes comics.

Use the [balance workflow](balance/workflow.md) to run an experiment and the [balance history](balance/history.md) for results. Gameplay changes to ratings, prices, shops, phases, bosses, or scoring need a new draft version so historical days and challenge links keep working.

## Top priorities on return

### 1. Remove Cursor Agent from GitHub’s contributors list

**Remove Cursor Agent from Outscale’s GitHub contributors list.** As of December 20, 2026, the local `origin/main` reference contains seven commits with `Co-authored-by: Grok Build <cursoragent@cursor.com>`. The oldest is `e7b53ba`. Rewriting from that commit would change 25 published commit IDs at the current tip. The cleanup is pending, and a force-push requires explicit approval.

1. Fetch the latest `origin/main` and confirm the affected range. Record its tip and keep a local backup ref. Prepare the rewrite in an isolated checkout so the current working tree and Gauntlet experiments stay intact.
2. Remove only the seven Cursor Agent trailers. Verify the old and rewritten tips have identical Git tree IDs, confirm the trailers are gone from the rewritten branch, and run `npm run check` and `npm test`.
3. Confirm approval to replace the published history before pushing. Use `--force-with-lease` against the recorded remote tip so the push stops if someone has updated `main`. Old commit links and other clones may still point to the previous history.
4. Verify the Pages deployment and check GitHub’s contributors list after it refreshes. [GitHub contributor refresh guidance](https://docs.github.com/en/repositories/viewing-activity-and-data-for-your-repository/viewing-a-projects-contributors)

### 2. Make the repository easier to browse on GitHub

Improve the first impression for players and résumé reviewers while keeping day-to-day development and the static build easy to maintain.

1. Refresh the [README](../README.md). Lead with the live game, a current screenshot, and a short description of Team Draft and the playable Gauntlet release. Link to the preview notes for experimental versions. Summarize the lineup solver, versioned challenge links, and daily precomputation. Keep local startup and test commands easy to find, and link to the detailed rules, balance audits, and code map.
2. Audit the root files against browser imports, the worker, asset generation, tests, docs, and the Pages build before moving anything. Start with the unreferenced `team-draft-animation-sample.gif`. Check `app.js` alongside the archived Power Matchup entry point. The roster modules and generated bitmap bundle are active dependencies, even where their names look historical.
3. Move confirmed archive material or obsolete media in small, reviewable changes. Keep the existing dev and test commands, public URLs, historical challenges and saves, and the active Gauntlet work. Avoid broad file moves or adding a framework or build step for presentation alone. Update every affected import, generator, test, workflow, and doc link if a path changes.
4. Run `npm run check` and `npm test`, then build the Pages output and smoke-test both modes, an old challenge link, and the local fallback. Confirm that the README links and screenshot render from GitHub.

### 3. Decide where older Team Draft links should open

A shared link currently opens its original date and version, including the original shop and lineup comparison. Decide what a visitor should see when the link’s date is earlier than the current New York day. [Example dated link](https://playoutscale.com/?day=2026-12-19&v=17&team=h-m-o)

- Open today’s daily by default and provide an explicit way to open the original challenge.
- Open the original challenge with an **Outscale Archive** label, the puzzle date, and a link to today’s daily.

Keep the original shop, rules, saves, and lineup comparison available through existing links. Check both current and older links around midnight Eastern.

### 4. Review opening-approach spoilers in Team Draft links

Copied results omit the sender’s opening approach from the share text. The URL includes `approach=1` for the second approach and omits the field for the first, so a recipient can infer the choice before locking in. Decide whether new links should carry the approach inside the encoded lineup instead of a readable URL field. [Current share format](../team.js#L1019)

Keep existing links working with either approach. Check that recipients can recover the sender’s original score and approach in the comparison after lock-in.

## Current Team Draft

- **Custom domain.** GitHub Pages deployment and HTTPS are confirmed working at [playoutscale.com](https://playoutscale.com/).
- **Draft-only homepage.** [Outscale](../index.html) opens directly into the daily draft. New share links go to the site root. [Both legacy draft routes](../tests/game.test.js) retain the challenge parameters when redirecting. Power Matchup is archived and excluded from the Pages build.
- **V14 variant balance.** [14 cards were adjusted](balance/history.md#version-14-variant-balance) to better reflect their comic or screen incarnations. All 605 audited dates had an all-green optimum. The reproducible [calendar audit](../scripts/audit-draft-calendar.mjs) is now in the repo.
- **V15 Absolute Bane.** [The Abomination card](balance/history.md#version-15-absolute-bane) now costs $5 with Power 5 and uses artwork from the giant Venom fight. All 605 audited dates had an all-green optimum.
- **V16 premium prices.** [Apocalypse and Kyle Rayner](balance/history.md#version-16-apocalypse-and-kyle-rayner) now cost $6. Both reached near-best on the regenerated calendar, and every audited day retained an all-green optimum.
- **V17 rotating encounters.** Each encounter cycles through three opening scenarios and two signature rules, with five middle missions available. Check the [calendar audit](balance/history.md#version-17-rotating-encounters) for the balance tradeoffs.
- **Results.** Team Draft shows tenths of a percentile point within the top 1% on screen and in copied results. Motion Comic playback runs at 1.25× speed, about 10.1 seconds for all three phases.
- **Draft controls.** Desktop supports dragging cards into, between, and out of phases. The phone bar sticks to the bottom of the viewport and shows the active phase’s weights. See the [UI notes](ui.md#current-draft-layout) for verification status.
- **One-time patch notes.** A dismissible banner above the shop lists buffs, nerfs, and price changes. Dismissal is remembered per update in the browser. Later releases can use a new patch ID.
- **Daily precomputation.** The [Pages workflow](../.github/workflows/pages.yml) generates 120 days ahead, with local generation as a fallback. This and the all-green requirement carry forward from v13.

## [Gauntlet](gauntlet.md)

Start with the [five-fight handoff](gauntlet-v3.md#handoff) for the current playtest, code map, and release checks.

The [V2 archive](../gauntlet.html?v=2) has four recruits and three duo fights against nine rotating bosses. Every screened day has a sweep from at least two opening picks.

The [v3 design and build checklist](gauntlet-v3.md#build-checklist) covers five bosses, six manual pack openings, visible boss targets and ratings revealed after a hero fights. The [v3 preview](../gauntlet.html?v=3) includes 15 bosses and 15 shared passives across all 265 heroes. The [v4 balance preview](../gauntlet.html?v=4) gives all first picks a sweep route and makes Fourth Wall optional for a sweep. The [v5 rating-range preview](../gauntlet.html?v=5) shows ranges before deployment on the V4 calendar. The [v6 preview](../gauntlet.html?v=6&day=2027-01-02) gives Speed specialists a Darkseid finale and preserves the opening guarantees. Compare players' deployment decisions and how often they still rely on Armor. [Passive decision audit](balance/history.md#gauntlet-passive-decisions) · [Matchup trial](balance/history.md#gauntlet-undertested-stat-matchups)

The [pack and stamina trials](balance/history.md#gauntlet-packs-and-stamina-trials) compare late recruit strength and a third use for the first recruit. The [boss and scoring trials](balance/history.md#gauntlet-boss-difficulty-and-daily-best-ties) measured conditional win rates and tested smaller penalties. The [public V7](../gauntlet.html) uses the same fight rules with a rotating finale and a preference for more viable opening duos. Recruits show their tier finish, and exact ratings unlock when you recruit the hero. Compare V6 and V7 in player tests, including how players plan after the opening and whether they can preserve stamina for the finale. [Selection and rotation results](balance/history.md#gauntlet-planning-and-boss-rotation)

The [targeted assignment trials](balance/history.md#gauntlet-targeted-passive-assignments) compared Armor, Mastery and underused recruits. V7 keeps its assignments. Use the dated Darkseid and Ultron fixtures for playtests that compare matchup recognition and how players preserve a fighter for the finale.

## Open launch decisions

- **Gauntlet V7 playtest.** Play a full run on a physical phone and verify that a copied dated link opens the same challenge on the deployed site.

- **Subtitle.** The candidate is **“The daily superhero draft.”**
- **First-play check.** Watch a powerscaler and a comic fan play the root page on a phone. Check whether they can tell what the phase hints mean, draft and move a character, and understand the three results without coaching. On iPhone, check that the phase bar stays flush with the visible page as the browser toolbar hides and returns.

## Balance backlog

| Issue | Current evidence | Next experiment |
| --- | --- | --- |
| Premium and affordable lineup coverage | Across 485 dates, premium coverage rose from 359 days in v16 to 382 in v17. Affordable coverage rose from 314 to 335. | Track both rates and check must-pick rates for Spider-Man, Absolute Bane, and Shalla-Bal on fresh dates. |
| Cards that rarely compete | Juggernaut, Kid Flash and Hela missed near-best across both v17 ranges. The [fixed-shop rating trial](balance/history.md#v17-rating-trial-on-fixed-shops) found modest gains, strongest for Kid Flash with both Defense and Utility raised. | Test the strongest rating candidates on regenerated shops before adopting them. Review the high-volume misses for Bullseye and Red Hood. |
| Closest shops and opening approaches | V17 used the closest shop on 60/485 days. The gap exceeded 1.5 on ten days. | Check individual encounters and track route wins alongside the gap before changing weights. |
| Backup contribution rate | The [v15 audit](balance/history.md#v15-backup-contribution-audit) compared 1/6, 1/8, and 1/10 on the 265-card roster. Keep 1/8 for now. | Revisit 1/10 if faster shop screening becomes a priority and reassess its impact on competitive stacks and underperforming cards. |

See the [v17 calendar audit](balance/history.md#version-17-rotating-encounters) for the current figures.

## Proposed updates

- **Two drafts per day.** Make the second slot optional. Use separate save and challenge identities, different encounters, and low shop overlap. Precompute and balance-test both slots. A pilot pairing 56 pairs of existing v12 drafts averaged 1.125 shared cards out of 18, with four at most and no repeated boss within a pair.
- **Boss playtesting.** Check whether players notice the Phase 3 rule before choosing their opening and understand when a tagged bonus applies.
- **Rare superbosses.** Prototype Galactus with the three-phase structure and shared Motion Comic playback. See the event ideas below.
- **Super-picks.** Keep the [Superboy-Prime and Franklin Richards prototypes](balance/super-picks.md) available for a later decision.

## Backlogged

- **Power Matchup.** The [archived game](archive/power-matchup.md) remains available locally. The public game focuses on the daily draft.

## Motion Comic playback

Regular drafts use Motion Comic playback. Each phase plays out in a comic panel before its outcome appears, and the results show the encounter total after the finale. Use the same structure for future superbosses.

Reuse the existing sprites and a small set of effects across characters with similar abilities. Choose the action from the phase and the effect from the character. Sue Storm can plant a force field in front of the team on defense, then send the same effect forward to shove or contain an opponent on offense. Ranged bursts, dashes, and gadget pulses can also be shared across characters, with color and timing adjusted where needed.

Reserve bespoke poses and animation for moments that benefit from them, such as Galactus’s entrance or the Ultimate Nullifier firing. Prototype in the existing Canvas renderer and check the action at phone size. Consider [PixiJS](https://pixijs.com/8.x/guides/components/scene-objects/sprite) if effects or sprite animation become hard to maintain in Canvas. [Remotion](https://www.remotion.dev/docs/player) is a separate option if exportable video becomes a feature.

## More boss candidates (medium)

Clearing phase two could disable Kang’s finale shield. For the first rare superboss prototype, Galactus could get a Silver Surfer phase followed by a Tech, Tactics, and Utility finale built around the Ultimate Nullifier.

For future regular encounters, consider Kang, Apocalypse, Doctor Octopus, Venom, Red Skull, or Hela. Galactus and Dormammu are candidates for rare superboss events. Each needs two opening approaches, three phase-two options, a finale, a rule, and a boss sprite.

## Rotating boss rules

Keep one active rule per day. The [encounter data](../draft-encounters.js) pairs each original rule with a second option. For example, Thanos can reward spending at least $4 in every phase. Magneto’s Break His Focus combines the Metal penalty and Telepath bonus in one matchup.

For a future pass, test whether a third rule or a change in finale weights adds meaningful variety. Keep escalation and shop price changes for later. Avoid hard bans, penalties across the whole encounter and universal passives in Team Draft.

## Superbosses (medium to big)

Rare event bosses with a visible aura, for example Galactus, Knull, Dormammu, the Anti-Monitor, or Darkseid with the Anti-Life Equation. Galactus and the First Steps Galactus are already in the data; Knull would need an entry, portrait, and sprite.

- **When they appear:** on a fixed rhythm, such as once a week or on the last day of the month, so they feel like an event. Rotation stays deterministic, so everyone gets the same superboss on the same day.
- **Presentation:**
  - A "SUPERBOSS" banner and an animated glowing border around the boss header and finale card.
  - In playback, the boss is drawn larger (1.5–2×) with a pulsing aura: the sprite's outline repeated in glow colors behind it, plus drifting particles (cosmic purple for Galactus, black-and-gold symbiote tendrils for Knull, flames for Dormammu).
  - The scene darkens or tints, and the screen shakes on the boss's turn.
- **Gameplay aura (the main point).** The rules themselves show the boss is on another level:
  - **Presence in every phase.** "Knull's darkness: every phase, characters below Defense 4 lose 1."
  - **Overwhelm thresholds.** "Too powerful to face: in the finale, anyone below Power 5 or Defense 5 scores half."
  - **Can't be beaten head-on.** "Galactus can't be punched: the finale runs on Tech, Tactics, and Utility" (the Ultimate Nullifier, outthinking him).
  - **Lower ceiling.** "You can only hold him off: the finale caps at 12." A near-max score becomes a brag.
  - **Whole-team final stand.** Every drafted character counts fully in the finale, so depth beats one star.
  - **Two-phase fight.** The boss takes phases two and three and escalates.
  - **Minions and heralds first.** Earlier phases feature the Silver Surfer for Galactus or symbiote dragons for Knull.
  Thresholds, phase-wide penalties, a lower cap, and reweighted stats are simple to score. The whole-team and two-phase versions change the encounter structure.
- **Other gameplay:** keep three phases and the 15-point cap by default. Two rules instead of one (for example a weakness plus a stat twist), a slightly higher budget, and a lower screening target, so a great score feels earned. The results and share text could show a special square or label for clearing a superboss.
- **Effort:** the aura and banner are canvas and CSS work on the existing playback (moderate). Each superboss also needs encounter content, rules, balance screening at its own target, and a large boss sprite.

## Team coverage (big; prototype first)

Let each stat in a phase use the assigned character who is best at it, so a Power specialist and a Speed specialist cover each other. A middle version charges a small penalty per extra character. More realistic and more interesting drafting, but it reopens balance (cheap specialist stacks) and needs a full harness comparison against current rules before any decision.

## Additional ideas

- Explain backup contributions in terms of the points players typically see.
- Review Doorman's ratings or phase Utility weights if shop audits show a recurring issue.

## Character candidates

The v12 roster expansion is documented in the [roster audit](balance/history.md#version-12-roster-expansion) and [archived sprite handoff](archive/v12-sprite-handoff.md). Galactus, Odin, the Living Tribunal, the Beyonder, Dormammu, Mephisto, Doctor Manhattan, and the Spectre remain potential boss additions.

## Other ideas, not yet chosen

- Streaks and stats for Team Draft (days played, streak, average share of the daily best).
- A one-line, number-free hint on each shop card for players who don't know a character.
- Archive mode for past days as practice, without affecting streaks.
- One scout per day: reveal one character's stats before lock-in.
- A weekly rhythm, such as a harder weekend boss rush.
- Playback polish: points popping over characters, a cheer on a clear, a shake on a failure.
- A "clear phase" button.
