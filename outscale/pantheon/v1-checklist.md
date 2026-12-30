# OUTSCALE · Pantheon · V1 checklist

[Agent handoff](README.md) · [Roadmap](../roadmap.md#devlog-and-backlog) · [Frozen rules](pantheon-1.md) · [All 17 cards](pantheon-1.md#cards) · [Product direction](concept.md#direction-for-the-prototype)

**Proposed V1 milestone.** A player can start a practice match immediately or send a friend a private link. Both can play a full duel on a phone or desktop, understand the result and rematch. Start with the 17 designed fighters available to both players, three preset decks and a simple deck editor. Use the neutral Colosseum. Keep the full 90 for the wider release.

**Current status.** The homepage links to [Pantheon Beta](https://playoutscale.com/?pantheon=1) for practice against the General. See the [handoff](README.md) for deployment and checks. The section 3 exit test still needs a new player. Sections 4–7 take it to a shareable V1. The [roadmap](../roadmap.md#devlog-and-backlog) sets priorities.

## Already done

- [x] Choose the product order. Friend duels and instant bot play come first, followed by solo progression and later competitive matchmaking.
- [x] Define the eight-card deck, guaranteed captain, private draws, five arrivals, 2×3 formations, shared energy, simultaneous combat and round-nine limit.
- [x] Write the [ability design guide](abilities.md) and draft 17 fighters, including all six Mythics. Select [Monkey Army](mythics-v2.md#monkey-army) for Wukong.
- [x] Run the [first opposed paper duels](playtests/paper-duels.md) and [ten six-Mythic games](playtests/mythics-v1.md#opposed-trials). Record actual orders and alternative outcomes. These used the original abilities.
- [x] Establish the collection direction, working rarity counts and duplicate rewards for later testing.

## 1. Finish the first ruleset

- [x] Replay [A and F](playtests/mythics-v1.md#turn-logs) with the [revised signatures](mythics-v2.md#what-to-test-first) on matched stats. Then test the proposed stat changes individually. See the [one-stat comparisons](playtests/mythics-v2.md#one-stat-at-a-time).
- [x] Test Wukong, Ra and Zeus together and omit each in turn. Compare zero, one, two and unrestricted paid skills. Swap sides, allow the opponent to adapt and try fresh draws. [Hand-calculated lines](playtests/mythics-v2.md) include the same-deal replacements and two fresh deals with David absent from both decks.
- [ ] Run the [two-person paper session](playtests/table-session.md). Try the [fourth-round defense](playtests/paper-duels.md#what-to-test-with-people) using its original cards, then try the revised cards. Try [Odin’s warning](playtests/table-session.md#odins-warning). Record what players misunderstood and whether the loser wants another game.
- [x] Freeze [`pantheon-1`](pantheon-1.md) with all 17 cards and [worked checks](pantheon-1.md#referee-checks). Keep [Gungnir](playtests/odin-v1.md) at 2 energy for 4 damage. Resolve target ties, empty columns, missing targets, energy overflow, simultaneous deaths, seals, revival, delayed strikes and closing damage. Use Monkey Army in the current set and keep Stone Copy in historical replays.
- [x] Draft [three contrasting eight-card presets](playtests/table-session.md#optional-rematch-presets), their default captains and a short explanation of the main combo for each. The team without Mythics can win A by targeting Wukong after Sunrise.
- [x] Play each preset against both others with fresh draws. In [six agent games with reversed seats](playtests/presets-v1.md), Giant killers went 3–1, Six Mythics 2–2 and Hold the line 1–3. Giant killers won game 4 without deploying David. The [referee corrected game 6](playtests/presets-v1.md#referee-corrections) with both pilots.
- [x] Release bot practice as a public beta. Private friend rooms are planned for V1.

## 2. Build the shared battle engine

- [x] Implement [`pantheon-1`](pantheon-1.md) in an independent Pantheon module with card data and match state. Reuse existing roster IDs and art. Leave daily scores, calendars, saves and links untouched.
- [x] Validate decks and captains. Shuffle reproducibly, deal the opening three, retain two and draw before rounds two through five. Hide unplayed cards and pending choices.
- [x] Resolve private placement, optional slide, reveal, target preview, orders, energy, cooldowns, passives, simultaneous damage, casualties and end checks. Prevent illegal moves and double submissions.
- [x] Implement the 17 signatures. Test interactions including Odin’s delayed spear, Ra’s HP transfer, Buddha’s seal, Zeus’s gaps, Reaper versus healing and Monkey Army versus shields.
- [x] Produce a per-player view and a versioned event log that explains each hit. Use the same rules for practice, simulations, replays and live rooms.
- [x] Verify the engine against hand-calculated examples. Cover mirrored boards, early wipes, double knockouts, pulse timing, the round-nine draw and identical results when replayed.

## 3. First playable build against a bot

- [x] Offer instant, untimed practice with preset teams, a short skippable introduction and a clear win condition.
- [x] Build the board, hand, captain markers and card inspection. Show wounds, attacks, energy income, pool, costs, cooldowns, public status effects and rounds remaining.
- [x] Support placement, movement, undo before locking, choosing up to two skills, passing and simultaneous reveal. Highlight legal cells, targets and incoming basics. Explain unavailable actions.
- [x] Add a bot that commits using only its own hand and public information. Verify that invisible opponent choices cannot affect its move. Keep the interface responsive.
- [x] Show grouped attacks, damage, prevented damage, deaths, victory or draw, a readable recap and one-tap rematch. Provide reduced motion and sound controls.
- [x] Address portrait playtest feedback about unpredictable targets. In round two, put Leonidas and Werewolf in center against Athena left and Leonidas right. Check both center attacks point right, both opponents aim at the front defender and each tap explains one target. Repeat on the result screen after Aegis absorbs 3 of 4 damage.
- [x] Show the opening deal and mark the new draw in rounds 2–5, including with reduced motion. Keep the current action beside or below the board and put the full exchange in **Battle log**.
- [ ] Run the [newcomer playtest](README.md#resume-here) on a physical phone. Check that the player spots the new card, predicts an attack, explains a knockout and can rematch unaided.

**First playable exit test.** A new player can complete and replay a full bot duel without a facilitator, server or account.

## 4. Make deck building and combat worth replaying

The [first comparison](playtests/general-v1.md) covers the three presets and two bot policies. Broader deck comparisons and human replays are open.

- [ ] Let players choose eight different fighters and a captain, browse all 17 abilities, edit a preset, save a deck locally and recover from an invalid or outdated save.
- [ ] Run paired automated matches with swapped sides and matched draws. Compare simple attackers, passive-heavy teams, selective spending, defense, six Mythics and teams with none. Replay outliers by hand.
- [ ] Check repeated captains and openings, ignored cards, energy wasted, early kills, comeback opportunities, draws and duration. Specifically check David dependency and the value of stacking free effects.
- [ ] Tune one variable at a time. Record before-and-after results, retain failing cases as tests and retry against human decisions.

## 5. Private friend rooms

- [ ] Choose and configure the room host, deployment path and operating limits. Keep bot practice available during service outages.
- [ ] Create and join a private two-seat room by link without signup. Give both players all V1 cards. Support ready states, deck lock, opponent captain reveal and clear full, invalid and expired room messages.
- [ ] Keep the server authoritative for hidden hands, legal actions, simultaneous locks, deadlines and results. Separate the invite from the private credential used to recover a seat.
- [ ] Define relaxed and timed play, timeouts, missed placements, forfeits, leaving and room cleanup. Use a deterministic fallback compatible with the current deck rules.
- [ ] Handle reconnects, reloads, sleeping phones, duplicate locks, stale actions and a disconnect during reveal. Never expose pending orders, resolve a turn twice or silently replace a person with a bot.
- [ ] Offer a mutual rematch and the option to change decks or leave. Verify a complete match on two separate devices.

## 6. Human testing and polish

- [ ] Check all 17 cards at gameplay size. Finish readable attack cues, Mythic effects, input feedback, sound, reduced motion and an accessible text recap. Convey important effects without relying on color or audio alone.
- [ ] Test phones and desktops, touch and keyboard input, small screens, long text, slower devices and poor connections. Check both seat perspectives and left/right targeting.
- [ ] Run uncoached sessions with new and returning players. Compare practice and friend matches. Record time to start, mistakes, perceived fairness, decisive choices, match length and voluntary rematches.
- [ ] Try the [proposed first-session study](design-review.md#roadmap). Suggested signals include 5 of 6 newcomers placing unaided, 8 of 12 players explaining a meaningful decision and at least half of eligible first-game losers initiating a rematch. Treat these as learning goals. Track the three-to-five-minute target after learning.
- [ ] Fix confusing or dominant patterns and retest with another pair. Confirm that friends can teach themselves and finish without help.

## 7. Release a shareable V1

- [x] Link [Pantheon Beta](https://playoutscale.com/?pantheon=1) from the homepage through the existing practice flag.
- [ ] Add the invitation route and guest instructions. Verify direct links, refresh, asset loading and separate versioned saves. Check rights for included art and audio.
- [x] Include Pantheon practice in syntax checks, automated tests and the public packaging workflow. Exclude private service files, credentials, design notes and simulation tools.
- [ ] Run `npm run check` and `npm test`. Check the packaged site and verify Team Draft, Gauntlet, legacy routes, challenges and saves still work.
- [ ] Test room load, expiry and cost limits. Add privacy-conscious error reporting and a way to report a broken match without recording private hands, orders or invite credentials.
- [ ] Prepare a rollback or disable switch. Test the release candidate on two devices, get release approval, deploy and verify practice, invite, reconnect, result and rematch on the published build.

**V1 exit test.** Two friends can go from a shared link to a completed duel and a rematch with no coaching, accounts or purchases. A solo visitor can play immediately. Recovery works and both clients agree on the result.

## Rewrite Fate

Future PvE sharing experiment, separate from the planned friend rooms. After a run, offer **Can you do better with my deck?**

- [ ] Open the link directly into a guest attempt from the start of the encounter. Lend the sender’s exact deck and captain for the run. Require no account, collection, unlocks or deck setup.
- [ ] Preserve the encounter, difficulty, rules version, opening hand and draw order. Let the opponent respond to the guest's decisions. Keep the sender’s moves and outcome hidden until the attempt ends.
- [ ] Compare the two results side by side using the encounter’s win condition. Offer a retry, a fresh game and a share link. Keep every step playable as a guest.
- [ ] Test with a first-time player opening a link on a phone. Can they start unaided, explain how they did against their friend and start another game?

## Separate commercial release work

These are follow-on milestones under the proposed 17-fighter guest release. If V1 means a public collection launch, include them in the release scope.

- [ ] Finish the remaining 73 fighter designs and final rarity assignments. Test all abilities, artwork and full-roster interactions.
- [ ] Validate randomized starter collections, free access to counters, pack contents, duplicate compensation, Mythic protection, Legendary protection and progression pace.
- [ ] Build accounts, recovery, synchronized collection storage, pack opening, cosmetics and the Shop Coin ledger. Test starter versus complete collections and the effect of paid access on fairness.
- [ ] Before selling anything, settle pricing, disclosures, purchase validation, restoration, refunds, rights and applicable store and regional requirements.

Solo campaigns, additional territories, public matchmaking, ranked play and three- or four-player modes can be scheduled separately.
