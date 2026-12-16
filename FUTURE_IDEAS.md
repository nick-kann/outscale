# Team Draft: ideas to revisit

Future changes to which boss, phases, shop, or scoring a day gets need a new draft version so published days and shared links stay intact.

## URGENT — Precompute daily Team Drafts before adding the three-green rule

Run the shop search in the existing GitHub Actions deploy workflow and publish several months of drafts as versioned JSON on GitHub Pages. First-time visitors should download the draft for the current New York date and skip the browser’s search of up to 288 shops. This uses the existing free GitHub Pages setup for a public repository and needs no live backend.

- For the next draft version, require at least one highest-scoring lineup to clear all three phases. Show that lineup in the best-lineup reveal when there’s a tie. Keep the three-green requirement even when falling back to a shop that misses another screening check.
- Verify coverage before deploying and publish several months ahead so midnight in New York doesn’t depend on a deployment. Retain the existing worker for legacy challenge links and local development, and keep published drafts tied to their original version.
- Before release, simulate a full year and log which checks fallback shops miss. In the initial 96-date simulation, all dates found a three-green top lineup within the existing search. Of those, 88 also met every existing check and 8 needed a fallback.

## v11 encounters

Ultron, Green Goblin, Loki, and Kingpin bring the regular calendar to eight Marvel and eight DC encounters per shuffled cycle. Each gets two opening approaches and three phase-two variants.

Give each boss a mechanic tied to how they fight. Show the exact rule and any affected shop tags before lock-in. Named character rivalries and boss dialogue are out of scope.

- **Ultron.** A tagged Hacker assigned to the finale triggers up to +2 team points once. The shop tag shows who qualifies.
- **Loki.** The opening approach determines whether the finale favors Tactics and Utility or Power and Defense. Both finales are visible before drafting.
- **Green Goblin.** The first finale backup earns a quarter of its fit, double the usual contribution. Later backups keep their normal rates.
- **Kingpin.** Unspent money buys up to +2 points in a staffed finale, at one point per dollar.

For a later version, clearing phase two could disable Kang’s finale shield. Use Galactus as the first superboss prototype on a fixed monthly date. Give the event three phases with the normal 15-point phase and 45-point encounter ceilings. A Silver Surfer phase can lead into a Tech/Tactics/Utility finale built around the Ultimate Nullifier.

### Motion Comic playback

Regular drafts use Motion Comic playback. Each phase plays out in a comic panel before its outcome appears, and the results show the encounter total after the finale. Use the same structure for future superbosses.

Reuse the existing sprites and a small set of effects across characters with similar abilities. Choose the action from the phase and the effect from the character. Sue Storm can plant a force field in front of the team on defense, then send the same effect forward to shove or contain an opponent on offense. Ranged bursts, dashes, and gadget pulses can also be shared across characters, with color and timing adjusted where needed.

