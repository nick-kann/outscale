# Daily superhero draft roadmap

The game is a daily superhero draft for **powerscalers first and comic fans too**. Character incarnations should feel distinct to players who know their feats. The phase goals, shop prices, and results should make sense to someone who just likes comics.

Use the [balance workflow](balance/workflow.md) to run an experiment and the [balance history](balance/history.md) for results. Gameplay changes to ratings, prices, shops, phases, bosses, or scoring need a new draft version so historical days and challenge links keep working.

## Implemented in the working tree

- **Draft-only homepage.** [Outscale](../index.html) opens directly into the daily draft. New share links go to the site root. [Both legacy draft routes](../tests/game.test.js) retain the challenge parameters when redirecting. Power Matchup is archived and excluded from the Pages build.
- **V14 variant balance.** [14 cards were adjusted](balance/history.md#version-14-variant-balance) to better reflect their comic or screen incarnations. All 605 audited dates had an all-green optimum. The reproducible [calendar audit](../scripts/audit-draft-calendar.mjs) is now in the repo.
- **V15 Absolute Bane.** [The Abomination card](balance/history.md#version-15-absolute-bane) now costs $5 with Power 5 and uses artwork from the giant Venom fight. All 605 audited dates had an all-green optimum.
- **V16 premium prices.** [Apocalypse and Kyle Rayner](balance/history.md#version-16-apocalypse-and-kyle-rayner) now cost $6. Both reached near-best on the regenerated calendar, and every audited day retained an all-green optimum.
- **One-time patch notes.** A dismissible banner above the shop lists buffs, nerfs, and price changes. Dismissal is remembered per update in the browser. Later releases can use a new patch ID.
- **Daily precomputation.** The [Pages workflow](../.github/workflows/pages.yml) generates 120 days ahead, with local generation as a fallback. This and the all-green requirement carry forward from v13.

The v16 balance pass is in the working tree. The draft opens at the site root, and the old draft paths redirect there.

## Open launch decisions

- **Custom domain.** The game is named **Outscale**, and `playoutscale.com` is the chosen domain. Confirm the Pages deployment and HTTPS before sharing the launch URL. The candidate subtitle is **“The daily superhero draft.”**
- **First-play check.** Watch a powerscaler and a comic fan play the root page on a phone. Check whether they can tell what the phase hints mean, draft and move a character, and understand the three results without coaching. On iPhone, check that the phase bar stays flush with the visible page as the browser toolbar hides and returns.

## Balance backlog

| Issue | Current evidence | Next experiment |
| --- | --- | --- |
| Premium and affordable lineup coverage | On 485 matched dates, premium coverage went from 358 days in v15 to 359 in v16. Affordable coverage went from 316 to 314. | Track both rates and check must-pick rates for Spider-Man, Absolute Bane, and Shalla-Bal on fresh dates. |
| Cards that rarely compete | At 1/8, John Constantine, Gambit, Thor, and Vision missed near-best across both v16 ranges. Professor X appeared in a near-best lineup once in 25 shops. | Review the phases where those cards come closest to competing, plus the high-volume misses for Bullseye and Red Hood. |
| Closest shops and opening approaches | V15 and v16 both used the closest shop on 40 of 485 days. The gap exceeded 1.5 on nine v16 days, down from ten. | Check individual encounters and track route wins alongside the gap before changing weights. |
| Backup contribution rate | The [v15 audit](balance/history.md#v15-backup-contribution-audit) compared 1/6, 1/8, and 1/10 on the 265-card roster. Keep 1/8 for now. | Revisit 1/10 if faster shop screening becomes a priority and reassess its impact on competitive stacks and underperforming cards. |

See the [v16 calendar audit](balance/history.md#version-16-apocalypse-and-kyle-rayner) for the current figures.

## Proposed updates

- **[Gauntlet — daily boss rush](gauntlet.md).** Prototype a separate daily run with four permanent recruitment picks, three escalating duo fights and boss-specific trait interactions. Start with the combat and stamina simulations. Every published day must have a three-win path.
- **Two drafts per day.** Make the second slot optional. Use separate save and challenge identities, different encounters, and low shop overlap. Precompute and balance-test both slots. A pilot pairing 56 pairs of existing v12 drafts averaged 1.125 shared cards out of 18, with four at most and no repeated boss within a pair.
- **More phase variety and distinct boss rules.** See the opening pools and boss mechanics below. Test how each rule changes lineup choices.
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

## Opening-phase pools (small)

Each boss has one fixed opening with two approaches. Draw the opening from a small pool, as phase two already does, so a returning boss plays differently.

## Boss rules with more personality (small to medium)

Older boss rules can penalize marked characters by up to 2 points in the finale. The v11 encounters also use counters, different finales, backup boosts, and reserve spending. Further rules should be simple and visible before drafting.

- **Rule pools.** Two or three rules per boss, drawn daily. Thanos might target flyers one day and ranged attackers the next.
- **Counters as well as weaknesses.** A green tag for characters who gain points against this boss, beside the existing yellow penalty tag. "Thanos respects warriors: close-range fighters +1."
- **Stat twists.** The boss changes the finale's stat weights. "Doom's decoys: Tactics counts double." "The Joker's gas: Tactics counts half."
- **Assignment rules.** "Magneto locks down metal: metal characters cannot go in the finale." "Deathstroke picks off stragglers: backups in the finale score nothing." "Darkseid's Parademons: the finale needs at least two characters."
- **Encounter-wide rules.** The rule reaches every phase, not just the finale. "Black Adam's storm: flyers −1 in every phase."
- **Escalation.** Earlier phases matter to the boss. "Carnage spreads: if phase two fails, the finale is −2."
- **Shop rules.** The boss touches the money. "Lex Luthor buys the market: $6+ cards cost $1 more today."

The solver can model penalties, bonuses, weight changes, and bans directly. Minimum-count and escalation rules need small solver changes. Screening keeps each day's best near target either way.

**Where to start.** Counter tags and stat shifts fit the current phase structure. Assignment rules can follow. Escalation and shop rules need the most solver and screening work.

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
