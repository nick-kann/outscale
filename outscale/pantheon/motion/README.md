# Pantheon animation lab

This [fighter personalities study](../../roadmap.md) covers 90 fighters in [six batches of 15](groups.mjs). Each fighter has idle, walk, attack, take hit, wounded idle, victory and defeat. The studio uses the original [64 × 72 sprites](../../art/sprites/) and the exact [approved Leonidas walk and salute](../../art/fighter-animation.md). The game and beta load none of these assets.

## Specialist review

Open [the comparison](http://localhost:3000/review.html) after starting the server below. It shows the original and revised Perseus side by side, with frame stepping, silhouette and tile-size views. Select a state and fighter to read the first-pass verdict. Other fighters compare their original sprite to the initial animation.

The [workflow and tool comparison](WORKFLOW.md) explains how to use the [repo skill](../../../.agents/skills/pantheon-animation/SKILL.md). Run `node inspect.mjs leonidas perseus` to inspect opposing contacts from exported leg layers. [Perseus](perseus.mjs) now has a dedicated seven-state timeline. The remaining 89 retain their previous animations.

## Review a fighter

Serve the [preview](preview/) as a static directory. From this directory run `python3 -m http.server 3000 --directory preview` and open [the lab](http://localhost:3000/). Playback needs no build tools.

- Tap the fighter's name to search the roster or limit it to one batch. The arrows next to the name keep the current action when you switch fighters. The URL remembers the fighter and action, for example [Leonidas's salute](http://localhost:3000/#leonidas/victory).
- In **Studio**, pause and step through a walk. Tap **Original** to inspect the source at the same scale and foot anchor. Tap again to return to the same key. Try integer zoom, mirroring, the plain backdrop, scrubbing or quarter speed. Left and right arrows step frames. Up and down switch fighters.
- In **Battlefield**, tap a position to select its fighter. Choosing another name replaces that fighter or swaps two positions if the new fighter is already on the board. **Shuffle** changes the other nine. **Animate all** applies the selected state to all ten. Walks play in place.
- At a 390 px viewport the [seven-column board](../board-design.md#arena-and-art-direction) gives each fighter a 50 px tile and about 44 × 50 px for the original sprite. The sample caps tiles at 52 px on wide screens. Weapons can extend outside their tile. The final board dimensions are still open.
- Turn off looping to see how an action ends. Reduced motion starts on the selected clip's still. Play opts into motion.

Compare Robin lowering his bow, Leonidas bracing and Mulan keeping her blade ready. Check limb width at both foot contacts and the jaw against the collar throughout victory. [Review notes](REVIEW.md) record the changes and remaining device checks.

## Use the assets

Use [motion.json](preview/art/motion.json), the PNG named for each visible fighter in [art](preview/art/) and the optional [player module](preview/player.js). This example assumes the preview page's paths and a canvas context. The caller owns clearing, position and time.

```js
import {sample, draw} from './player.js'

const atlas = await (await fetch('art/motion.json')).json()
const sheet = new Image()
sheet.src = 'art/robin.png'
await sheet.decode()
const clip = atlas.fighters.robin.attack

function paintAttack(ctx, elapsedMs, footX, footY, facingLeft) {
  const {frame, remaining} = sample(clip, elapsedMs)
  draw(ctx, sheet, atlas, frame, footX, footY, facingLeft)
  return remaining
}
```

- The keys are `idle`, `walk`, `attack`, `damage`, `wounded`, `victory` and `defeat`. Each sequence contains `[frame, durationMs]` pairs. Idle, walk and wounded loop by default. A finished action holds its last frame and returns infinite remaining time. Use `clip.sequence[clip.still][0]` for the representative frame.
- Each PNG has eight columns of 112 × 96 cells. Frame zero reproduces the source at (24, 24). Snap to the pixel grid with smoothing disabled and draw relative to the bottom center (56, 96). A frame number addresses its own fighter's sheet. Rebuilds can renumber frames.
- The 90 PNGs total 1.55 MB. The lab keeps references to the visible fighters' decoded sheets and uses one shared WebP for thumbnails. Ten sheets require at most 19.7 MiB of raw RGBA pixels, excluding browser caches and canvases. Playback sleeps between frame changes, skips unchanged canvases and stops scheduling while paused, hidden or choosing a fighter.
- Tile movement, targets, hit confirmation and timing relative to other combatants belong to board integration. The prototype contains no battle rules.

## Edit and rebuild

Start with the [animation guide](../../art/fighter-animation.md). Each [editable Aseprite file](source/) has seven tagged clips, timed layers, linked repeats and a hidden reference. Save manual edits separately before rebuilding. The builder regenerates the selected Aseprite files and runtime sheets from code. It reads the approved Leonidas file directly from the art directory.

Use Node, npm and ImageMagick 7 from this directory. The package and lockfile here are for offline authoring only.

```sh
npm ci
npm run build
npm test
node review.mjs /tmp/pantheon-sheets 1 2 3 4 5 6
```

For a targeted rebuild use `node build.mjs wolf loki` or `node build.mjs 5`. Run `node review.mjs /tmp/pantheon-sheets wolf loki` for individual sheets with every key at 2×. Batch sheets follow [roster order](groups.mjs) and include overviews plus one sheet per state. Run `node scenery.mjs` only when changing the static terrace or paving.

1. Trace the prop, grip, legs, cloth and other moving parts on the original grid in [rigs.mjs](rigs.mjs). Set the pivot, inseam, gait and gestures for the fighter. [timing.mjs](timing.mjs) shares action patterns and varies holds, tempo, recoil and reach.
2. [paint.mjs](paint.mjs) assembles the parts offline. It resamples the source leg contours row by row, keeps the upper body together, fills exposed joints and redraws moving details. The original trio also uses [trio.mjs](trio.mjs), [poses.mjs](poses.mjs) and [details.mjs](details.mjs). The approved walk and victory override the corresponding Leonidas states.
3. [build.mjs](build.mjs) checks roster coverage, verifies the original pose, deduplicates drawings and exports the files. It reopens each indexed Aseprite file through a separate parser and checks every flattened frame and hold. [Tests](motion.test.mjs) also compare the rendered Leonidas walk and victory against the approved PNG.
