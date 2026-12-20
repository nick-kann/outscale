# Gauntlet five-fight previews

Open the [v4 balance preview](../gauntlet.html?v=4) with `?v=4`. The [original v3 preview](../gauntlet.html?v=3) is available for comparison. The [rules and solver](../src/gauntlet/gauntlet-v3.js) use the [shared passives and assignments](../src/gauntlet/gauntlet-abilities.js). [Playable v2 and earlier experiments](gauntlet.md) cover the three-boss game.

The [v5 rating-range preview](../gauntlet.html?v=5) uses the same calendar and fights as V4 with separate saves. Before a recruit first fights, cards show rating ranges of 1–3, 4–5 or 6–7. The exact ratings appear after deployment. [Rating clue results](balance/history.md#gauntlet-boss-rule-and-hidden-rating-trials)

The [v6 Speed finale preview](../gauntlet.html?v=6&day=2027-01-02) keeps the rating ranges and gives Darkseid three separate targets. Meet 10 Speed, 12 Defense and 12 Utility. Clear two of the three to win. Darkseid's Omega Beams still reduce Utility by 2 if the duo misses Defense. V6 uses its own screened calendar and saves. [Matchup results](balance/history.md#gauntlet-undertested-stat-matchups)

The public [V7 Gauntlet](../gauntlet.html) keeps the V6 fight rules. Cards show their tier finish and ability at recruitment. Exact ratings unlock as soon as a hero joins your team. It rotates the finale boss without consecutive repeats and favors daily packs with more opening duos that can sweep. V7 uses its own calendar and saves. [Rotation results](balance/history.md#gauntlet-planning-and-boss-rotation)

Players should be able to explain a pick before committing it. “I can beat this boss with my second-best duo and save my fastest hero for the finale” is the kind of decision we want.

## Handoff

- The [Gauntlet entry](../gauntlet.html) opens V7, with 15 bosses across five tiers. [V2](../gauntlet.html?v=2) remains available for its original three-fight challenges. Use the [Darkseid](../gauntlet.html?day=2027-01-10&v=7) and [Ultron](../gauntlet.html?day=2027-02-19&v=7) fixtures to see whether players recognize a specialist, save a use for the finale, and understand the loss when a pick fails.
- [Gauntlet V3](../src/gauntlet/gauntlet-v3.js) defines the five-fight boss pool, base rules, and solver. [V4](../src/gauntlet/gauntlet-v4.js) adds opening fairness, [V6](../src/gauntlet/gauntlet-v6.js) adds the Speed matchup, and [V7](../src/gauntlet/gauntlet-v7.js) schedules finales and selects daily packs. [Gauntlet UI](../src/gauntlet/gauntlet-ui.js) dispatches by link version and saves by New York date and version. V5 shares V4's generated days with its own presentation and saves.
- The [Pages generator](../scripts/precompute-drafts.mjs) writes daily candidate numbers for V2, V3, V4, V6 and V7. The UI reconstructs the run from that number and generates the day locally when the file is unavailable. Keep existing dated links and saves pinned to their original rules. Run `npm run check` and `npm test` after changes. Reproduce the V7 calendar audit using the commands in the [rotation results](balance/history.md#gauntlet-planning-and-boss-rotation).
- [Boss WebPs](../assets/bosses/) are shared by Gauntlet's start cards, scouting banners and fight panels, and by Team Draft encounters that use those bosses. [Portrait positions](../src/shared/portraits.js) control the cover crops. Doctor Doom, Black Adam, Thanos, Deathstroke and Poison Ivy use the supplied replacement art. Check the vertical cards and wide banners at desktop and phone widths when changing art.
- Finish the [playtest checklist](#4-build-and-playtest), including a physical-phone run and a deployed dated link. Expand the pool toward 25 bosses after launch.

## Daily run

Show all five bosses in order, including their challenges and special rules. Everyone gets the same bosses, packs and pack order for the New York day. Allow one scored run with resume support. Aim for 3–4 minutes for returning players.

| Fight | Recruitment before combat | Heroes recruited | Difficulty |
| --- | --- | ---: | --- |
| 1 | Open packs 1 and 2 separately | 2 | Easy |
| 2 | Open pack 3 | 3 | Moderate |
| 3 | Open pack 4 | 4 | Challenging |
| 4 | Open pack 5 | 5 | Hard |
| 5 | Open pack 6 | 6 | Superboss |

- Players **open every pack themselves**. Show three choices, confirm one permanent recruit and discard the other two. Later packs get stronger. Future packs stay hidden. Fourth Wall moves the next manual recruitment forward by one fight.
- Field two heroes per fight. Each starts with two uses by default. Each appearance costs one use, even on defeat. Resting preserves uses. Six heroes provide 12 base uses across 10 deployments. Show uses left and flag who will be exhausted before commitment.
- Keep playing after a loss. Keep the current skippable animation pace, about 3.36 seconds per fight, and respect reduced motion.

## Combat and results

Each boss shows its three challenge targets and one short special rule. In V7, pack cards show each hero’s identity, ability, and tier finish. Recruiting a hero reveals their ratings in **Your team** and lets players preview a selected duo’s totals and passive effects before committing. In V4, ratings and tier finishes unlock after each hero’s first fight. Add both heroes’ ratings for each challenge, apply the displayed effects and compare each total to its target. Meeting the target counts. **Clear two challenges to win a green.** Clear all three for a perfect fight.

For example, against targets of 10 Power, 10 Defense and 10 Tech, a duo with 11 Power, 11 Defense and 6 Tech wins 2–1. Show which challenges passed and what each effect changed.

Rank by bosses defeated, then points. The preview awards 5 points per cleared challenge. Partial credit is `floor(5 × total / target)` for a missed challenge. Five fights at 15 points each give a 75-point ceiling. V4 uses targets of 6, 8, 9, 10 and 12. V3 uses 11 in the finale. Distinguish these achievements in results:

- **Sweep** — five green fights.
- **Daily best** — the highest score among sweeps, including every tied route.
- **Perfect challenges** — all 15 challenges cleared. Only a sweep is guaranteed each day.

## Opening fairness

V4 screens for a sweep from each of the three first picks and at least four of the nine opening duos. At least one full sweep must bypass Fourth Wall. The generator favors dates where a sweep requires giving up immediate fight points at least once. [Calendar results](balance/history.md#gauntlet-v4-opening-fairness) track the trade-off between opening flexibility and sweep difficulty.

## Shared passive abilities

The preview has 15 shared passives. Each of the 265 heroes has exactly one, fixed across bosses and days. Assign by character and incarnation. Some passives may suit only two heroes. Bosses have their own rules that change which heroes are valuable. Avoid hidden teammate comparisons and character-exclusive effects.

### Design rules for every ability

1. **Useful while undefeated.** A player chasing five greens must be able to benefit. Exclude loss-triggered bonuses.
2. **Clear in one sentence.** State the trigger and effect. Players should be able to tell before committing whether it will apply.
3. **Under player control.** The player can deliberately trigger the effect or choose when to benefit from it.
4. **Fits the character.** Check the specific incarnation and explain the assignment through their powers or behavior.
5. **Competitive.** Compare magnitude, frequency and cost across the whole pool. Avoid a conditional bonus that another passive grants unconditionally at the same strength.
6. **Useful when recruited.** Check remaining fights, upcoming challenges and available partners. Set pack eligibility so a passive still has a chance to matter.

### First pool

Card text refers to the hero carrying the passive. “All three” means all three stats the current boss tests. Examples are current assignments.

| Passive | Card text | Eligible packs | Example heroes |
| --- | --- | --- | --- |
| Heavy Hitter | Gain +2 Power. | 1–6 | Thor, Thing |
| Rage | Gain +3 Power on your second fight. | 1–5 | Hulk, Red Hulk |
| Burst Speed | Gain +2 Speed on your first fight and +1 Speed on your second. | 1–6 | Flash, Quicksilver |
| Armor | Gain +2 Defense. | 1–6 | Colossus, Luke Cage |
| Strategist | Gain +3 Tactics when your partner fights for the first time. | 1–6 | Nick Fury, Deathstroke |
| Wild Card | Gain +3 Utility. | 1–6 | Plastic Man, Beast Boy |
| Overclock | Gain +4 Tech on your first fight. | 1–6 | Cyborg, Shuri |
| Leadership | Gain +1 Defense and +1 Tactics. | 1–6 | Captain America, Cyclops |
| Adaptation | Gain +1 in each tested stat rated 3 or lower. | 1–6 | Mystique, Clayface |
| Mastery | Gain +1 in each tested stat rated 5 or higher. | 1–6 | Lady Shiva, Doctor Fate |
| Quick Start | Gain +1 to all three in your first fight. | 1–6 | Nightcrawler, Black Widow |
| Prep Time | Gain +1 to all three if you sat out the previous fight. | 1–5 | Batman, Red Robin |
| Momentum | Gain +1 to all three if you fought in the previous fight. | 1–5 | Juggernaut, Rhino |
| Regeneration | You can fight three times instead of twice. | 1–4 | Wolverine, Mr. Immortal |
| Fourth Wall | Open the next pack early and use its recruit right away. | 3–4 | Deadpool, She-Hulk |

### Trigger and stacking rules

- Check eligibility against the remaining bosses, including the current one. Only offer a stat bonus if at least one remaining challenge can use it. For Adaptation and Mastery check the hero’s printed ratings. Keep affected ratings hidden until revealed.
- Count deployments per hero. For Prep Time, the hero must already have been recruited and available during the fight they skipped. Resting twice earns one bonus. Momentum requires consecutive deployments. Both use the immediately preceding fight, regardless of outcome.
- Fourth Wall triggers when you confirm Deadpool or She-Hulk. Open the following pack manually, recruit and field either hero immediately. The next fight has no new pack. You still recruit six heroes total. Only one Fourth Wall card can appear in a day. Pack 5 is excluded because it would bring a finale recruit into fight 4.
- Apply each deployed hero’s passive once to their own printed stats, then add the two contributions and apply the boss rule. Bonuses stack across heroes, including identical abilities. Two Armor heroes add 4 Defense. A partner’s bonus cannot change a rating trigger. Show the net effects before commitment.
- Regeneration gives its owner a third use from recruitment. Pack 4 is the last chance to make three appearances. Pack 6 offers only abilities usable on debut.

The [first experiment](balance/history.md#gauntlet-v3-shared-passives) isolated individual effects. The [preview calendar audit](balance/history.md#gauntlet-v3-preview-calendar) tests the revised abilities on real assignments with boss rules and stamina.

Defer both hero-specific and shared active powers. Revisit post-fight upgrades after testing the passive game.

## Build checklist

### 1. Design the rules and content

- [x] Draft the passive pool. Record the exact sentence, effect size, trigger, stacking rules, eligible packs and example heroes for each. Review against all six design rules.
- [x] Review the nine existing bosses and add at least six more to target 15 at launch, three per tier. Give each three targets, one visible rule and multiple viable counters. Check portraits and playback assets.
- [x] Assign one passive to every hero. Audit all 265 assignments for gaps, duplicates, thematic fit, unused abilities and late-pack eligibility.
- [x] Set internal price bands of 2–4, 3–5, 3–5, 4–6, 4–7 and 6–7. Define rest timing, effect order, ties, points and the overall score display.
- [x] Plan and test a daily finale rotation that avoids consecutive repeats. [V7 rotation results](balance/history.md#gauntlet-planning-and-boss-rotation)
- [ ] Expand toward 25 bosses after launch, then reassess variety before aiming for 40+.

### 2. Prototype and measure

- [x] Build a versioned simulator and solver. Verify against exhaustive scoring on representative runs. Check that every legal decision sequence can field two fighters through the finale.
- [x] Screen every day and fallback for a sweep from at least two opening picks. Compare random play, immediate wins and forward planning using the visible ratings in the original balance audit. Repeat the difficulty checks with hidden ratings during playtesting.
- [x] Add a strongest-card baseline and measure repeated bosses between adjacent days.
- [x] Measure forced final pairs, viable alternatives and unused picks on sweep routes. Compare with the [v2 forced-finale baseline](balance/history.md#gauntlet-v2-finale-choices) and record the [v4 route audit](balance/history.md#gauntlet-v4-sweep-routes-and-finale-choices).
- [x] Measure how often each passive changes the available winning decisions while undefeated. [Passive decision audit](balance/history.md#gauntlet-passive-decisions)

### 3. Balance the game

Use the [balance workflow](balance/workflow.md). Compare each change on the same packs and bosses first, then regenerate days to test the combined rules.

- [ ] **Passives and heroes.** The [V7 assignment trials](balance/history.md#gauntlet-targeted-passive-assignments) compared underused heroes and Armor reliance on fixed and regenerated days. Compare whether players recognize and save Speed specialists or feel compelled to draft Armor on the two dated fixtures.
- [ ] **Packs and stamina.** The [pack and stamina trials](balance/history.md#gauntlet-packs-and-stamina-trials) measured early recruit usage, unused recruits and forced finales, and checked that every legal run could finish. Observe whether players can keep an early recruit available when they want one and how often they feel forced into their finale duo.
- [x] **Bosses and scoring.** Compare win rates by boss and tier on undefeated paths, check alternative counters and daily-best ties, and test targeted adjustments. Keep V6's rules after the [boss and scoring trials](balance/history.md#gauntlet-boss-difficulty-and-daily-best-ties). Track boss-specific first losses in playtesting.
- [x] **Daily difficulty.** Compare calendar policies for planning, opening choices, repeated bosses and forced finales. V7 preserved the sweep guarantees over a full year and two holdouts. Measure player sweep frequency in playtests. [Selection and rotation results](balance/history.md#gauntlet-planning-and-boss-rotation)

### 4. Build and playtest

- [x] Implement v3 generation, precomputation, local fallback, replay and saves. Verify v1 and v2 saves and dated links under their original rules.
- [x] Build the five-boss preview, manual pack flow, post-fight rating reveals, passive feedback, stamina warnings and three-challenge recaps. Test on desktop and phone using the [UI workflow](ui.md#previewing).
- [x] Show five outcomes, wins, points and daily best. Keep copied results spoiler-free.
- [ ] Observe first-time and returning players. Can they explain a pick, a passive trigger and a loss? Time complete runs and track abandonment. Test provisional goals of 5–10% sweeps and 1–2% daily bests among returning players on their first scored attempt. Simulated rates cannot establish those targets.
- [ ] **Rebalance after playtesting.** Identify where players lose their first green and which picks they avoid. Check whether they understood the rule before changing its strength. Retest adjustments with players and rerun the calendar audit before release.
- [ ] Run `npm run check` and `npm test`. Verify precomputed and locally generated days match. Test refresh, duplicate actions, rollover, reduced motion, score ties, a full physical-phone run and a deployed dated share link.
