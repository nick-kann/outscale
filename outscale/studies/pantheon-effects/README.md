# Pantheon summons and signature effects

All 90 fighters have a reviewed summon and signature in this standalone study. The [shared board](../../pantheon/board/README.md#summons-and-signatures) now uses the reviewed drawing code and timing. The sample battles and review pages remain standalone. The separate beta is unchanged. See the [Pantheon handoff](../../pantheon/PANTHEON-HANDOFF.md#art-and-playback) for ownership and [board rules](../../pantheon/board/RULES.md) for playback events.

## Run the previews

From the repository root, use Python 3 and Node 22 or later. The builders create local HTML for the revised effects and the historical comparison. The other previews already have entry pages.

```sh
cd outscale/studies/pantheon-effects
python3 ascend/build.py
python3 review/build.py
node --test events.test.mjs */events.test.mjs ascend/check.mjs
python3 -m http.server 3000 --bind 127.0.0.1
```

Start with the [final 22](http://127.0.0.1:3000/fables/), [Hercules collision](http://127.0.0.1:3000/ascend/?phase=cast&fighter=hercules&trial=collision), [Grim Reaper](http://127.0.0.1:3000/ascend/mythic-v2/?fighter=reaper) or [Heavenly Palm](http://127.0.0.1:3000/). Choose a fighter and a home square to review an arrival. Select the ability name to try a recorded outcome. Replay, seek, slow motion, interruption, reduced motion and both arenas are available in the studies. Multi-round examples wait for the reviewer to advance.

## Which version to use

**Use the revisions first.** Earlier pages retain the original cues for comparison. A replacement arrival leaves that fighter’s original ability in place unless listed below.

| Current preview | Use it for |
| --- | --- |
| [Extended Mythics](http://127.0.0.1:3000/ascend/mythic-v2/) | All six arrivals. See [individual timing and artwork](ascend/README.md#visual-direction). The shorter cut at `/ascend/mythic/` is historical. |
| [Legendary summons](http://127.0.0.1:3000/ascend/) | Loki, Ares, Hermes, Athena, Apollo, Poseidon, Hades, Anubis, Archangel Michael, Hercules, Merlin and Santa Claus. Keep Thor, the Genie and Heimdall in their original groups. |
| [Legendary abilities](http://127.0.0.1:3000/ascend/?phase=cast) | Hercules · Earthshaker, Athena · Divine Phalanx, Hermes · Wings of Olympus, Heimdall · Bifröst, Ares · God of War and Hades · Army of the Underworld. Use the [v3 cues](ascend/README.md#engine-and-pose-handoff) and [viewer examples](../../pantheon/playtests/effect-fixtures.json). |

For all remaining effects, find the fighter below. Each group links to its editable sources, example outcomes and casting notes. The IDs match the [board roster](../../pantheon/board/roster.cjs). Thor’s preview calls Mjölnir “Returning Hammer”.

| Preview | Fighters | IDs |
| --- | ---: | --- |
| [First study](FIRST.md) · [play](http://127.0.0.1:3000/) | 2 | invisible, buddha |
| [Second](second/README.md) · [play](http://127.0.0.1:3000/second/) | 4 | medusa, thor, tesla, wukong |
| [Mythics](mythics/README.md) · [play](http://127.0.0.1:3000/mythics/) | 4 | zeus, odin, reaper, ra |
| [Legends](legends/README.md) · [play](http://127.0.0.1:3000/legends/) | 4 | poseidon, hades, anubis, athena |
| [Eight](eight/README.md) · [play](http://127.0.0.1:3000/eight/) | 8 | leonidas, mulan, robin, nightingale, cerberus, cyclops, midas, cheshire |
| [Twelve](twelve/README.md) · [play](http://127.0.0.1:3000/twelve/) | 12 | david, blackbeard, tin, ahab, werewolf, joan, minotaur, pegasus, hercules, apollo, ares, loki |
| [Crossroads](crossroads/README.md) · [play](http://127.0.0.1:3000/crossroads/) | 12 | aladdin, gingerbread, billy, zorro, horseman, musashi, suntzu, genghis, genie, hermes, michael, santa |
| [Journeys](journeys/README.md) · [play](http://127.0.0.1:3000/journeys/) | 22 | alice, hook, houdini, einstein, bunyan, shere, spartacus, helsing, mermaid, bigfoot, monster, tortoise, alexander, beowulf, napoleon, holmes, nemo, jekyll, frost, perseus, heimdall, merlin |
| [Fables](fables/README.md) · [play](http://127.0.0.1:3000/fables/) | 22 | earhart, hannibal, leonardo, lupin, mowgli, mummy, pigs, piper, puss, sandman, tinker, toothfairy, wolf, achilles, arthur, baba, dracula, gilgamesh, odysseus, peter, snowqueen, witch |

## Summon timing and rarity

Commons usually have one local gesture in 620 ms. Rares get a second beat in 830 ms. Legendaries get 1,160 ms for a reveal and a response from the nearby landscape. Mythics change the arena for 2,800–3,100 ms. Invisible Man’s original 1,350 ms entrance uses a separate pixel reveal. These are review durations. The host controls phase timing.

**Seven summons remain unchanged.** Alexander, Beowulf, Captain Nemo, Headless Horseman, Jack Frost, Miyamoto Musashi and Napoleon retain their Rare artwork and timing. The [provisional board list](../../pantheon/board/rarities.json) puts them in Common. Keep those decisions separate until the next art review. The [historical comparison](review/README.md) shows the earlier balance of spectacle across tiers.

## Integration checks

- Feed the renderer only the current viewer’s projected replay. Identify each actor by seat and instance. Let the referee decide legal orders, HP, displacement, cancellation and outcomes. Hercules’s collision bounce ends on the original square and adds no move.
- Check [Invisibility and Heavenly Palm](FIRST.md#engine-handoff) first. Hide the invisible step through round end, including shadows and UI. Hold the palm shadow through planning. A knockout cancels that cast even after revival. Keep the [Trojan Horse](fables/README.md) passenger private until the next planning reveal.
- Use the board’s terrain and camera, foot anchors and [fighter playback clock](../../pantheon/motion/README.md#use-the-assets). The first study and Buddha’s extended entrance use a 576 × 576 scene. Most other previews use 420 × 468. Map effects to cells and terrain before layering them over the shared board. Leave sprite cels intact.
- Test both seats, mirrors and simultaneous effects. Check replay, skip, interruption and reduced motion on both maps with ten fighters. Check sustained frame pacing, heat and battery on a physical phone before release. Browser layout checks alone cannot establish these results.

## Rebuilding examples

The first two studies use scripted events. The next six retain their recorded v2 examples, including superseded abilities. For a historical rebuild use the checkout named in each group’s notes, at `659b809` for Mythics through Twelve, `afbe470` for Crossroads or `7d8efcd` for Journeys. Leave those records in place when reviewing v3. [Ascend](ascend/README.md#rebuild-and-verify) uses the v3 replay fixtures. [Fables](fables/README.md) records viewer projections from the v3 resolver. The browser never needs a bot or match engine to play the examples.
