# Pantheon board prototype

The shared board source, optimized bots, two arenas and review demos are here on `main`. The [handoff](../PANTHEON-HANDOFF.md) tracks gameplay decisions and [tournament results](../playtests/board-90.md). See the [arena event trials](../playtests/arena-events.md), [Raider trials](../playtests/raider.md) and [Heavenly Palm and advancing ranged armies](../playtests/counterplay.md) for bot decisions, matchups, seeds and replay commands. The [retired eight-card game](../README.md#agent-handoff) stays local. Pages publishes only `dist/play/` from this directory, under `/pantheon/`.

**Standalone bot trial.** All 90 fighters are available in Edit deck. Choose Edit rival deck before changing cards to give any bot a custom lineup for this session. Reset in that view restores its preset. Choose secondary options such as a passenger or wish before confirming the tile. [Implementation notes](RULES.md) describe the current rulings, effect events and seat-specific playback. The standalone trial retains its original sprites for comparisons. The new picker entry uses the [90-fighter animation library](../motion/README.md).

**[Board v12](RULES.md#ability-order-in-v12)** · Within Abilities, apply protection, move fighters, then deal damage. Aladdin can jump over Thor to dodge Mjölnir. A jump into its path takes damage, and the Palm still covers the entire board. See the [rush comparison](../playtests/board-v12.md). A normal step cannot contest them. Two abilities landing on the same tile still clash. Odin’s row hits during the next Abilities stage. Buddha’s Palm and Thor’s hammer land during Abilities two rounds after casting. After both sides lock in, follow the gold marker above the board through **Abilities → Melee → Move → Ranged**. Fighters trade hits within a stage. A knockout stops later actions. Ranged fighters can aim in any direction within reach. To predict a move, select Attack and tap an empty blue tile twice. A target can dodge a direct shot by leaving the shot’s path. Moving along the path may still get them hit. Shoot through teammates, including other shooters. Intervening enemies and cover still block basic shots. At adjacent range, fighters with printed range above 1 deal 1 less damage, minimum 1. Signatures have their own patterns. For Breaking Wave, tap the center of the strip, choose Push or Pull and the orientation, then tap again to confirm. The preview assumes nobody moves first. See the [paired bot results](../playtests/board-v6.md).

**Arena events** · Tap the event icon beside the map name for the [rules](../board-design.md#arena-events) and a [short example](event-demo.js). A short countdown appears above the board at the start of each round and pulses three times before it fades. The device’s Reduce Motion setting keeps the badge steady for the same duration. The icon keeps the count, shows an exclamation mark one round ahead and lights up during the event. Every fourth round, Ash Storm disables basic attacks for both sides on Ashen Strand. Movement and signatures still work. On Laurel Falls, Rising Ridge pushes fighters back from the middle and blocks basic shots across it.

**Runner warning** · During summoning, a red tile with an exclamation mark shows where to block a runner two steps away. It turns gold when targeted. The warning only appears if the next step is clear and you can deploy on that tile. Once the runner advances to one step away, that tile closes to new summons.

**Follow an ally** · Confirm a normal move for the front fighter. Choose Move on a neighbor and select the leader’s square twice. The paired arrow marks a follow. On the first tap, use Edit to change the leader’s order instead. Changing a step clears the line behind it. If a fighter fails to move, followers stay put. See [movement timing](../board-design.md#one-round).

**Current rules** · [Six Legendary signatures](../board-design.md#legendary-signatures) are active in the player, worker and friend duels. Use [the current playback cues](RULES.md#legendary-playback) for effects. The standalone round study and the older beta remain historical references.

## Build and play

From the repository root, use Node 22 or later. Building requires no packages, external downloads or earlier build artifacts.

```sh
node outscale/pantheon/board/build.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory outscale/pantheon/board/dist
```

Open [the playtest](http://127.0.0.1:8000/play/) or one of the standalone pages below. For the full picker, run `npm run dev` from the repository root and visit http://127.0.0.1:4173/. The dev command builds the game at startup. Edit the source, then rerun the build. Git ignores `dist/`.

| Try | What to check |
|---|---|
| [Ascension gallery](http://127.0.0.1:8000/ascensions/) | Review all 90 promotions and ability examples on a phone. Choose **All fighters → Reworked** to limit the arrows and Auto-next to the 37 changed base kits. |
| [Captain Lab](http://127.0.0.1:8000/captains/) | Play with six fighters per side. Choose **Try a trick deck** for [the latest tricks and their counters](../playtests/trick-ideas.md). Inspect all 90 cards or filter for 8 revised fighters or 12 repeatable supports. Open **Results** for [Mulan’s new Ascension](../playtests/mulan-flank.md) and [the six-slot balance study](../playtests/field.md). Inspect Leonardo, Holmes, Mermaid or Nemo for two decks built around each. Try Hunters or Pins against Stack. Expand **Mixed deck results** on earlier Common kits. Use Suggest to preview an editable plan, then Lock to resolve. Check **If the rival Holds** for forecasted team support. Compare it with the battle log and public snapshots in **Review round**. The [trial rules](../captains.md) and [promotion study](../playtests/promotions.md) are separate from live v12. |
| [Play on Ashen Strand](http://127.0.0.1:8000/practice.html) or [Laurel Falls on Expert](http://127.0.0.1:8000/practice.html?valley&level=expert) | Edit ten cards, choose a captain, pick difficulty and personality independently, then play a full duel. Inspect any fighter, reserve a summon, confirm an order by tapping again, replay the exchange or open the log. |
| [Sight tutorial](http://127.0.0.1:8000/practice.html?guide) | A shot from B2 to D4 passes through C3. Touching the corners of C2 and B3 leaves it clear. |
| [Compare bots](http://127.0.0.1:8000/expert-lab.html) or [Mulan's two paths](http://127.0.0.1:8000/expert-lab.html?mulan) | Compare Hard with four Expert budgets. The device test runs locally in a worker. The initial scores and timings are [historical 17-fighter measurements](lab/measurements.json). |
| [Watch a round](http://127.0.0.1:8000/round.html?watch), [play the entrances](http://127.0.0.1:8000/round.html?showcase), [summon Zeus](http://127.0.0.1:8000/round.html?showcase=zeus&valley) or [inspect ten fighters](http://127.0.0.1:8000/round.html?cluster) | The [fixed round study](study/round.html) preserves the earlier interaction and effects for visual comparison. Keep gameplay edits in the duel. |

## Pantheon Ascension

In the [main playtest](http://127.0.0.1:8000/play/), select **Ascension** beside **Beta**. Beta is the default. Ascension temporarily offers all 90 fighters. Each format saves its own custom deck on this device. The standalone lab and its simulation data stay outside the published directory.

1. Pick a bot, a friend lobby or pass-and-play. The host chooses the rules. In a preset, tap a fighter to read their ranks and choose **Make captain**. In Customize, tap a crown on a chosen fighter. The captain occupies the first of ten slots and starts in hand.
2. Both captains appear when the duel starts. Tap either portrait to read the kit and its counter. In battle, each portrait shows rank and three XP diamonds. The first point can be earned in hand. Summon the captain to keep earning XP.
3. Tap your captain’s portrait to queue or undo one promotion during planning. The cost shares your summon budget. The other side sees your choice at reveal. [Ranks II, III and IV](../captains.md#progression-to-test) require 1, 2 and 3 total XP and cost 2, 2 and 3 energy. New actions open next round.
4. Field up to six fighters per side. The hand still holds five. Recruitment ends after round 12 and the duel ends by round 20. Try promoting instead of summoning, saving for a Mythic, or bringing lower-cost support.

The [human playtest list](../captains.md#main-game-playtests) covers Mulan, repeatable support, counterplay and substitutions. For local saved-room tests see [Multiplayer](MULTIPLAYER.md#local-verification). A default build supports bots, pass-and-play and peer invites. A private preview link requires its owner’s login, so use pass-and-play when sharing a phone.

### Visual review

Open the [local gallery](http://127.0.0.1:8000/ascensions/). Swipe the scene or use the arrows. **II**, **III** and **IV** play the actual promotion beat for a single captain on Ashen Strand. Each IV adds a fighter-specific detail to the promotion. Pause and drag the slider to check the crown, pose, effect and persistent aura. Reduced motion starts on a still frame.

**Ability** shows the base move. For a promoted example, select the rank and use the **Watch** button below the description. Try [Death Sentence at IV](http://127.0.0.1:8000/ascensions/?fighter=reaper&rank=4&clip=ability), [Three-Card Monte](http://127.0.0.1:8000/ascensions/?fighter=wukong&rank=1) and [Siren Song](http://127.0.0.1:8000/ascensions/?fighter=mermaid&rank=1). The examples illustrate one situation at a time. Some upgrades trigger on other orders or in a later round. In the game, rank cards show the base example and the action panel uses the current fighter’s rank. Tap the example there to see the rank card.

Keep `dist/ascensions/` beside `dist/play/` for local review. Only `dist/play/` goes into the game site. The gallery uses [the replay renderer](ascension-art.js) and [fighter flourishes](ascension-flourishes.js). [Ability examples](ability-examples.mjs) supply scripted actions to [the small stage](ability-ascension.js). [Combat art](combat-art.js) reads the replay from the viewer’s seat. Check grouped heals, shields and reactions in a crowded match as well as in isolation. Several simultaneous casts can share one HP update.

## Play with friends

Open **Pantheon Beta** on the OUTSCALE picker. Both solo and friend play offer twelve ten-fighter decks and a custom slot. Search by name, filter by rarity or basic range, or inspect **In deck**. Mark a captain to guarantee that fighter in your opening hand. The custom deck saves in this browser. Pass and play edits last for the session only.

- **Two players → Create lobby** — Share the link or eight-character room code, then choose a deck while you wait. In saved rooms, the host accepts or declines the guest. Select **Set name** to choose a display name for the duel. The host picks the map. Both players can inspect fighters and change decks in the lobby. Open [battle chat](MULTIPLAYER.md#battle-chat) to continue the conversation during play. Changing maps resets ready confirmations. The arena stays fixed during play. Select **Ready up** to confirm. When both players are ready the duel starts. [Saved duels](MULTIPLAYER.md) use Cloudflare rooms when the service is configured. In v3, use **Resume duel** in the same browser for 24 hours after the last action. Leave the optional timer off for relaxed play. Earlier v2 links need both tabs to remain loaded.
- **Pass & play** — Choose decks separately. Pass the device at each privacy screen. Both players plan toward the right and see their own playback. The second viewer keeps the device to begin the next round.
- **Play a bot** — Choose Easy, Normal, Hard or Expert, then pick a deck. Each duel and rematch draws one rival style at random from Aggressive, Defensive, Strategic and Balanced. Bot duels and same-device play do not contact the invite service.

### Legacy peer links

[Peer links](link.js) try [PeerJS 1.5.5](vendor/peerjs.LICENSE) via the public PeerServer and ICE services. WebRTC peers may learn each other's network address. If the direct channel is slow, blocked or interrupted, [MQTT.js 5.14.1](vendor/mqtt.LICENSE) opens an encrypted WebSocket fallback through the public EMQX broker. Hosts can connect to the broker while waiting for a guest. The broker can see network addresses, topics, packet sizes and timing. The two browsers use the random invite fragment as an AES-GCM key. Only hashed addresses and encrypted messages leave the browsers for signaling and relay. Messages use non-retained delivery, acknowledgments and retries. Keep the link private and play with trusted friends. Neither public service guarantees availability. A stalled game shows a retry button after 13 seconds. Active duels keep locked orders through long interruptions. If a player closes their tab permanently, the remaining player can leave manually. Only a v3 room can restore a discarded tab.

Both players commit a salted digest before revealing orders. The [seat adapter](duel-views.mjs) rebuilds legal orders in host coordinates, validates both plans and projects the replay for each player. Decks, hands and draw order stay local. Modified clients could misrepresent a draw or inspect revealed secrets, including a horse passenger before playback ends. This is for playtesting.

## Menu shortcuts

Tap or click once to select and preview a choice. Select it again to confirm whenever you're ready. There's no time limit. A default highlight, hovering or moving keyboard focus doesn't count as the first selection. Keyboard users can preview a choice and use the labeled action button to confirm.

| Choice | Tap or click the selected item again |
|---|---|
| Difficulty | Open the deck picker at that level. Back returns to difficulty with your selection intact. |
| Preset or saved deck | Start a bot duel, continue pass and play through the privacy screen, or select your deck in a friend lobby. **Ready up** stays separate. |
| Fighter in the deck editor | Add the fighter or remove them if they're already in the deck. With ten fighters, choose who to replace or cancel to keep the lineup. |

For example, tap **Hard**, then tap it again to choose a deck. Tap **Shield March**, inspect its fighters and scroll through the list. Tap **Shield March** again to start. Picking another deck changes the selection.

To edit **Shield March** instead, select it once and choose **Customize**. Tap **Wolf**, read its ability and tap **Wolf** again. Pick **Tin** to swap them. Replacing the captain gives the incoming fighter that role. Tap the hollow star on any fighter in your deck to make them captain. The filled star marks who starts in hand. **Save deck** applies the edits.

The selected deck name stays above the ten fighters while you scroll. In the editor, **Clear** empties the draft. **Undo clear** restores the lineup, captain, selected fighter, search, filter and scroll position until you add a fighter or leave the editor.

In a friend lobby, tap the deck name to browse decks. You can change your pick until you ready up. Choose **Unready** to make changes while waiting for your opponent.

## Passing a round

When you have no fighters to order and have selected no summons, **Pass round** ends your turn. Your opponent still acts. Unspent energy always carries over. You gain 3 at the start of each new round through round 12, up to 9. Passing with 3 in round one leaves you with 6 in round two. Spending 2 on Mulan instead leaves you with 1, so you start round two with 4.

If you already have fighters to command, **Skip summon** goes straight to their orders. Open **Guide** for a quick introduction, then expand **Energy, cards and passing** or another topic for details.

## Orders and replay

- A dim **Attack** means there is no legal shot. Ranged fighters can still aim at empty blue tiles when the rules allow it. For a direct attack, the arrow points from your fighter to the opponent. The target line shows the opponent’s HP, attack and range.
- At **Orders ready**, tap a fighter on the field or their row in the list to revise that order. This stops the solo reveal countdown. In multiplayer, **Lock in** stays a separate step.
- Watch the field during resolution. The stage marker skips empty phases. **Highlights** keeps up to two recent moments in view, including signatures, blocks, defeats, revivals and fighters nearing the far edge.
- Tap the field to pause and read every action in the current group. Scroll the rows if needed. **Back** and **Next** step between actions. Tap the field again or choose **Play** to resume.
- The recap stays until you continue. It shows up to three rows, grouping losses by team when needed. Check **Log** for individual results and next-round effects.
- Open **Replay log** during playback or **Log** after the round. Tap a heading or an event beneath it to play from that moment. Simultaneous events replay together. Expand **Empty stages** to inspect a stage with no actions. The battle header keeps the round number visible on the results screen.

## New premade decks

The first six choices stay in place. Scroll past Riveted Line to find these decks in bot, link and pass-and-play duels.

| Deck | Captain | Game plan |
|---|---|---|
| Forward Volley | Robin Hood | Deploy Robin in the center. Advance two shooters in separate lanes, combine their attacks and run through the opening. |
| Shield March | The Tortoise | Recruit several durable fighters before advancing together. Save shields for the runner. |
| Last Rites | Hades | Make trades where a fallen shooter will have a clear shot. Keep the graves empty for Hades. |
| Floodgate | Poseidon | Push runners away from the edge. Ice a route they could use next round. |
| Trojan Gambit | Odysseus | Bring the Horse forward with an open slot and enough energy for the hidden recruit. |
| Winged Rush | Hermes | Keep a runner beside Hermes. Fly them sideways together when a flank opens. |

Forward Volley and Shield March use the ranged and melee lists from the [counterplay trials](../playtests/counterplay.md#what-if-robin-plays-the-actual-raider). The other four are new combinations. There is no head-to-head ranking of all twelve.

## Music and sound effects

On phones, tap the gear in the arena bar to control music and sound effects independently. Desktop and the friend lobby have separate note and speaker buttons. Lobby music starts on arrival when the browser permits autoplay. If the note shows a play triangle, tap the note or the arena to start listening without choosing a game. Each setting initially respects a prior OUTSCALE mute, then saves separately in this browser. Hidden pages pause the music and discard any unfinished effects.

The three original jazz loops were made with OpenAI Sound. After Hours plays in the lobby and deck builder. Midnight Crossing carries through planning and replay. Its 1:50 loop keeps the opening theme, moves into a piano break and a horn and mallet exchange, then returns to bass and hand percussion. Double Play starts only on the viewer’s victory screen. Defeats and draws fade to silence.

The interface preloads lobby music at low priority, then the first 20 seconds of Midnight Crossing during deck selection. The opening plays while the full loop downloads. Web Audio switches to the same playback position in the full track, then prepares victory music. If the download fails, the opening can loop on its own. Rematches reuse the full track.

Keep the opening and full track aligned. Encode both from the same master at 48 kHz with the same MP3 settings, trimming the opening to 20 seconds before encoding.

Entering battle cancels an unfinished lobby download. Muting music cancels pending preloads and prevents new ones. A failed preload gets another chance when the track is needed.

[Audio playback](audio.js) uses the shared OUTSCALE card tap for a confirmed move. Seven other Sound clips cover locking orders, summoning, ranged hits, melee clashes, damaging signatures, knockouts and crossings. A simultaneous volley plays one hit. Effects follow the replay clock and stop on pause or skip.

After building, run `python3 outscale/pantheon/board/tests/audio.py` with Playwright and Chromium. Check the two controls in the two-player lobby as well as the main arena.

## Kraken reactions

During a battle, select the gold Kraken. On desktop the menu opens vertically from the upper left. Pick laughing, crying, angry or surprised. Tap again to restart the two-second animation and sound immediately. The picker stays open until you tap the Kraken again. On narrow screens the reactions replace the arena name and, below 350 pixels, the chat bubble. The board and hand stay in place. The speaker controls all four OpenAI Sound effects. Your Kraken slides in from the left in a white pixel-art speech bubble. On desktop it moves clear of the open menu. Your opponent’s bubble appears on the right of the arena. Both can play at once. On short screens the bubbles shrink to keep the top row’s health bars visible. Reduced motion shows a single expressive pose.

The [pixel drawings](../motion/kraken-reactions.mjs) use a 48 × 48 grid and [shared frame timing](assets/reactions.json). With the motion dependencies installed, run `node ../motion/kraken-reactions.mjs` from this directory to regenerate both the [layered Aseprite file](../motion/kraken-reactions.aseprite) and [game sheet](assets/reactions.png). Build the board again to publish the sheet locally.

## Reading the board

After locking orders in an online duel, select any visible fighter or either player’s name to inspect stats, abilities and ranges. Back returns to the waiting screen. Orders stay locked and combat starts automatically when both players are ready.

At the start of a duel, seven checkered flags and “Reach the flags to win” pulse together until you summon a fighter or [pass the round](#passing-a-round). Move a fighter there and survive the round. If both teams cross, the side with more crossings that round wins. A ribbon above the board shows the result, and a crown marks each winning crossing. Equal crossings keep the duel going unless the game ends in a draw. Reduced motion keeps the flags and result still.

On wide screens the arena extends under your hand, orders and replay controls. The playable tiles stay on the left. The same gold arrow marks your current action on desktop and mobile. Hover over a card to see its stats. Drag it onto the left edge of the arena, or select the card and choose the same home square twice. Smaller and portrait windows keep the controls below the board. You can resize the window while previewing a summon or an order.

The battle header lights one helmet per occupied battlefield slot. Three lit helmets and **3/5** mean you have room for two more fighters. Gold diamonds show how much energy each side has available, up to nine. If your opponent uses the Trojan Horse, their energy stays hidden until the next round.

A wounded fighter still occupies one slot. The bars on individual fighters show health. **Lost** counts each side’s defeats through the last completed round. A crossing or a rescue by Ra adds nothing. Anubis can return a fallen fighter, but the earlier loss still counts.

Tap a hand card to see its ability, stats and cost, even if you lack the energy to summon it. Choose a lit home tile to preview its range and tap again to reserve the summon. **‹ Hand** cancels the preview. Dragging a card straight to a tile still works.

Tap a rival on the board or use the **i** by the team name. While inspecting, tap another fighter to switch or use **Next**. The red heart shows current and maximum health, the sword shows basic attack damage and the blue crosshair shows basic range. Blue tiles show basic attack range for either side. Gold marks show skill range. A basic attack aimed at a rival shows their ability before you confirm.

For [mapped abilities](ranges.js), the skill range appears under the ability name. Tap the fighter again to switch the board highlight between the two ranges. The underline follows the highlighted range. Tap an empty tile to leave inspection. During placement, gold marks show skill reach over the blue attack preview. Florence’s plus signs mark her healing area. A signature can reach diagonally even when it has the same printed radius as the straight basic attack. When aiming a skill, gold tiles show reach even without a target. Arrows indicate eligible choices. Tap the caster to return to orders unless the caster is a target.

The tiny board beside an ability name shows [an example](ability-examples.mjs) of that ability. For mapped abilities, the animation starts with the full pattern on an open board. It uses sample fighters and health. It never predicts an opponent’s order. Breaking Wave alternates between pulling and pushing. Rival examples play from right to left. The [reader](ability-demo.js) reuses the caster’s animation sheet and draws at most 12 frames per second while visible. Reduced motion shows a still, and the standalone trial uses the original sprites.

Cyan corners frame the fighter receiving orders. Its outline and name match the tile. The larger fighter by the controls shows the same idle or wounded pose. The frame stays visible while aiming, including when a move straight up is legal.

Blue tiles show the latest summon’s range and return when you select **Attack**, even without a target. Orange reticles mark legal attack targets. A cross marks a blocked shot. Sight uses the starting board, so new arrivals only block shots next round.

Tap the ability name beside the circled **i** to read its full description in the controls. Tap a marked target to preview the effect and tap again to confirm. **‹ Orders** or Escape returns to the previous action and target. You can also read a passive or spent ability this way.

Tap a target to preview your order. Tap again to confirm. A small green check appears at the fighter’s feet beside the action icon, and the frame moves to the next fighter. Tap a checked ally to revise that order. Each enemy shows one sword per confirmed attacker. For example, three swords mean three of your fighters are aiming at that enemy. Changing one order updates the count. Checks and swords clear for playback. Reduced motion keeps the checks and skips the brief emphasis on confirmation.

The hand shows bronze for Common, blue for Rare, gold for Legendary and a multicolor foil for Mythic. Count the one to four diamonds above the name or check the tier in the deck builder. [Collection assignments](../roster.md#proposed-collection) are provisional and have no effect on play. Reduced motion keeps the frame and skips the glint and the movement of the corners.

## Summons and signatures

The [effects builder](effect-build.mjs) packages drawing functions and timings from the [effects studies](../../studies/pantheon-effects/README.md). Keep the original studies available at build time. Preview pages, recorded battles and alternate landscapes stay out of the game. Ascend supplies six extended Mythic arrivals, twelve revised Legendary arrivals and six revised signatures. The seven deferred Rare entrances keep their animation timing independently of the card border.

[Replay highlights](highlights.js) use only the viewer’s projected film. Keep the full rows for pause and the log. Show blocks at contact and edge warnings after movement. Preserve normal animation speed and add a short hold for defeats, rescues and crossings. Rebuild the same highlights on replay, seek and resize. Use [the finish check](tests/finish.py) for ten simultaneous moves, crowded recaps and log navigation.

[Hit feedback](impacts.js) follows the film clock. Each impact uses the HP loss visible to the viewer. The target recoils, the number appears and lost segments flash pale for 60 ms before draining by 250 ms. Hits on the same target within one frame share a number. A full block shows Guard. Chain Lightning updates each target as the bolt arrives. Reduced motion shows a still result. The short recap covers defeats, rescues and triggered passives.

[Board art](art.js) supplies the current camera, cached terrain, mirrored drawing and fighter cels. [Signature playback](signatures.js) joins cues to the viewer's projected events by fighter instance. Use the existing film clock for animation. The resolver still owns damage, shield transfers, contested landings, scoring and survival. A Hercules collision recoils and returns to its original cell. The hand strikes at 1,320 ms on the Palm resolution beat. Skip, interruption and reduced motion must always settle on the same public board.

## Where to make changes

- [Roster](roster.cjs) compiles the documented cards. [Engine](engine.js) owns planning, validation and observations. [Additional orders](abilities.js) and [resolution](exchange.js) serve all four levels and playback. [Core](core.cjs) assembles the same engine and planner sources for Node, the worker and the browser fallback. A fast search skips intermediate replay snapshots.
- [Bot evaluation](bot.js), [search](planners.js) and [levels](tiers.js) handle four play styles and four difficulties. [Difficulty controls](difficulty.js) send one request per round to the [worker](worker.js), discard stale responses and handle fallback. Hard is the initial selection. The [build](build.mjs) supplies the chosen Expert budget of 672.
- The [playtest menu](menu.js) selects decks and opponents. [Motion](motion.js) samples the animation study’s manifest and player at the existing replay time, with static fallbacks, reduced motion and separate entrance effects.
- The [desktop layout](desktop.css) and [panoramic scenery](desktop.js) ship in the public build. Keep the mobile command markup, selection arrow and ability info marker on both layouts. At 900 × 540 or larger with an aspect ratio of at least 6∶5, the battlefield and controls scale independently. Use the field’s 420-unit coordinates for all board effects, including the card that travels across both columns.
- [Lobby](lobby.js), [orders](planning.js), [spacing](spacing.js) and [playback](reveal.js) use the same board on all devices. The [summoning controls](summoning.js), [entrances](arrivals.js) and [battle effects](effects.js) share the board canvases. [Storm](storm.js) retains the original lightning reference.
- [Card frames](frames.js) and [collection styles](collection.css) use [rarities.json](rarities.json). Update that list for any tier changes. [Board markers](pixels.js) draw the active tile separately from the pending target.
- [Terrain](valley.js) and [ambient animation](falls.js) separate static art from the cached moving scene. [Layers](layers.css) and [layout](app.js) limit unnecessary rendering. Keep the full-area lightning and replay layers.
- The builder reads [roster IDs and portrait paths](../../roster-v8.json), [sprites](../../art/sprites/) and [small portraits](../../art/sizes/240/). The included EB Garamond font ships with its [SIL Open Font License](assets/serif.license).

## Regression and simulation checks

From the repository root, build both targets and run all Pantheon tests, including multiplayer and archived practice. The board tests cover 2,401 sight lines, the baseline abilities, hidden hands and forecast agreement with full playback.

```sh
node outscale/pantheon/board/build.mjs
node outscale/pantheon/board/rooms/build.mjs
node --test outscale/pantheon*.test.mjs
```

For additional checks, run the following from `outscale/pantheon/board/` after building. The browser scripts use Python 3, Playwright and Chromium. They start temporary loopback servers. Set `CHROMIUM` to override the browser path. The [playtest flow](tests/play.py) substitutes a local channel for the PeerJS network layer. Use the [saved-room test](MULTIPLAYER.md#local-verification) for v3. For an opt-in [external relay test](tests/link.py), run `python3 tests/link.py` after building or `python3 tests/link.py https://playoutscale.com/pantheon/` after deploy. It isolates two Chromium profiles, blocks guest WebRTC, drops the socket, plays to a win, rematches, simulates two minutes away with a dead socket and checks that the same locked orders resolve on return. Separately test a real invite on two devices, including a rematch and leaving.

```sh
node tests/puzzles.cjs
node tests/tier-games.cjs 672 lookahead 2 288
python3 tests/home.py
python3 tests/quick_picks.py
python3 tests/play.py
python3 tests/follow.py
python3 tests/runner_warning.py
python3 tests/finish.py
python3 tests/ranges.py
python3 tests/arena_events.py
python3 tests/desktop.py
python3 tests/legendary.py
python3 tests/effects.py
python3 tests/rounds.py
python3 tests/raider.py
python3 tests/captains.py
python3 tests/ascension_menu.py
python3 tests/ascension.py
python3 tests/ascension_art.py
python3 tests/ascension_flourishes.py
python3 tests/ascension_examples.py
python3 tests/ascension_combat.py
python3 tests/ascension_gallery.py
python3 tests/ascension_duels.py
python3 tests/test_ui.py
node tests/performance.cjs
python3 tests/collection.py
python3 tests/playback.py
python3 tests/impacts.py
python3 tests/ambient.py
```

The paired runner accepts two planners, number of deals and starting deal. Use `easy`, `tactics`, `lookahead` or a simulation count of `84`, `168`, `336` or `672`. Each deal swaps the planners while keeping seat-specific decks, draws, personalities and seeds fixed. The example runs four games. Generated results go into `dist/`. The historical study used 144 deals per pairing starting at 288. Keep future balance reports distinct from these baseline comparisons.
