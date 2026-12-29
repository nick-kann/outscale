# Pantheon fighter motion study

This standalone review covers Robin Hood, Leonidas and Mulan from the [fighter personalities backlog](../../roadmap.md#devlog-and-backlog). The [board proposal](../board-design.md) supplies the seven columns and five fighters per side. No beta code, game state or deployment workflow is involved.

For new work, use the [fighter animation guide](../../art/fighter-animation.md) and its approved Leonidas walk and victory. This studio and `build.mjs` still use the earlier poses shown in the middle of the comparison.

## Review

Serve the `preview` directory as a static site. From this directory, run `python3 -m http.server 3000 --directory preview` and visit [the studio](http://localhost:3000/).

- **Studio** shows the fighter enlarged. Use plus and minus for integer pixel scales, the mirror button to check facing and the landscape button for a plain background. Try a single step, drag the frame slider or play at quarter speed. Left and right arrows step frames.
- **Battlefield** shows ten fighters on paving stones. Tap a fighter to select its position. Choosing a name replaces the fighter there. The other nine idle with independent phases and rates. **Animate all** applies the selected action across the field. The three identities repeat to test density. This is a visual test and does not enforce deck rules.
- The size readout gives CSS pixels for the tile and the original sprite box. A 390 px portrait viewport shows a 50 px tile and approximately 44 × 50 px per fighter. The proposal leaves the size open. Wide screens cap the sample at 52 px per tile. Weapon reach can extend outside a tile.
- The studio repeats clips for review. Turn looping off to inspect a finish. With reduced motion enabled the preview starts paused, selecting each clip's representative pose. Press Play to opt in.

Look for Robin's lowered bow, Leonidas's higher shield and Mulan's low guard. Compare the silhouettes at board size with labels hidden. Walking is an in-place cycle with alternating foot contacts. Movement between tiles, damage values, projectile flight to a target and game timing belong to future integration.

## Animation assets

Use [motion.json](preview/art/motion.json), the PNG named for each visible fighter in [art](preview/art/) and the optional [player module](preview/player.js). The sample below assumes the module and art paths are relative to the preview page and an existing canvas context `ctx`.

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

- Clips contain `[frame, durationMs]` pairs, a loop flag and a zero-based still index into the sequence. Only idle, walk and wounded loop by default. The sampler holds the final frame of a finished action and returns infinite remaining time. For a still, use `clip.sequence[clip.still][0]`.
- Each atlas has eight columns of 112 × 96 transparent frames. Frame zero reproduces the original 64 × 72 PNG at (24, 24). The bottom center (56, 96) is the foot anchor. Draw relative to that point with smoothing disabled and snap to the pixel grid. Clear the previous frame before drawing.
- Cache one decoded sheet per visible identity. The three sheets occupy about 5.9 MiB together as RGBA pixels. Scenes and controls are separate. The preview sleeps between changes, groups nearby background deadlines, skips unchanged canvases and stops scheduling when paused or hidden.

## Rebuild and verify

Use Node and ImageMagick 7 from this directory in the repository.

```sh
node build.mjs
node scenery.mjs
node --test motion.test.mjs
```

[build.mjs](build.mjs) separates the existing [source sprites](../../art/sprites/) by hand-authored pixel masks. [details.mjs](details.mjs) defines each fighter’s walking legs and fills in the clothing and armor revealed by movement. The builder redraws occluded joints, bends knees, inks weapon paths, moves cloth and assembles the [timed poses](poses.mjs) offline. The source palette is used without dithering. [scenery.mjs](scenery.mjs) builds the static terrace and paving separately. Tests check timing, exact neutral pixels, transparency, palette, frame margins, ground contact, shin width at both walk contacts and gaps under moving layers. The generated files are included so playback needs no build tools.

Check the three fighters on a physical phone before expanding the set. The reference measurements use a Chromium mobile viewport.
