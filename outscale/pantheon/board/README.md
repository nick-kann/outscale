# Pantheon board prototype

The shared board source, optimized bots, two arenas and review demos are here on `main`. The [handoff](../PANTHEON-HANDOFF.md) tracks gameplay decisions and [tournament results](../playtests/board-90.md). See the [Raider trials](../playtests/raider.md) and [Heavenly Palm and advancing ranged armies](../playtests/counterplay.md) for bot decisions, matchups, seeds and replay commands. The [live beta](../README.md#agent-handoff) runs separate code. This directory stays out of the Pages build.

**Current scope.** All 90 fighters are available in Edit deck. Choose Edit rival deck before changing cards to give any bot a custom lineup for this session. Reset in that view restores its preset. Choose secondary options such as a passenger or wish before confirming the tile. [Implementation notes](RULES.md) describe the current rulings, effect events and seat-specific playback. The [90-fighter animation library](../motion/README.md) is available separately. The playable build still uses the original sprites.

## Build and play

From the repository root, use Node 22 or later. Building requires no packages, external downloads or earlier build artifacts.

```sh
node outscale/pantheon/board/build.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory outscale/pantheon/board/dist
```

Open a page while the local server is running. The three generated pages are self-contained. Edit the source, then rerun the build. Git ignores `dist/`.

| Try | What to check |
|---|---|
| [Play on Ashen Strand](http://127.0.0.1:8000/practice.html) or [Laurel Falls on Expert](http://127.0.0.1:8000/practice.html?valley&level=expert) | Edit ten cards, choose a captain, pick difficulty and personality independently, then play a full duel. Inspect any fighter, reserve a summon, confirm an order by tapping again, replay the exchange or open the log. |
| [Sight tutorial](http://127.0.0.1:8000/practice.html?guide) | A shot from B2 to D4 passes through C3. Touching the corners of C2 and B3 leaves it clear. |
| [Compare bots](http://127.0.0.1:8000/expert-lab.html) or [Mulan's two paths](http://127.0.0.1:8000/expert-lab.html?mulan) | Compare Hard with four Expert budgets. The device test runs locally in a worker. The initial scores and timings are [historical 17-fighter measurements](lab/measurements.json). |
| [Watch a round](http://127.0.0.1:8000/round.html?watch), [play the entrances](http://127.0.0.1:8000/round.html?showcase), [summon Zeus](http://127.0.0.1:8000/round.html?showcase=zeus&valley) or [inspect ten fighters](http://127.0.0.1:8000/round.html?cluster) | The [fixed round study](study/round.html) preserves the earlier interaction and effects for visual comparison. Keep gameplay edits in the duel. |

## Where to make changes

- [Roster](roster.cjs) compiles the documented cards. [Engine](engine.js) owns planning, validation and observations. [Additional orders](abilities.js) and [resolution](exchange.js) serve all four levels and playback. [Core](core.cjs) assembles the same engine and planner sources for Node, the worker and the browser fallback. A fast search skips intermediate replay snapshots.
- [Bot evaluation](bot.js), [search](planners.js) and [levels](tiers.js) handle the three play styles and four difficulties. [Difficulty controls](difficulty.js) send one request per round to the [worker](worker.js), discard stale responses and handle fallback. Hard is the initial selection. The [build](build.mjs) supplies the chosen Expert budget of 672.
- [Lobby](lobby.js), [orders](planning.js), [spacing](spacing.js) and [playback](reveal.js) use the same board on all devices. The [summoning controls](summoning.js), [entrances](arrivals.js), [storm](storm.js) and [battle effects](effects.js) contain the existing visual references.
- [Terrain](valley.js) and [ambient animation](falls.js) separate static art from the cached moving scene. [Layers](layers.css) and [layout](app.js) limit unnecessary rendering. Keep the full-area lightning and replay layers.
- The builder reads [roster IDs and portrait paths](../../roster-v8.json), [sprites](../../art/sprites/) and [small portraits](../../art/sizes/240/). The included EB Garamond font ships with its [SIL Open Font License](assets/serif.license).

## Regression and simulation checks

From the repository root, run the focused board, Palm and live beta tests. The board tests cover 2,401 sight lines, the baseline abilities, hidden hands and forecast agreement with full playback.

```sh
node --test outscale/pantheon-collection.test.mjs outscale/pantheon-board.test.mjs outscale/pantheon-palm.test.mjs outscale/pantheon.test.mjs
```

For additional checks, run the following from `outscale/pantheon/board/` after building. The browser scripts use Python 3, Playwright and Chromium. They start temporary loopback servers. Set `CHROMIUM` to override the browser path.

```sh
node tests/puzzles.cjs
node tests/tier-games.cjs 672 lookahead 2 288
python3 tests/rounds.py
python3 tests/raider.py
python3 tests/test_ui.py
node tests/performance.cjs
python3 tests/collection.py
python3 tests/playback.py
python3 tests/ambient.py
```

The paired runner accepts two planners, number of deals and starting deal. Use `easy`, `tactics`, `lookahead` or a simulation count of `84`, `168`, `336` or `672`. Each deal swaps the planners while keeping seat-specific decks, draws, personalities and seeds fixed. The example runs four games. Generated results go into `dist/`. The historical study used 144 deals per pairing starting at 288. Keep future balance reports distinct from these baseline comparisons.
