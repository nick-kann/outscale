# OUTSCALE · Pantheon

**Pantheon is OUTSCALE’s 1v1 card battle.** Choose **Pantheon Beta** on the homepage or [open practice](https://playoutscale.com/?pantheon=1) to play against the General.

## Board redesign

Start with the [proposed board rules](board-design.md) and [board and deck results](playtests/board-and-decks.md). Get more fighters than your opponent to the far row in the same exchange. Each player brings exactly ten different fighters and can field up to five at once. Phone and desktop share one 7×7 board. Use the [melee counterplay revisions](playtests/melee-vs-range.md) and [latest signature rules](board-design.md#signature-timing) for Medusa, the Genie, Thor, Odysseus, Tesla and Invisible Man. Buddha now uses [Heavenly Palm A](board-design.md#heavenly-palm). See the [bot comparisons](playtests/heavenly-palm.md) before testing the warning with players. All seven revisions still need human playtests. See the [earlier 90-fighter balance study](playtests/full-roster.md), [stats and results by fighter](playtests/fighter-results.md), [first 17 signatures](board-abilities.md) and [other 73 signatures](collection-ideas.md). The live beta below still uses `pantheon-1`.

For character motion studies, start with the [fighter animation guide and Leonidas example](../art/fighter-animation.md).

## Agent handoff

**Live beta playtesting.** Use the player's phone feedback to reproduce layout, touch or combat issues first. Record the device, browser, orientation, round, both presets and what the player expected. Ask for a screenshot of **Battle log** before they rematch if a knockout looks wrong. The app keeps the duel and log in memory. Reloading ends the match and rematching deals fresh hands. Only the shared sound preference persists.

Run `npm run dev` from the repository root and open [the same flag locally](http://127.0.0.1:4173/?pantheon=1). Pick a preset for each side and start an untimed duel. **How to play** includes an optional one-turn rescue. There is one normal bot, no account, deck editor, room service or remote save.

### Beta routing and deployment

- [The picker](../../index.html) checks existing challenge and original game routes first, then redirects `/?pantheon=1` to `/outscale/pantheon/?pantheon=1`. [The practice entry](index.html) checks the flag again before importing the game. Missing or incorrect flags return to the picker. The flag is per URL and anyone with it can play. Keep practice out of the sitemap.
- Changes pushed to `main` trigger the [Cloudflare Pages workflow](../../.github/workflows/pages.yml). Add any new browser assets to its explicit Pantheon copy list. Keep design notes, playtest records, tests and `trial.mjs` out of the deployed files. The practice page uses OUTSCALE’s shared art, brand and sounds.
- Run `node --test outscale/routes.test.mjs outscale/pantheon.test.mjs` for a quick check, then `npm run check` and `npm test`. Test a mobile duel through rematch, including draws, slide, inspection, orders, skip and rotation. Check the normal homepage, an unflagged direct URL and the flagged URL after a deployment. To withdraw the beta, remove the homepage button, picker redirect and Pantheon copy step together.

### Board and combat

On phones, tap a deck name to switch presets and tap its lineup to inspect all eight cards. The opener deals your captain and two random cards. In rounds 2–5, the two cards you kept stay in order and the draw flips in on the right. **New** identifies it even with reduced motion. Draws stop after round five. In portrait, the hand, skill choices and results take turns below the board. In phone landscape, these controls sit beside it. Open **Battle log** for individual hits.

On wide screens you play from the left. The three lanes run from top to bottom. On phones you play from below and those lanes run left to right. The internal L, C and R coordinates stay fixed.

**Basic attacks** target the nearest occupied enemy lane, front fighter first. A center attacker faces a tie when both outer lanes have enemies and the middle is empty. On phones, odd rounds favor the left and even rounds favor the right. On wide screens, the same rule favors the top on odd rounds and the bottom on even rounds.

During orders or results, tap either team's fighter to trace one basic attack and see why it picked that target. Tap again or tap empty ground to clear. **Card** opens details and skill choices during orders. **Battle log** shows the resolved hits after combat. Hover and keyboard focus also trace attacks. **Skip** ends the current animation. Reduced motion goes straight to the revealed board or result.

The [Colosseum](arena.js) draws a low-resolution stone arena with moving fire. [Playback](playback.js) animates the existing side-view sprites using movement, flips, projectiles and hit reactions. Both plans are locked and resolved before combat playback. Grouping the attacks into volleys gives neither seat priority. Keep rarer frame treatments for future cosmetics.

**Rules frozen.** [`pantheon-1`](pantheon-1.md) covers all 17 fighters. The [engine tests](../pantheon.test.mjs) replay the [six refereed duels](playtests/presets-v1.md) round by round. Run `node --test outscale/pantheon.test.mjs` for this suite. Keep the original logs and version any future rules changes separately.

## Resume here

Follow [AGENTS.md](../../AGENTS.md) and the [roadmap backlog](../roadmap.md#devlog-and-backlog). Chromium checks for the homepage beta covered ten viewport sizes, including 320×568 and phone landscape. They also covered a full duel, rematch, attack traces, rotation and reduced motion.

**Next [playtest](v1-checklist.md#3-first-playable-build-against-a-bot)** — Give a newcomer the [homepage](https://playoutscale.com/) on a physical phone. Record where they hesitate before offering help.

1. Can they find Pantheon, choose a deck and finish a round without scrolling?
2. At the start of round two, ask what changed in their hand. Can they distinguish the random draw from the two cards they kept?
3. Before they lock skills, ask who a fighter will hit and why. After combat, ask them to explain a knockout and whether they think one team attacked first. Check whether the fighters appear to face one another.
4. Watch whether they choose to rematch and try a different plan.

In the [first automated study](playtests/general-v1.md), Giant killers won 64 of 80 games with the General playing both seats. Check David, energy use and opening choices on matched deals before changing stats.

### Two-player paper session

The [referee sheet](playtests/table-session.md) gives the boards, private slips and recording prompts without revealing the answers.

1. Try G’s round-four defense with the original Wukong, then repeat with the [frozen cards](pantheon-1.md#cards). Keep each hand and both pending decisions private.
2. Play revised A from the R3 orders and F from the R4 orders. Ask players to explain the knockout before the debrief. Swap seats for a free rematch. Save observed decisions and voluntary rematches separately from calculated lines.
3. Run [Odin’s warning](playtests/table-session.md#odins-warning) before showing the [four misses and alternative placements](playtests/odin-v1.md). Record the option the defender gave up. For more agent comparisons, trade decks on matched deals and keep the same rules.

## Decisions to carry forward

These decisions describe the frozen beta. Use the [board redesign](board-design.md) for the next gameplay experiment.

- **Eight distinct cards, five deployments.** Any rarity mix. No deck budget or deployment currency. The captain starts in hand with two random cards. Keep two and draw one before rounds 2–5. Captain choice gives no stat bonus.
- **Both players act secretly.** Reveal formations, preview basic targets, then lock up to two skills from different fighters. Wounds persist. Energy carries up to 6. See [placement and orders](pantheon-1.md#round), [damage](pantheon-1.md#damage) and [victory](pantheon-1.md#end-of-round).
- **Wukong’s chosen signature is [Monkey Army](mythics-v2.md#monkey-army).** For 3 energy he keeps his basic and hits the rearmost enemy in each other column for 2. Stone Copy belongs to earlier trials. Ra owns the revival. A cast needs at least one occupied enemy column outside his own.
- **Evidence is limited.** The [first six-Mythic series](playtests/mythics-v1.md#opposed-trials) had four stack wins in ten selected games. All four could be reproduced with at most one paid skill against fixed replies. All four fielded Wukong, Ra and Zeus together. In the [revised calculations](playtests/mythics-v2.md), A’s original opening lost, F won with two orders and the Reaper beat the trio’s draw by replacing Zeus in X. These are single-reviewer replays. The frozen baseline keeps the Full stats for human testing.
- **Later scope.** A deck editor and private friend rooms are still planned. Follow the [architecture notes](design-review.md#technology) and use the current eight-card rules wherever the early review mentions budgets or visible teams of five. Keep existing daily games independent. The [90-fighter collection](roster.md#proposed-collection), remaining rarity picks, packs, accounts, monetization and ranked play can wait.

## Directory

| To find | Open |
|---|---|
| Mode overview and release scope | [Concept](concept.md) · [V1 checklist](v1-checklist.md) |
| Practice | [Entry](index.html) · [UI](practice.js) · [Styles](practice.css) |
| Rules and simulation | [Cards and presets](cards.js) · [Referee](duel.js) · [General](general.js) · [Worker](worker.js) · [Benchmark](trial.mjs) |
| Current rules | [Duel rules and all 17 cards](pantheon-1.md) · [Odin review](playtests/odin-v1.md) |
| Earlier rules | [Original twelve](rules-v1.md) · [Second Mythic draft](mythics-v2.md) |
| Character and collection design | [Ability guide](abilities.md) · [Roster](roster.md) |
| Design rationale and architecture | [Design review](design-review.md#version-1) |
| Current tests | [Preset duels](playtests/presets-v1.md) · [Revised Mythics](playtests/mythics-v2.md) · [Two-player session](playtests/table-session.md) |
| Earlier experiments and match records | [Deck studies](playtests/deck-playtests.md) · [Paper duels](playtests/paper-duels.md) · [First Mythic trials](playtests/mythics-v1.md) |
