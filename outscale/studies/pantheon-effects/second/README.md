# Pantheon · Summons and signatures 02

**[Current effects](../README.md)** — Use the [extended Wukong arrival](../ascend/README.md) with Monkey Army from this page. Thor’s Returning Hammer appears as Mjölnir on the board.

This isolated study contains Medusa, Thor, Nikola Tesla and Sun Wukong. It has no account, beta, engine, stat, balance or deployment changes. The two armies are scripted examples. They start with five slots on each side, including the arriving figure. Art and phase choices are available immediately. No duel, bot or private hand is required.

## Review

Serve this directory with `python3 -m http.server 3000 --bind 127.0.0.1` and visit http://127.0.0.1:3000/. From the parent study the route is /second/. For a single file, run `python3 offline.py Pantheon-Four.html` and open the resulting file in a current browser with import maps.

Tap any portrait to start that summon. Pick a square on the left edge or choose A1–A7, and try Undo. The named button beside Summon plays the signature from a fixed battle position. Use the controls below the description for alternative outcomes. Thor and Tesla wait in planning until you pick an outcome. Their signature buttons restart the original casts. Medusa stays stonebound in the mutual example until Thaw.

The top menu swaps Ashen Strand and Laurel Falls while preserving time. Use the slider button for reduced motion or looping. Reduced motion opens directly on settled results. Playback has pause, replay, skip, drag seeking and ¼×, ½× and 1× speeds. R replays and Space toggles playback with focus outside a control. Switching scenes cancels the old clock. The regular preview opens partway through the cloud ride. Append `?review=monkey-army` to open on the new impact frame and tap Play to start at the beginning. For the same entry point offline run `python3 offline.py Pantheon-Monkey-Army.html --monkey-army`.

## Sources and design

Work started on docs/pantheon-board-redesign at 6f61d52. Checked the main handoff, motion, art, cards, rules and playable board at 1da0047. The main board now includes the source of the five reference entrances. The study uses the palette and terrain of the two actual maps, plus the existing fighter animator's sheets. The right column of leonidas-comparison.gif is the motion reference.

Use outscale/pantheon/board-design.md for latest signature timing, board-abilities.md for Monkey Army and collection-ideas.md for expansion cards. The board prototype's older Stone Gaze and historical trial signatures are superseded. Sample hearts come from the Stats column of playtests/fighter-results.md. The roster.md tier split is still open below Mythic. These staging choices follow the working list and board/arrivals.js durations. They have no balance effect.

| Fighter | Entrance | Signature study |
| --- | --- | --- |
| Medusa | Rare · 830 ms. Two snakes rise from cracked stone. The last coil crosses the front of her robes. | Petrification. Eye light meets the target, then a fractured marble front travels down the sprite. The stone holds until round end. |
| Nikola Tesla | Rare · 830 ms. Copper contacts ground an arc. Conducting bands light the raised coil and close through the coat. | Static Trap. Two low copper windings hold a charge across the marked tile. Only a successful enemy entry produces the upward discharge. |
| Thor | Legendary · 1,160 ms. Mjölnir lands first, fractures the stone, then leaps to the raised hand. Cold reflected light stays on the home bank. | Returning Hammer. The weapon leaves his hand, tumbles over its shadow, remains visible at rest, then tracks back to the new hand position. |
| Sun Wukong | Mythic · 1,660 ms. A cloud bank rolls through the sky. Warm light reaches the water and far stones as his cloud shadow tracks below. | Monkey Army. Two hairs curl into gold doubles while the King's eyes and circlet emerge above the horizon. Each staff extends with a banded tip and casts broken light on its lane. The blows land together. The doubles fade without occupying slots. |

## Engine handoff

The host owns targeting, legal moves, hidden orders, protection, damage, charges and scoring. The review never commits combat results. Replace events.js fixtures with resolved public events. A–G run left to right for seat zero, 1–7 top to bottom. Mirror the horizontal sockets, paths and coordinates together for seat one. This preview stages seat zero as the caster.

```js
import {createScene} from './scene.js'
import {fixture} from './events.js'
const render = await createScene(document.querySelector('#field'))
const state = {id:'thor',phase:'next',trial:'move',time:900,day:true,home:3,reduced:false}
render(state, fixture(state))
```

