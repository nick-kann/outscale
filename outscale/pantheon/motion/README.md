# Pantheon animation lab

This [fighter personalities study](../../roadmap.md) covers 90 fighters in [six batches of 15](groups.mjs). Each fighter has idle, walk, attack, take hit, wounded idle, victory and defeat. The studio uses the original [64 × 72 sprites](../../art/sprites/) and the exact [approved Leonidas walk and salute](../../art/fighter-animation.md). The [shared board](../board/motion.js) loads sheets for active fighters. The original beta remains separate.

**Status — standalone study tentatively done.** All 630 clips are available on the shared board. The phone review accepted 38 clips on the first pass and 39 of the 43 revisions on the second. Astra reviewed the [four follow-up clips](REVIEW.md#four-follow-up-clips). All three [comparison rounds](#texture-review) remain available. Testing the integrated board on a physical phone remains open. See the [board handoff](../PANTHEON-HANDOFF.md#art-and-playback).

## Specialist review

For [idle comparisons](http://localhost:3000/review.html#arthur/idle), **Previous** plays the [archived loop](preview/audit/idles/) beside the new [individual frames](idles/). Each pane repeats at its own speed. Step through the new poses with the arrows beside Play. The [review notes](REVIEW.md#individual-idles) cover the five approved examples and the remaining 85 fighters.

Open [the comparison](http://localhost:3000/review.html#robin/victory) after starting the server below. For victory and defeat, the left pane defaults to **Previous**, the animation from `5a38dc7`. Choose **Source sprite** for the neutral art or **First pass** for the initial animation. The right pane always shows the current clip. Both play at their own timing. Pause and step through the right pane, then check **Tile size** and **Silhouette**. Arrows below the panes change fighters without changing the action. The note between the arrows describes the current version and any caveat. The **Earlier feedback** filters refer to the first pass.

The specialists used [Perseus](perseus.mjs) as a reference and reviewed the other 89 fighters in [18 batches](choreography.mjs) of up to five. These are smaller than the six 15-fighter groups in the studio. The [workflow and tool comparison](WORKFLOW.md) explains how to use the [repo skill](../../../.agents/skills/pantheon-animation/SKILL.md). Run `node inspect.mjs leonidas perseus` to inspect opposing contacts from exported leg layers.

## Texture review

Open the [four follow-up clips](http://localhost:3000/possible.html?batch=four) to check Shere Khan and Paul Bunyan walking, Beowulf attacking and Robin Hood wounded. The left pane shows the last version you reviewed and the right shows the revision. The two play in sync at half speed unless reduced motion is enabled. In this review **Fix** during playback flags the whole movement. Pause and step to a frame before tapping **Fix** to record its number.

**Fix** and **Looks good** save a choice and advance to the next undecided clip. **Skip** leaves the clip open and **Undo** reverses the last choice in this tab. Press Play once to keep playing as you advance. Use the action menu to review a subset, such as [walking](http://localhost:3000/possible.html?batch=four&action=walk).

**Results** collects choices across all actions in the current review. **Copy results** copies the counts and the list of requested fixes. The [43 revisions](http://localhost:3000/possible.html?batch=selected) and [original 81 clips](http://localhost:3000/possible.html) retain their earlier artwork and separate decisions. Those two reports use Astra’s original frame numbers. Choices stay in the current browser. If storage is blocked, copy before leaving the page. The viewer sends no feedback automatically.

The [texture viewer](http://localhost:3000/textures.html#medusa/walk) opens **Revised** at the frame Astra flagged. It pairs the old and new poses for 134 clips across 72 fighters. Play both at the same speed or step one frame at a time with the lower arrows. Choose **Original sprite** on the left to check the source artwork. Tap either sprite to magnify the same spot on both sides. **Tile size** shows the battlefield scale.

Use the upper arrows to move through the filtered list. **Detail fixes** covers 116 changes to clothing, limbs, equipment and markings. **Gap fixes** covers 18 broken joins. Expand **Original finding** for the reason behind a change. **Accepted** shows the 38 clips that passed the phone review. **All clips** covers all 450 idles, walks, attacks, hit reactions and wounded idles.

[Astra’s findings](preview/audit/textures.json) refer to the export at `196fcc6`. Each finding stores a one-based key number, confidence, description and category. A null entry means the reviewer spotted no issue. The [first archive](preview/audit/repairs/) and [phone review archive](preview/audit/selected/) hold only the old clips needed for comparisons. See the [43 revision notes](preview/audit/selected/notes.json) and [four follow-up comparisons](preview/audit/four/). Keep all three archives fixed when rebuilding. Update the [repair notes](preview/audit/repairs/notes.json) with the visible change and any caveat. The studio and board never request the archive.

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
- The 90 PNGs total about 2 MB. The lab keeps references to the visible fighters' decoded sheets and uses one shared WebP for thumbnails. The ten largest decoded sheets use about 20 MiB of raw RGBA pixels, excluding browser caches and canvases. Playback sleeps between frame changes, skips unchanged canvases and stops scheduling while paused, hidden or choosing a fighter.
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

For a targeted rebuild use `node build.mjs wolf loki` or `node build.mjs 5` (studio group 5). Run `node report.mjs` afterwards to refresh comparison data. Run `node review.mjs /tmp/pantheon-sheets wolf loki` for individual sheets with every key at 2×. Batch sheets follow [roster order](groups.mjs) and include overviews plus one sheet per state. Run `node scenery.mjs` only when changing the static terrace or paving.

1. Trace the prop, grip, legs, cloth and other moving parts on the original grid in [rigs.mjs](rigs.mjs). Set the pivot, inseam, gait and gestures for the fighter. [timing.mjs](timing.mjs) shares action patterns and varies holds, tempo, recoil and reach.
2. [choreography.mjs](choreography.mjs) prepares each fighter from the source palette and independent parts. Edit the matching state in [idle](idle.mjs), [walk](stride.mjs), [attack](strikes.mjs), [damage](hit.mjs), [wounded](wounded.mjs), [victory](salute.mjs) or [defeat](defeat.mjs). [posture.mjs](posture.mjs) supplies shared joint and prop transforms. [Walk surfaces](walk-surfaces.mjs) and [hit details](hit-ink.mjs) hold fighter-specific corrections. Edit [Perseus](perseus.mjs) separately. The original trio also uses [trio.mjs](trio.mjs), [poses.mjs](poses.mjs) and [details.mjs](details.mjs). For Robin Hood, Santa and Mulan, edit victory and defeat in [finale.mjs](finale.mjs). The approved walk and victory override the corresponding Leonidas states.
3. Use `node study.mjs walk 1 2` for two five-fighter batches or `SCALE=3 node study.mjs wounded robin mulan` for a closer look. Each row begins with the original. The command prints the output folder, representative key and frame durations in milliseconds. Use `STUDY_DIR` to choose another folder. These sheets do not overwrite runtime art.
4. [build.mjs](build.mjs) checks roster coverage, verifies the original pose, deduplicates drawings and exports the files. It reopens each indexed Aseprite file through a separate parser and checks every flattened frame and hold. [Tests](motion.test.mjs) also compare the rendered Leonidas walk and victory against the approved PNG.
5. Update [the specialist notes](audit/) for changed poses. [report.mjs](report.mjs) compares visible pixels and durations against the preserved first pass and, for idle, victory and defeat, the previous revision. Frame numbers alone can change when a different action in the sheet is edited. The comparison files live in [preview/audit](preview/audit/) and are only loaded by the review pages.
