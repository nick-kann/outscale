# Pantheon shared board handoff

**Shared board v12** — [All 90 fighters](board/README.md) are playable from [Pantheon Beta](https://playoutscale.com/pantheon/) on the OUTSCALE picker. See [the tournament](playtests/board-90.md), [the Raider follow-up](playtests/raider.md), [Palm and ranged counterplay](playtests/counterplay.md) and [implementation assumptions and replay contract](board/RULES.md). Continue human checks of counterplay and the draft rulings. The game loads the finished fighter clips. Both board builds use the summon and ability drawings from the effects studies.

**[Pantheon Ascension](board/README.md#pantheon-ascension) is approved for deployment.** The integrated build offers `pantheon-captains-13` for bots, pass-and-play and versioned friend rooms. Both captains become public at match start. Keep all 90 available temporarily and leave Beta as the default. See the [playtest checklist](captains.md#review-checklist). [Pass twelve](playtests/field.md) tested all 90 captains, substitute Commons and the changes to Wukong III, Bunyan IV and Van Helsing IV. In the [Mulan trials](playtests/mulan-shield.md), reducing her shield to 1 increased deaths without a clear drop in team score. Mulan keeps 2 shield and now [earns Flank through basic attack damage](playtests/mulan-flank.md) at IV. Keep healers unchanged for human tests. Check whether the defense can cover other lanes while stopping a supported runner. Keep [six slots](playtests/economy.md), [promotion costs](playtests/promotions.md) and [per-charge XP](captains.md#eleventh-pass) for deployed Commanders. Human games should test whether players advance or spend another order on Silver Bolt, how well they protect [Mermaid](playtests/mermaid.md), and whether timing energy and promotions is a meaningful choice. Preserve v12 matches, room state and saves. [Backlog](../roadmap.md#devlog-and-backlog).

**Ascension header.** The portrait opens captain ranks and promotions. Three diamonds below it track XP. The helmet shows occupied fighter slots and the gold gem shows available energy. Select either player name during planning to see losses in place of energy while inspecting fighters. A team with no fighters shows its loss count in a message. Keep the board size and the space for event notices and replay stages intact.

**Visual review.** The [private gallery](board/README.md#visual-review) uses the duel’s real promotion beat at ranks II–IV and scripted examples for abilities. All 90 captains now have individual rank IV details. Keep the gallery outside Pages. In live Ascension games, check support effects in a crowd, overlapping damage and healing, and both seats’ view of Wukong on a phone. This pass leaves rules, saved games and balance unchanged.

[Pass eight](playtests/guard.md) removed Spear. Keep Achilles’s passive guard, Hook, Monster, Dracula and the Odysseus–Mulan pairing as they are for now. See [trick deck counters](playtests/trick-ideas.md), [missing teammates](playtests/collections.md), [mixed decks](playtests/mixed.md) and [repeatable support](support.md). The [640 Hard games](playtests/song.md) predate Leonardo’s extra Pulley charge at III and linked damage bonus at IV.

| If you are working on… | Start here |
|---|---|
| Gameplay, bots or balance | [Rules and roster sources](#rules-and-roster-sources) → [Implementation and tournament plan](#implementation-and-tournament-plan) |
| A working build or a new checkout | [Finding the prototype](#finding-the-prototype) |
| Character motion or battle effects | [Art and playback](#art-and-playback) |
| The retired eight-card game | [Local practice handoff](README.md#agent-handoff) and [frozen rules](pantheon-1.md) |

Keep the shared board on its own rules version. Publish only `board/dist/play/` at `/pantheon/`. The homepage Beta button and old practice bookmarks with `?pantheon=1` lead to the shared board. Keep the eight-card game and its replays local. See the [Pages file list](../../.github/workflows/pages.yml). Team Draft and Gauntlet remain independent.

## Mobile navigation

Keep the next action where the player is already looking and touching. One deliberate tap or click selects the item and previews it immediately. Show what tapping it again will do. Confirm on the next tap or click of that same selection, whether it comes immediately or minutes later. Never require a timed gesture. Keep visible, keyboard-accessible controls for every shortcut.

Use the [menu shortcuts](board/README.md#menu-shortcuts) as examples. Keep the target in place during preview. Scrolling, reading, changing focus and inspecting deck portraits preserve the selection. A canceled gesture never confirms. A different pick replaces the selection. Start fresh when leaving the picker, hiding the selected fighter with a filter or completing an edit. Default highlights and hover count as zero taps. Keep saving, clearing, joining, readying up, locking orders and leaving explicit. Preserve pass-and-play privacy screens.

Use a single tap when the target has one clear action. The star in Beta or crown in Ascension makes a deck member captain and the deck name in a friend lobby opens the picker. A full deck needs one more decision. Show all ten options, mark the captain and explain who inherits the role. Cancel returns to the same card and filter. Save stays explicit.

Keep decisions visible while scrolling. Show the selected deck name above the fighter strip. **Undo clear** restores the editor state only while the cleared draft is empty. Keep that history local to the current editor, especially across pass-and-play handoffs. On small screens, check that the larger captain and footer targets leave each card and neighboring button usable.

Label a turn-ending action by its consequence. [Pass round](board/README.md#passing-a-round) submits an empty turn. Unused energy carries over either way. Keep the refill preview capped at 9 and stop showing it from round 12 onward.

In [orders and replay](board/README.md#orders-and-replay), tapping an ordered ally or the corresponding review row stops the reveal timer and opens that fighter for edits. Once locked, revisions still require **Cancel lock** where available. Use legal choices for attack availability so empty-tile aiming and spotted shots remain available.

Keep attention on the field during [round resolution](board/highlights.js). Use the existing sprites and team colors for up to two highlights. Put the full action list on pause, and leave a three-row recap visible until the player continues. Skip empty stages in normal playback and stepping. Keep them in the log and jump using the original playback index in the current player's view. Check both seats, reduced motion and small phones.

Check [quick picks](board/tests/quick_picks.py), [two-player setup](board/tests/play.py), [order edits](board/tests/follow.py) and [replay controls](board/tests/finish.py) on desktop and phone layouts. During phone playtests, watch where a player has to stop, search for a control or move their grip.

## Rules and roster sources

**[Ability order in v12](board/RULES.md#ability-order-in-v12).** The four visible stages are Abilities → Melee → Move → Ranged. Within Abilities, apply protection, move fighters, then deal damage. Test Aladdin jumping over Thor, Hermes flying into a hammer path and Palm hitting a landing. Knockback and advances triggered by a defeat follow the hit. Saved v11 games keep hits before ability movement.

**[Rush comparison](playtests/board-v12.md).** Rush scored 66.4% in v12 and 68.8% in v11 on 64 matched games per version. The earlier 70.3% was the prototype. Hard and Expert moved in opposite directions. Check Winged Rush against more deals and opponents before tuning. Older tournament results use earlier rules.

**Captains and Grim Reaper.** In v12, captains start in hand at printed stats and Reaper uses [Last Hour](board-abilities.md). In the [trial](captains.md#progression-to-test), classes determine how XP is earned. Paid promotions unlock each fighter’s Awakening and Ascension. [Soul Harvest](mythics.md) grows from first defeats on either side. Death Sentence spends those souls on a delayed mark. Choose Ascension in the shared client. The host chooses the rules for both players and rematches retain those rules. The [standalone lab](board/README.md#build-and-play) remains available for simulation analysis.

### Earlier versions and compatibility

**[Ability movement in v11](board/RULES.md#ability-movement-in-v11).** Check Bull Rush against a normal step to E1. The bull lands first. Test Hermes against an ordinary step and a competing ability. Only the latter can cause a clash. Check adjacency before melee and the shot origin after a push. Existing rooms through v10 keep their old timing.

**[Returns in v10](playtests/board-v10.md).** Test both seats. Odin deals 3 now and 2 to the row next Abilities. Thor and Buddha return two rounds after casting. The Palm warning shows when to Hold. Saved rooms through v9 retain the old timing.

**Prediction shots in v9.** Choose Attack and tap an empty blue tile twice. Only an enemy on that tile after movement can take the hit. Test a sidestep, a failed move, and an ally entering the tile. Earlier rooms keep their original targeting.

**[Four-stage resolution in v8](board/RULES.md#resolution-in-v8).** The gold marker follows Abilities → Melee → Move → Ranged. Check a melee knockout before a shot, a sidestep that dodges and a failed move that leaves the target exposed. Test both seats and reduced motion with `python3 tests/impacts.py` from the board folder. Older rooms preserve their rules.

**[Shooting through teammates in v7](board/RULES.md#basic-attacks-and-signatures).** Basic attacks pass through teammates. Enemy fighters and cover block as before. Keep signature sight checks separate. Existing saved games through v6 retain friendly blocking. See the [paired bot tests](playtests/board-v7.md).

**[Ranged balance in v6](board-v6.md).** In v6 and v7, ordinary attacks need a clear row or column. Fighters with range above 1 deal 1 less basic damage at point-blank range, minimum 1. Check the [matched results](playtests/board-v6.md) before tuning further. Test Push and Pull from both seats on the same three tiles. Old saved rooms keep their rules and cards, including v5 events.

**Arena rules since v5.** [Arena events](board-design.md#arena-events) apply to new mapped games. On Ashen Strand, check that Ash Storm disables basic attacks for both sides even at point-blank range. Movement and signatures stay available. The [event reader](board/event-demo.js) shares its stage with fighter abilities. [Arena art](board/arena-art.js) draws the ash and the mossy limestone used in the ridge example and on the field. Build the client and room worker together before release. Existing v3 and v4 rooms retain their original rules. Check the round countdown, event icon, reduced motion and mirrored positions with `python3 tests/arena_events.py` from the board folder and `node --test outscale/pantheon-events.test.mjs` from the root. See the [event trials](playtests/arena-events.md) for the v5 baseline and earlier prototypes.

**Fighter stats.** The [reader and orders](board/planning.js) show health, basic attack and basic range using the current match’s roster. Keep the figures above the ability example on desktop and directly below the board on phones. Repeated selection switches blue attack tiles to gold skill reach. Keep the crosshair labeled “Attack range” in both views. Show the skill’s reach under its name when it has a [mapped pattern](board/ranges.js). Underline the range shown on the board.

**Range previews.** [Skill patterns](board/ranges.js) describe open-board geometry. The planning view checks current sight and draws target arrows from legal orders. When changing reach, check the card text, the pattern and the sample animation together. Build and run `python3 tests/ranges.py` from the board folder. Try Florence on A4, inspect her twice and check that the two-tile heal crosses an ally. Check Zeus at D4 with no enemies, then add cover. The blue attack and gold skill previews use the same distance rule.

**Follow orders in v4.** Use [movement timing](board-design.md#one-round) and the [planning contract](board/RULES.md#plan-and-event-contract). Confirm the front step before choosing its tile with a teammate. Check that changing the middle step releases the entire tail while the front keeps its order. Run `python3 tests/follow.py` from the built board folder. Existing v3 saved rooms retain their rules. The restriction on summoning directly ahead of a runner stays in force. A red warning marks open home tiles one step earlier during summoning. Check both seat orientations with `python3 tests/runner_warning.py`.

### Source files

Use `main` in `nick-kann/outscale` as the shared starting point for Pantheon. If you already have work in progress, keep your changes and check for updates on `main` before integrating them. The [seven signature revisions](https://github.com/nick-kann/outscale/commit/5771b0060e7084f4e7c5e347c62ebcb1ead0eb35) are included in the rules below.

| Question | Source to use |
|---|---|
| What happens and when? | [Board design](board-design.md), especially [one round](board-design.md#one-round) and [signature timing](board-design.md#signature-timing). Detailed timing takes priority over abbreviated cards and older trials. |
| Which fighters and assets? | [Roster v8](../roster-v8.json) has 90 distinct IDs across `first` and `rotation1` through `rotation8`. Join by full name, keep the stable ID for code and art, and distinguish the two seats in a mirror. |
| What does each fighter cost? | Use the [v6 overrides](board-v6.md) first. Other cards use the Stats column in [fighter results](playtests/fighter-results.md) for energy, max hearts, basic damage and basic range. The signature column is historical. Ignore shop prices. |
| What does each charge do? | [First 17 cards and resolution order](board-abilities.md) plus [the other 73](collection-ideas.md). All 90 are implemented. These two Markdown tables supply card text to [the roster builder](board/roster.cjs). Record any timing assumptions alongside tests. Keep [the five adopted changes](playtests/melee-vs-range.md#five-signature-changes) for Hannibal, Anubis, Headless Horseman, Pied Piper and Einstein. |
| What is still provisional? | [Rarity assignments](roster.md#proposed-collection), most tuning values, the recruitment deadline and remaining human tests. Rarity gives no automatic stat bonus, captain bonus or deck limit. |

### Six accepted Legendary reworks

Use [Legendary signatures](board-design.md#legendary-signatures) for the six adopted abilities and [Legendary playback](board/RULES.md#legendary-playback) for the animation contract. [Sample scenes](playtests/effect-fixtures.json) include both Hercules outcomes, the shield relay, linked flight, contested crossing, War and two graves. The [Ascend study](../studies/pantheon-effects/ascend/README.md#engine-and-pose-handoff) plays these v3 outcomes. For a collision, the first target recoils into the second fighter and returns to the starting cell. Only a confirmed push changes cells.

The [earlier balance study](playtests/legendary/README.md) supported adopting all six without pair nerfs. Hermes spends both orders and grants no free attack. Check his timing and Athena’s adjacency requirement with players. The shared board uses four bot difficulties and the 672 Expert budget.

### Seven earlier cases to keep testing

The [collection regression suite](../pantheon-collection.test.mjs) exercises the revisions below and all 90 charges from each seat. Keep these checks when integrating effects.

| Fighter | Test the current rule |
|---|---|
| [Invisible Man](board-design.md#invisibility) | Vanish on reveal, before attacks. Direct orders miss without retargeting. Area hits and collisions still work. Take one ability step, with no attack or crossing. Hide the path and destination from the rival until round end, including replay cues. |
| [Buddha](board-design.md#heavenly-palm) | Heavenly Palm A warns both sides through the next planning window. During Abilities two rounds after casting, check protection and apply 3 to enemies or 1 for Hold after ability movement. A blocked move earns no discount. Impact-round arrivals are safe. A knockout before impact cancels it even if Ra revives Buddha. Check simultaneous Palms. |
| [Medusa](board-design.md#petrification) | Check one or two squares straight ahead with clear sight. Stone cancels the entire order, prevents damage and still blocks. Test a guard and mutual Petrification. |
| [The Genie](board-design.md#three-wishes) | One wish per duel. Test Life, Power and Freedom separately, including a contested teleport and a forbidden scoring landing. |
| [Thor](board-design.md#returning-hammer) | Throw straight. Move Thor sideways next round and trace the return to his new square. Check corner touches and Thor falling. |
| [Odysseus](board-design.md#trojan-horse) | Reserve one slot and full cost once. Hide the passenger until next round, then allow orders. Opposing horses contesting one cell keep their cards and energy. |
| [Nikola Tesla](board-design.md#static-trap) | The marked square is active only next round. A successful enemy entry takes 2 before scoring. An ally or blocked step leaves it untriggered. |

## Why the board works this way

The original practice game made it easy to miss who hit whom and how much health remained. The redesign gives players time to build a formation and decide when to break away. A cheap fighter can intercept a runner or fill an open file while energy accumulates for a Mythic. Aim for a learned match within ten minutes. Measure planning and playback separately.

- **Same game on phone and desktop.** Both bring exactly ten distinct fighters. Beta uses a 7×7 field with five active slots per side. Ascension and Captain Lab allow six. Five cards **in hand** is a separate cap. Guarantee the captain plus three shuffled teammates. Draw one in rounds 2–12 if there is room. A full hand defers the draw.
- **Simultaneous private plans.** Gain 3 energy each recruitment round, capped at 9. Bank unused energy. Recruit zero or more through round 12. Normally place on empty home squares, excluding the one directly in front of a rival about to cross. Arrivals reserve space immediately and first act, take hits and obstruct shots next round.
- **One order per existing fighter.** Step one cardinal square, attack a chosen target, use a ready active signature or Hold. In Beta each fighter gets one charge per duel, including passives. Ascension kits can also grant repeatable effects and refresh charges. Hold stays put and skips attacking. It grants no general shield. Sideways movement lets a defender contest a crossing. See [Robin, Mulan and Leonidas](board-design.md#one-position-to-put-on-the-table).
- **Range and sight.** Use the starting board. Basics can aim in any direction within range and pass through teammates. For signatures with a radius use `dx² + dy² ≤ range²`. A Line shot is blocked by the interior of an intervening occupied square on either team. From B2 to D4, C3 blocks. C2 and B3 only touch the corners. Reach ignores intervening fighters. Test cover separately. Projectile artwork has no bearing on legality.
- **Resolve once.** Use [the detailed sequence](board-abilities.md#resolution-details). Hits within a volley land together. Due returns resolve during Abilities, after ability movement and direct hits. After movement, check basic ranged shots against the original aim and current positions. Ordinary moves require an empty destination or a valid follow. Opposing claims within one phase cancel both moves. Resolve delayed effects before scoring. Forced movement cannot score.
- **Win by crossing.** More crossings in the same exchange wins. Remove tied crossers and continue. A wipe alone wins nothing. Draw when neither army nor any possible reinforcement remains, or after round 20 without a winner.

## Finding the prototype

The [playable board, optimized bots and visual studies](board/README.md) are in `outscale/pantheon/board/` on `main`. A fresh checkout has all required source and assets. Build from the repository root with Node 22 or later.

```sh
node outscale/pantheon/board/build.mjs
node outscale/pantheon/board/rooms/build.mjs
node --test outscale/pantheon*.test.mjs
```

| Entry | Use |
|---|---|
| [Playtest](board/README.md#play-with-friends) | Run `npm run dev` and open `/pantheon/`. [Twelve presets](board/README.md#new-premade-decks), custom decks, four bot levels and two ways to play friends share the battle controls. [Cloudflare rooms](board/MULTIPLAYER.md) are live. Reopen Pantheon in the same browser and select **Resume duel**. [Two profiles](board/tests/rooms.py) passed production recovery checks. A physical Wi-Fi to cellular test is still open. Legacy v2 peer links cannot recover a discarded page. |
| [Two-player lobby](board/MULTIPLAYER.md) | Create the room before choosing a deck. Test both the short link and manual code entry. Match the guest ID, decline and retry, then accept. Check display names and [battle chat](board/MULTIPLAYER.md#battle-chat) after a reload. Test both senders, two independent fades, a tab switch and a five-message burst. Check that a lost confirmation leaves Retry available and preserves the next draft. After locking, inspect a fighter and return to chat. Cancel the lock, check the restored plan and lock again. A second lock or timeout takes priority over a late cancellation. Check that only the host can switch arenas, that changing maps clears readiness and that the map stays fixed through a rematch. Check chat, reload while waiting, change decks after joining, and ready both seats. Test both the [saved room](board/tests/rooms.py) and [peer fallback](board/tests/play.py). Earlier v2 and v3 invitations retain their original handshake. |
| [Desktop and mobile layouts](board/README.md#reading-the-board) | On desktop, both landscapes extend behind the hand, orders and replay. Keep the mobile buttons and gold selection arrow. Run [the desktop check](board/tests/desktop.py) after building to verify both arenas, dragging a card onto the field and resizing during a turn. |
| [Kraken reactions](board/README.md#kraken-reactions) | Test simultaneous reactions in [saved rooms](board/tests/rooms.py) and [peer duels](board/tests/play.py). [Audio checks](board/tests/audio.py) cover all four sounds, mute and reduced motion. The [touch check](board/tests/play.py) verifies that the bubbles clear the top row’s health bars and pinning reactions leaves every tile and the hand in place. Keep reactions out of turn storage and replay. |
| [Music and effects](board/README.md#music-and-sound-effects) | Build the board and run [audio checks](board/tests/audio.py). Test lobby playback from the picker and a direct visit with autoplay blocked. Check the 20-second opening against the full Midnight Crossing loop, a muted reload and a failed download. Keep victory music tied to the viewer’s result after playback. Check a fast start, looping and returning from another app on physical phones. |
| [Deck previews](board/menu.js) | Hover over a lobby portrait or deck sprite, or focus it with Tab, to read the fighter’s card. Click to keep it open and press Escape to dismiss. On touchscreens, tap another sprite to switch cards or tap again to dismiss. The preview and the hand share [rarity frames](board/frames.js). Run [the menu checks](board/tests/play.py) after building. |
| [Abilities and range](board/README.md#reading-the-board) | Tap a hand card, a rival or an ability during orders. Test an unaffordable card and a blocked shot. After locking online, inspect either side and leave a fighter open as the opponent locks. Playback should start automatically. Attack still shows range when there are no legal targets. Check **Lost** after a defeat, replay and revival on both seats. |
| [Sprite examples](board/ability-examples.mjs) | Ability examples use sample fighters. Check Gingerbread Man’s vertical dash and Wukong’s simultaneous hits for 2, 3 and 2 damage across three rows. Poseidon alternates between Push and Pull until the player chooses a direction. Check Robin’s wounded target, Zeus’s three hits and a rival’s mirrored cast. Cover the reader with the guide and check reduced motion. Include the reader in the ten-fighter phone test. |
| [Summon energy](board/planning.js) | Bank the first round to see 6/9 with three incoming diamonds. They [pulse together](board/round.css) every 2.2 seconds at up to 52% opacity or stay dim with reduced motion. Reserving a summon updates the preview. It stops at 9 energy or on round 12. |
| [Build and play](board/README.md#build-and-play) | Open the generated `dist/practice.html` for a full duel, `dist/expert-lab.html` for comparisons or `dist/round.html` for the scripted round, five summons and crowded board. |
| [Engine](board/engine.js) and [core](board/core.cjs) | Use the [shared exchange](board/exchange.js) and [additional signatures](board/abilities.js). The [Palm experiment](playtests/palm-board.mjs) is a separate timing reference. Leave the original game's `duel.js` and `general.js` intact. |
| [Search](board/planners.js), [difficulty](board/difficulty.js) and [worker](board/worker.js) | All four levels share the optimized rules. See [simulation and browser checks](board/README.md#regression-and-simulation-checks). |
| [Board source map](board/README.md#where-to-make-changes) | Edit the source files and rebuild. The fixed study preserves earlier visuals. The duel includes optimized scenery and replay layers. |

Paper examples typically defend row 7 and score on row 1. The side-facing duel plays from A toward G for seat zero. Convert positions and directions together before comparing outcomes.

## Bots and performance

In **Play a bot**, pick a difficulty below the board and then a deck. Each duel and rematch draws a rival independently of the deal. Each of the four [styles](board/bot.js) has a 25% chance and keeps its own deck and priorities throughout the match. Raider rushes, Warden intercepts, Regent builds an army and Marshal balances advancing with defense. The standalone trial retains manual style selection for testing.

| Difficulty | Decision |
|---|---|
| Easy | Sample one of up to three locally scored plans. |
| Normal | Compare tactical plans against plausible replies this round. |
| Hard (default) | Extend a few promising plans one additional round near a crossing or Odin warning. |
| Expert | Simultaneous Monte Carlo tree search with **672 simulations**, three sampled rival hands and a three-round depth cap. |

Start one worker search at round entry using the bot's hand, its own deck composition and public information. Exclude pending orders, the rival's hidden hand and both future draw orders. Discard stale replies. Keep the faster forecast and full replay consistent. Recheck hidden information when adding horses and invisible movement.

The original private studies used the earlier 17 cards. The first league ran 5,760 games. In the next 3,168 games, Expert 672 scored 65.1 per 100 against Hard and 52.8 against 336. The latter interval spanned 47.4–58.2. Keep 672 as the chosen budget. Its advantage over 336 remains uncertain.

Optimizing Expert reduced mean Node process CPU per decision from 66.6 to 30.0 ms. All 336 paired decisions at 672 matched. At 6× Chromium slowdown the optimized median was 144.8 ms and the 95th percentile was 241.8 ms. Ambient caching and fewer redundant redraws saved an estimated 16.0% CPU on Laurel Falls and 2.7% on Ashen Strand. All 54 synchronized screenshots and 360 waterfall frames matched. These are host measurements. Battery life, heat and real phone speed remain unmeasured.

**Historical melee trial before v6.** [Closing on shooters and avoiding unanswered fire](playtests/counterplay.md#melee-follow-up) gave inconsistent results across two melee teams. The trial kept the bot and cards unchanged. For a new comparison, test advancing Robin against Werewolf and mixed Tin on v12. Use deal 901000 to review whether a player can protect the approach and still threaten a crossing.

**Heavenly Palm and advancing shooters.** The [counterplay trial](playtests/counterplay.md) covers 4,928 Hard games and 14,208 fast games. That study predates v6. The bots now compare selective Hold, support for a crossing, final attacks and coordinated shots at the caster. Across 380 delayed warnings against random teams, direct Palm knockouts fell from 287 to 243. Full-game gains were uncertain. Across all 1,106 revised Hard warnings, the two cancellations came on opposite seats of one deal. Replay 801015 to see Robin and David spend their charges together. Use 501001 to review holding and trading in the same turn.

Once a range-three opponent advances, all four personalities consider combined fire, recruitment by reach and protection. Try the [mixed Tin Raider](playtests/counterplay.md#what-if-robin-plays-the-actual-raider) against Robin’s advancing Raider and the delayed Buddha and Zeus team. It scored 49.0 and 65.1 per 100 respectively. The adjacent Werewolf team scored only 28.1 against the advancing Raider. Test how much covering fire a player needs. Check whether the Palm warning gives meaningful choices even when Buddha is safe. Workers matched on phone and desktop layouts. [Expert CPU](playtests/counterplay.md#checks-and-performance) was about 10% higher on the Node lab positions in one run. Profile on a physical phone before integration and preserve the 672 budget.

**Raider follow-up.** [Matched trials](playtests/raider.md) put the revised Hard Raider at 49.7 against the Regent and 53.4 against the Warden on the same random tens. With presets the scores were 49.7 and 50.3. Scores include half a point for draws. The Raider considers a combined volley, takes covering shots and tries the flanks. It still leads early but commits fewer doomed advances. In a mirror of Robin’s dedicated ranged ten it scored 56.0, up from 11.5, with more time spent exchanging fire. The Mulan preset still scored only 13.5 into that defense. Across two samples against Robin's ranged defense, Tin's mixed team scored 52.9 and Werewolf's team with adjacent basics scored 47.1. Try those attacks with people before considering balance changes. Use the [runner](playtests/raider.cjs) for new comparisons and keep the historical policies separate.

**Original league.** [The v2 report](playtests/board-90.md) records 193,536 games, including 144,180 in the full screen. All charges fired. Keep strong pairs. Investigate repeated ranged basics, missed rush opportunities and how often Palm makes Hold compulsory. [Search CPU](playtests/board-90.md#performance-and-mobile-checks) increased on matched lab positions. Keep the 672 budget and profile before changing it.

## Implementation and tournament plan

1. **Build a versioned roster.** Check 90 unique IDs, 90 stat lines and 17 + 73 signatures with exactly one entry per fighter. Keep the seven regression cases above covered. Extend legal orders, resolution, bot choices and playback events together. Track unresolved interpretations such as Quick Draw, overlapping pulls and swaps in [the earlier assumptions](playtests/full-roster.md#assumptions-and-limitations) and new fixtures.
2. **Prove each ability works.** Exercise activation and counterplay from both seats. Check charge consumption, simultaneous deaths, hidden information, collisions, slot limits, revival, warning expiry and last-round scoring. Confirm that search, resolved results and replay agree. A bot that never chooses an ability needs a targeted test before drawing balance conclusions.
3. **Run a seeded tournament.** Record rules revision, decks, captain, strategies, budgets, seed ranges and seat swaps. Compare rush, staged buildup and counterattack with varied captains. Include mirrors, cheap teams, Mythic-heavy decks, coordinated melee, ranged defense and early ranged advances. Use a fast validated planner for broad coverage and stronger search to challenge outliers.
4. **Separate strong cards from broken combinations.** Screen all 90 fighters and 4,005 unordered pairs. Report deployments, signature use, wins, draws, round counts and sample sizes. Score a draw as half a point. Recheck outliers on fresh paired deals with each skill alone, both on and both off. Try deliberate counters and use constructed positions for rare triggers. Separate bot mistakes from card weaknesses.
5. **Report before tuning.** Keep strong pairs. Recommend a nerf only after repeatable dominance against varied opponents who adapted and still lack a credible answer. Test the smallest change separately. Save reproducible commands, seeds, summaries, uncertainty and example replays under [playtests](playtests/). Update this handoff and the [roadmap](../roadmap.md#devlog-and-backlog). Run `npm run check` and `npm test` for repository code changes.

### Evidence worth retesting

| Earlier study | What it tells us |
|---|---|
| [Board and decks](playtests/board-and-decks.md) | More open space favored rush. A sixth body favored defense. With ten cards, ending recruitment after round 12 cut draws from 7.52% to 1.75%. Median length was 13 rounds. Those scripts used basic attacks. |
| [Full collection](playtests/full-roster.md) | Zeus + Sun Tzu scored 62.78 per 100 on fresh openings. Their individual strengths explained the result. Repeated long-range basics were a bigger concern than any pair interaction. |
| [Melee counterplay](playtests/melee-vs-range.md) | The Tortoise's coordinated melee deck scored 65.4 against Robin's ranged defense and 34.7 when the shooters advanced early. Retest both responses with current Invisibility. |
| [Heavenly Palm A](playtests/heavenly-palm.md) | Across 9,000 matched deals per condition with 17 fighters, saving immediately scored 49.59 against the best tested reply. Delaying Buddha scored 57.80. Check whether Hold feels compulsory and whether the caster can actually be reached. |

## Art and playback

**Home screen.** The [12-second exhibition](board/home-battle.js) runs on the [fighter timer](board/motion.js) on the home, difficulty and two-player menus. Each difficulty has its own fighter sprite and short italic line. The exhibition uses existing sheets and effect painters, caps scheduled updates at 20 Hz, stops behind menus and stays still with reduced motion. [Menu styles](board/play.css) use OUTSCALE’s shared touch feedback. After building, run `python3 outscale/pantheon/board/tests/home.py` to check both arenas, touch and mouse presses, the loop and reduced motion.

**Damage on contact.** [Impact timing](board/impacts.js) uses projected loss events and the existing film clock. Keep projectile endpoints, signature timing and HP changes together. After building, run `python3 tests/impacts.py` from the board folder for both viewpoints, pause, rewind, skip, reduced motion, Quick Draw, Chain Lightning and delayed damage. For Kraken reactions, [the duel test](board/tests/play.py) opens both pickers before checking overlap. Each clip lasts two seconds, so waiting through both replay checks can miss a valid overlap.

**Keep the approved interaction direction.** Use the side-facing board and compact lower controls from the round study. Keep all 49 cells and both goals readable at 320 × 568 and 390 × 844 as well as desktop. Reflow controls to avoid scrolling during a turn. Stagger crowded ranks, layer by foot height and move health bars aside. Preserve fighter size through a flank and facing through vertical steps.

Drag or tap a card. Lift the portrait, dissolve it into pixels and show the translucent fighter and range. Accept a legal gold square immediately, even mid-dissolve. Keep reservations private and reversible. Reveal both sides together. Choose targets manually. Float the pending gold pixel marker gently and tap the same target again to confirm. Advance focus individually and allow corrections. Keep Hold distinct from a shield. Avoid an extra Advance All button. Show hits, lost hearts, rescues, movement and crossings in readable beats with a recap, replay, skip and reduced motion.

**Goals and results.** [Opening flags and the result ribbon](board/finish.js) use the local view. Both seats advance to the right. Keep the pixel instruction and flags pulsing through opening card and tile previews until a summon is confirmed or skipped. Reduced motion shows both steadily. [Invalid placements](board/summoning.js) briefly replace the footer instruction. Pulse the open tiles and left arrows twice independently of the goal banner, keeping red runner warnings visible. Show the result on the crossing beat and keep it through the final recap, including after Skip. A tied crossing can lead to another round. Run `python3 tests/finish.py` from the built board directory to check both seats and reduced motion.

**Battle header.** Both layouts show five helmets for fighter slots, nine diamonds for available energy and numeric totals. Use the visible board during replay. Keep the rival Trojan Horse passenger and energy hidden until the next round. Keep health bars on individual fighters. A team name opens inspection during summoning and orders.

**Command cues.** The [shared board](board/README.md#reading-the-board) frames the active fighter in cyan throughout aiming. Gold marks the pending action. When the next fighter takes focus, the corners tighten once unless reduced motion is on. Keep the cue legible above animated poses on both arenas. The command portrait shares the fighter’s animated frame. Choosing a target preserves the idle or wounded animation. Confirming any order adds a green check beside the existing action icon until revision or playback. Keep confirmation immediate and avoid playing the attack before reveal.

**Attack targets.** During planning and order review, each targeted enemy shows one sword per confirmed attacker. A multi-target strike marks each enemy once, even when two spirits from Hades aim at the same one. Derive the count only from local orders. Clear the corresponding swords during revision, hide them at handoff and remove them for replay. Shields, redirects and conditional hits resolve on reveal.

**Card frames.** Hand cards and their lift textures share bronze, blue, gold and prismatic rims with one through four diamonds. The deck builder shows the tier and can filter by rarity. The [working list](board/rarities.json) is cosmetic and provisional. Keep it separate from cost, summon effects and bot evaluation.

| Work owner | Boundary and first review |
|---|---|
| Gameplay and balance | Own legality, event order, combat outcomes and what each viewer can see. Provide replayable examples with fighter IDs, cells, phases and results so animation work can proceed independently. |
| Fighter animation | **Standalone study tentatively done.** All 90 fighters have idle, walk, attack, hit, wounded, victory and defeat clips. Start with the [playback instructions](motion/README.md#use-the-assets), [review findings](motion/REVIEW.md#texture-repairs) and [animation guide](../art/fighter-animation.md). The **right column** of the [Leonidas comparison](../art/animation/leonidas-comparison.gif) remains the approved walk and victory reference. |
| Summons and ability effects | **Integrated for all 90 fighters.** Start with the [current effects index](../studies/pantheon-effects/README.md#which-version-to-use). Ascend supersedes the earlier versions of 12 Legendary summons, six Legendary signatures and six Mythic summons. Each group documents its casting cues. Keep the [seven deferred entrances](../studies/pantheon-effects/README.md#summon-timing-and-rarity) unchanged. |

**Snow Queen’s Ice Wall.** The [two sections](board/ice-wall.js) share the crown silhouette and blue shadows of her fighter sprite. The cast, settled wall and ability reader use the same drawing. Keep the section order when mirroring the board. The original effects study remains separate.

**Persistent board art.** [The board painter](board/art.js) reuses the effect drawings for Mjölnir, Trojan Horse, Static Trap, Brick Shelter, Ice Wall, Ice Trail and Gungnir. [Replay cues](board/signatures.js) keep the public markers for each beat so rewinding restores the right objects. Check both seats with [the effects sweep](board/tests/effects.py). The play build draws Mythic arrival poses at native resolution between the scenery and foreground effects. Keep the position and size aligned with the idle sheet. [Formation checks](board/tests/follow.py) cover movement arrows above an enemy on a short screen.

**Shared-board effects.** Both builds use [the reviewed art](../studies/pantheon-effects/README.md) on the live camera. [Signature playback](board/signatures.js) consumes each viewer’s projected events. Keep hidden steps off the rival board until recap. Open a Trojan Horse only when its passenger is public in the next planning position. Heavenly Palm casts a shadow through planning. Both Palms share one impact at 1,320 ms, and a knockout cancels a pending cast even after revival. Full-field Mythic arrivals play in sequence so neither covers the other. Their order has no gameplay effect.

**Keep or Revise follow-up.** From the 66 clips in `74fbc3d`, 24 were approved and 42 were revised again (23 summons and 19 abilities). [Buddha’s descending light](../studies/pantheon-effects/effects.js) reaches the home lotus with stepped cream and amber bands. Keep this beam prominent. [The effects sweep](board/tests/effects.py) checks its position on all seven rows from both seats. The changes use the same playback clocks and leave fighter pose sheets alone.

**Roster effects review.** We sampled one summon and one representative ability for each of the 89 fighters besides Zeus. The pass revised 39 summons and 27 abilities across 54 fighters. Check [Merlin’s dragon and Athena’s owl](../studies/pantheon-effects/ascend/arrivals.js) for readable silhouettes, [Mummy’s wraps](../studies/pantheon-effects/fables/signatures.js) for staggered contact, and [Ra’s lighting](../studies/pantheon-effects/mythics/sky.js) for broken reflections. The [browser sweep](board/tests/effects.py) checks canvas coordinates on both arenas. Replay alternate targets and delayed turns when reviewing a specific ability.

**Pixel effects.** [Board art](board/art.js) draws effects at their native resolution before scaling to the camera. Zeus’s [eagle and landing](../studies/pantheon-effects/ascend/heavens.js) use three wing poses and short cracks at his feet. [Chain Lightning](../studies/pantheon-effects/mythics/signatures.js) flashes once at each target in order. Regenerate the storm from [board/storm.js](board/storm.js) with the [study adapter](../studies/pantheon-effects/mythics/prepare.py). The [effects sweep](board/tests/effects.py) checks for invalid pixel coordinates on all seven home squares in both arenas. Ra’s rays break into short streaks. Wukong’s cloud trails a red sash and casts flecks of light on the stones. Thor lights the arena with the study’s palette swaps.

**Verification.** Run the [effects sweep](board/tests/effects.py) after the [board build](board/README.md#build-and-play). It uses the collection suite’s legal orders for all 90 charges, both seats and mirrored arrivals. Browser checks cover both arenas, mobile and desktop layouts, interruption, reduced motion and friend play. A physical phone check of sustained frame pacing, heat and battery remains open. The rules, bot settings and separate beta are unchanged.

**Animation review.** The two phone reviews accepted 77 of 81 flagged clips. Astra reviewed the [four further revisions](motion/REVIEW.md#four-follow-up-clips). The [mobile comparison](motion/README.md#texture-review) preserves all three rounds. The optional overnight review of all 630 clips remains deferred in the [roadmap](../roadmap.md#devlog-and-backlog).

**[Five idle comparisons](motion/preview/idle-five.gif).** The top row plays one previous cycle and the bottom plays two new cycles. Shorter clips rest at neutral until the GIF repeats. Each fighter has [individual drawings and timing](motion/idles/). From `outscale/pantheon/motion`, run `node build.mjs leonidas robin mulan shere genie`, then `npm test` and `node ../board/build.mjs`. The original neutral sprites and the other six actions per fighter match the previous export. Verified ten visible fighters and reduced motion on both arenas in Chrome at 390 × 844.

**[Remaining 85 idles](motion/REVIEW.md#individual-idles).** The board now uses the individually timed loops for the full roster. To compare the old and new motion, choose **Idle** and **Previous** in the [review viewer](motion/README.md#specialist-review). Astra’s notes include the source poses that still hold a stride or a rear. From `outscale/pantheon/motion`, run `npm run build`, `npm test` and `node ../board/build.mjs` after editing the drawings. Check sustained playback on a physical phone during the next board trial.

**Next animation check.** [The playable board](board/motion.js) uses the [timing manifest](motion/preview/art/motion.json) and loads sheets for visible fighters. Playback follows the same clock as the battle effects. Keep the original sprite available during entrances. Leave the editable files and comparison sheets in the study. Check Robin Hood, Leonidas and Mulan first, then ten fighters together on a physical phone. Verify reduced motion, pose readability and sustained frame pacing.

Follow [battle effects and lighting](board-design.md#battle-effects-and-lighting) and [sprite standards](../art/README.md#playback-sprites). Use crisp stepped contours, limited palettes and light catching actual terrain. Avoid smooth vector arrows, airbrushed halos and generic neon overlays. Test both Ashen Strand and Laurel Falls with ten fighters. The five existing entrances are David's sling stone, Blackbeard's gunpowder, Athena's wreath, Hercules's landing and Zeus's thunderbolt. Scale spectacle with rarity. Zeus lights the sky, water and stone across both halves while landing on one tile. Only his separate attack should show enemy hits.

## After the tournament

Test the last recruitment round, blocked shots, contested finishes, Palm warning, hidden movement and health readability with newcomers. Record device, elapsed time, confusion and voluntary rematches separately from simulations. Collect [bot and friend duel](concept.md#playing-alone-and-with-friends) feedback first. Keep solo progression, [Rewrite Fate](v1-checklist.md#rewrite-fate), collection and eventual competitive play on the longer roadmap.