- Call the returned renderer with a local phase clock in milliseconds and a view. It repaints the whole scene with no timer of its own. The example view contains units, caster, hits, statues, optional cover, hammer or trap cells and optional move, blocked or dispel information. Unit references in event fields must match the same view's units. Resolve instance keys per seat before drawing, especially in a mirror match. Each unit's loss includes previous phases and only hits visible at this time. The renderer never mutates the referee.
- Adapt field.js projection and the ground passes to the host camera. Paint terrain, lighting, persistent ground objects, shadows and units by foot depth, airborne effects, health and damage in that order. The preview's square labels, targets and scenario notes are review controls. Keep the host's own UI, pose queue and animated terrain in a match.
- Keep active casts by cast ID and caster instance across planning. Seek from snapshots, discard stale callbacks on interrupt, and remove the associated visual when the referee cancels it. Stop on duel end. Replay the same public record and timing. A local time cue must never inflict damage. Use shorter timings if combat playback needs it, preserving simultaneous outcomes and the separation between phases.
- **Medusa** looks one or two cells straight ahead on reveal. C4 reaches Athena on E4, Hercules on D4 intercepts and cover on D4 closes sight. Cover is an illustration of an illegal target. The two-Medusa case freezes both at once. Stone cancels the whole order including a committed signature, prevents damage and blocks movement and projectiles. Freeze from reveal even though the stone texture takes 586–1,080 ms to spread. Thaw at round end.
- **Thor** throws one to three cells in a cardinal direction. C4 to F4 hits E4 and F4 for 2 each. Keep the hammer visible to both seats with no collision or slot. After movement next round, before scoring, include its starting cell and use the new caster position. The C3 example hits F4, E4 and D3, skipping corner-only D4 and E3. Staying on C4 hits F4 and E4 again. A defeat before recall removes the hammer without another hit.
- **Tesla** marks adjacent empty D4 visibly at reveal. Only during the following round, hit the first enemy that enters for 2 before scoring, then retire the mark. Allied entry and a blocked claim cannot fire it. Clear unused marks at round end. The review keeps the symbol until expiry on those branches.
- **Wukong** on D4 reaches the rearmost enemy in each neighboring lane within two files. F3 and F5 take 2, bypassing the nearer D3 fighter. The optional clear line to F4 adds 3 from his own staff. The three hits share one cue at 883 ms. An empty flank wastes that strike. Cover in the center stops the staff alone. Doubles have no unit IDs, arrival triggers, health or defeat events.

### Monkey Army art layers

The 1,810 ms clock and the simultaneous hits at 883 ms stay fixed. In monkey.js, paint monkeyGround directly after the terrain. The mirrored pixel drawing in brow has two cached states. It appears in windblown strips, reflects on the water and brightens just before the blow. Terrain light transfers to the affected lanes. After the units, paint monkeyArmy for the two hairs, doubles, telescoping staffs and impact fans. Keep the health and damage overlays on top. Paint only the lanes in the public hit list. An empty hit list or reduced motion bypasses both passes, and the idle frame, attack timing manifest and original summon art remain untouched.

## Animation handoff

The PNG sheets are unaltered 112 × 96 cells anchored at (56, 96). player.js and clips.js use the supplied frame sequences and durations. Scale around the feet with nearest-neighbor sampling. Use the same pose sampler in the host. These optional socket requests are for the fighter animator. No new fighter poses have been written to their sources.

| Cue | Current fallback | Optional handoff |
| --- | --- | --- |
| Medusa | Neutral on arrival. Attack anticipation to eye release around 410 ms. Scratch marble palette for petrified subjects. | Provide eye sockets and a clean gaze pose without a baked beam. Keep the mutually petrified pair aligned. |
| Thor | Attack through 658 ms. Locally mask the carried hammer on scratch cels during follow-through and empty-handed movement. Restore at 1,210 ms in the return phase. | Supply a weapon layer or bare-hand attack, walk and idle, plus release and catch sockets. The scratch cutouts are specific to this atlas revision. |
| Tesla | Existing coil attack. Energize the selected tile from 425 ms. Next-round activation needs no pose. | Provide the coil tip socket with a bolt-free casting frame. |
| Sun Wukong | Neutral on the cloud. The full attack starts at 480 ms. The gold copies share its timing. Frame 18 lines up the hands at 833 ms, giving the staffs 50 ms to extend. Clones-only uses anticipation. | Optional crouch on the cloud, pluck-and-blow cue before 360 ms and forward staff tip sockets. |

## Source and verification

- Edit entrances.js, monkey.js, scene.js, field.js and pixels.js for the hand-drawn profiles, masks, palettes, illumination and trajectories. preview.js holds playback, selection and explanatory text. The 420 × 468 canvas stays the same size at every viewport. The browser scales a single raster.
- Bundled PNGs, WebPs and board drawing routines come from OUTSCALE. See outscale/art/README.md in the source repository for provenance. To refresh only the copied subset, run `python3 prepare.py /path/to/main-checkout` from here with the source revision above. It writes assets, clips.js, player.js and landscape.js. The study works from the included files without that checkout.
- Run `node --test events.test.mjs`. For Playwright Python and /usr/bin/chromium run `python3 review.py http://127.0.0.1:3000/ Pantheon-Four.html` when serving this directory. Omit the last argument to skip the offline comparison. The script checks twelve viewport sizes, both maps, repeated playback, interruption, persistent marks, variants, undo, slowing and reduced motion. It times 702 ten-unit frames on the host.
- The 24 Hz playback timer sleeps when paused, off screen, in a hidden tab and while awaiting the next round. Terrain, lighting plates and remapped poses are cached. Effects use seeded fragments and the review clock. Host draw timings measure JavaScript dispatch only. Physical phone heat, battery drain and sustained frame pacing remain unmeasured.