Reserve bespoke poses and animation for moments that benefit from them, such as Galactus’s entrance or the Ultimate Nullifier firing. Prototype in the existing Canvas renderer and check the action at phone size. Consider [PixiJS](https://pixijs.com/8.x/guides/components/scene-objects/sprite) if effects or sprite animation become hard to maintain in Canvas. [Remotion](https://www.remotion.dev/docs/player) is a separate option if exportable video becomes a feature.

## 1. Boss rotation in v10 and v11

In v10, the daily pick hashes the date with each boss key (`boss-0` … `boss-11`) and takes the lowest value. Those near-identical keys bias the result:

| Boss | Days in 2027 | Days in 2028 |
| --- | ---: | ---: |
| Deathstroke | 86 | 93 |
| Poison Ivy | 79 | 86 |
| Bane | 52 | 38 |
| Darkseid (Omega Beams) | 44 | 42 |
| Every other boss | 9–16 | 8–21 |

V11 uses a seeded cycle where every encounter appears once per cycle, with no consecutive appearances of the same boss. Darkseid retains two separate encounters.

## 2. More boss candidates (medium)

For future regular encounters, consider Kang, Apocalypse, Doctor Octopus, Venom, Red Skull, or Hela. Galactus and Dormammu are candidates for rare superboss events. Each needs two opening approaches, three phase-two options, a finale, a rule, and a boss sprite.

## 3. Opening-phase pools (small)

Each boss has one fixed opening with two approaches. Draw the opening from a small pool, as phase two already does, so a returning boss plays differently.

## 4. Boss rules with more personality (small to medium)

The current rule is one penalty per boss: marked characters lose up to 2 points in the finale. Ideas that keep rules simple and visible before drafting:

- **Rule pools.** Two or three rules per boss, drawn daily. Thanos might target flyers one day and ranged attackers the next.
- **Counters as well as weaknesses.** A green tag for characters who gain points against this boss, beside the existing yellow penalty tag. "Thanos respects warriors: close-range fighters +1."
- **Stat twists.** The boss changes the finale's stat weights. "Doom's decoys: Tactics counts double." "The Joker's gas: Tactics counts half."
- **Assignment rules.** "Magneto locks down metal: metal characters cannot go in the finale." "Deathstroke picks off stragglers: backups in the finale score nothing." "Darkseid's Parademons: the finale needs at least two characters."
- **Encounter-wide rules.** The rule reaches every phase, not just the finale. "Black Adam's storm: flyers −1 in every phase."
- **Escalation.** Earlier phases matter to the boss. "Carnage spreads: if phase two fails, the finale is −2."
- **Shop rules.** The boss touches the money. "Lex Luthor buys the market: $6+ cards cost $1 more today."

The solver can model penalties, bonuses, weight changes, and bans directly. Minimum-count and escalation rules need small solver changes. Screening keeps each day's best near target either way.

**Where to start.** Counter tags and stat shifts fit the current phase structure. Assignment rules can follow. Escalation and shop rules need the most solver and screening work.

## 4b. Superbosses (medium to big)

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

## 5. Team coverage (big; prototype first)

Let each stat in a phase use the assigned character who is best at it, so a Power specialist and a Speed specialist cover each other. A middle version charges a small penalty per extra character. More realistic and more interesting drafting, but it reopens balance (cheap specialist stacks) and needs a full harness comparison against current rules before any decision.

## 6. Balance follow-ups

- Retest the backup rate (1/6, 1/8, 1/10) on the 129-card roster and 18-card shop. It was chosen on the 89-card, 16-card setup.
- Reword backups in the scoring help as points ("each extra character adds about 1–2 points") instead of "one eighth".
- Watch Spider-Man (optimal on about 90% of his days without being a must-pick) and Bane, Blue Beetle, and Iron Fist near the 25% must-pick line.
- If the opening phase keeps letting joke heroes keep pace, look at Doorman's ratings or that phase's Utility weight.

## 7. Character candidates

The next draft roster is staged in [the v12 card table](draft-roster-v12.js). The [sprite handoff](SPRITE_HANDOFF_V12.md) lists the exact incarnations and source filenames. See the [balance plan](TEAM_DRAFT_PLAN.md#version-12-roster-expansion) for release checks.

- **$2–$3:** Bullseye, Domino, Mockingbird, Hellcat, Silk, Jubilee, Nick Fury, Multiple Man, Kraven the Hunter, Kingpin, Shocker, Vulture, Batroc, Dinah Soar, Frog-Man, Grasshopper, Batwoman, Spoiler, Robin (Carrie Kelley), Arsenal, Rick Flag, Lady Shiva, Rorschach, Vibe, Bumblebee, Riddler, Two-Face, Scarecrow, Black Mask, Heat Wave, Plastique, Detective Chimp, Ambush Bug, Polka-Dot Man, Ratcatcher 2.
- **$4–$5:** Iceman, Psylocke, Spider-Woman, X-23, Cable, Bishop, Emma Frost, War Machine, Nova, Cloak and Dagger, Dazzler, Firestar, Havok, Mantis, Nebula, Darkhawk, Deathlok, Blink, Sif, Sabretooth, Doctor Octopus, Electro, Rhino, Red Skull, MODOK, Lizard, Kid Flash, Miss Martian, Batman Beyond, Stargirl, Wonder Girl, Big Barda, Deadman, Azrael, Jessica Cruz or Kyle Rayner, Killer Croc, Killer Frost, King Shark, Cheetah, Black Manta, Metallo, Clayface, Ra's al Ghul.
- **$6–$7:** Black Bolt, Hercules, Beta Ray Bill, Adam Warlock, Sentry, Mighty Thor (Jane Foster), Wonder Man, Loki, Hela, Red Hulk, Abomination, Apocalypse, Ultron, Kang, Mandarin, Power Girl, Captain Atom, Flash (Wally West), Superboy, Etrigan, General Zod, Lobo, Brainiac, Bizarro, Reverse-Flash, Steppenwolf, Solomon Grundy, Enchantress, Black Adam, Doomsday.
- **Screen and alternate versions:** The Batman's Batman, Catwoman, and Riddler; Superman (2025); First Steps Fantastic Four; Bloodsport and King Shark (The Suicide Squad); Doom Patrol's Negative Man, Elasti-Woman, and Crazy Jane; Absolute Superman, Flash, Catwoman, Black Canary, and Bane.
- **Cosmic candidates:** Galactus, Odin, the Living Tribunal, the Beyonder, Dormammu, Mephisto, Doctor Manhattan, and the Spectre are boss candidates. Superboy-Prime and Franklin Richards have separate [super-pick prototypes](SUPER_PICKS.md).
- **New to the draft data:** Hawkman, John Stewart, Huntress, Mister Miracle, Valkyrie, and Shuri. Comics Guy Gardner joins Hal Jordan in the draft pool.

## 8. Other ideas, not yet chosen

- Streaks and stats for Team Draft (days played, streak, average share of the daily best).
- A one-line, number-free hint on each shop card for players who don't know a character.
- Archive mode for past days as practice, without affecting streaks.
- One scout per day: reveal one character's stats before lock-in.
- A weekly rhythm, such as a harder weekend boss rush.
- Playback polish: points popping over characters, a cheer on a clear, a shake on a failure.
- Desktop quality of life: drag characters between phases and a "clear phase" button.
