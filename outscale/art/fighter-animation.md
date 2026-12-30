# Pantheon fighter animation

Start with the fighter’s [playback sprite](sprites/) and the [sprite art standards](README.md#playback-sprites). **The approved motion references are Leonidas’s walk and victory.** Use Robin Hood, Leonidas and Mulan together for a first check of any changes at phone size.

For the standalone study, use the [Pantheon animation skill](../../.agents/skills/pantheon-animation/SKILL.md) and [pose review workflow](../pantheon/motion/WORKFLOW.md). The [revised Perseus](../pantheon/motion/perseus.mjs) shows how to carry the original sandal straps and blade highlights through a change of pose.

## Read the Leonidas example

Open the [editable Aseprite file](animation/leonidas.aseprite) or inspect the sheet below. In the [animated comparison](animation/leonidas-comparison.gif), the left column is the [original sprite](sprites/leonidas.png), the middle shows the earlier prototype and the **right column, Linked cels, is approved**. The GIF slows the action for comparison. Use the file’s frame durations for playback.

![Top row shows the source followed by eight walking poses. Bottom row shows nine frames of the spear salute.](animation/leonidas-frames.png)

| Aseprite tag | Frames, counting from 1 | What to inspect |
| --- | --- | --- |
| Source | 1 | The visible pixels match the original 64 × 72 sprite. |
| Walk | 2–9, 115 ms each | The weight changes feet. The head, collar and chest move together by at most one pixel vertically. |
| Victory | 10–18 | The shoulder stays connected as the arm raises the spear. The head stays fixed throughout the salute. |

For playback from the PNG, read each row left to right in 112 × 96 cells. Skip the first cell for the walk. Victory lasts 160, 125, 80, 85, 140, 590, 160, 105 and 370 ms per frame, in order.

## Build from the sprite

1. **Keep a reference.** Leave `sprites/<id>.png` unchanged. Put a locked copy on a hidden layer and align the neutral pose over it. Add transparent room for weapons without resizing the figure. Leonidas uses a 112 × 96 canvas with the original at (24, 24) and the soles on row 95, counting from zero.
2. **Separate what moves.** A cel is one layer’s drawing at one frame. Linked cels share pixels but can have different positions. Link the head, neck and chest as one piece. Separate the legs, clothing, weapon arm, hand, weapon and shield. Fill in only the folds or joints revealed when parts move. Unlink a drawing before making a frame-specific edit.
3. **Draw the walk at native resolution.** Key contact, compression, passing and rise, then switch legs. Copy the original planted boot at contact. Check thickness across each limb, perpendicular to its angle. Match the thigh, shin, ankle and boot separately. A uniform stroke made Leonidas’s legs bulky, and narrowing that stroke made them spindly.
4. **Put the gesture in the right joint.** For victory, lift the spear with the arm, keep the hand wrapped around the shaft and let the cape follow. Moving the face up independently stretched the neck. Keep the original palette, hard transparency and single pixel grid. Avoid whole-sprite bouncing, stretching or rotation.

When working in code, reuse the original pixel groups and draw the changing contours one row at a time. Export the layers as linked cels. Reopen the export and compare the neutral pose pixel for pixel with the source. Check the palette, foot contact and fixed features in every frame.

## Check the hips and hands

Hide both legs. Only the actual garment should remain below the waist. Restore one leg at a time. Follow each thigh under the pelvis through both contacts, both passes and the loop seam. The opposite leg or a coat can hide a gap. Keep the whole knee panel and cuff together as the shin folds. For animals, check each paw on its own layer, including those hidden at rest. See the [walk checks and examples](../pantheon/motion/WORKFLOW.md#checking-the-connection-at-the-hip).

On every frame, trace the visible fabric or fur across the joint in the assembled sprite. Outlines can touch while the material separates. Check each foreleg against the chest with the jaw and opposite leg hidden. Draw the exposed joint for that pose. See the [follow-up examples](../pantheon/motion/WORKFLOW.md#editing-a-movement-frame-by-frame).

Hide the weapon for a second pass. The shoulders, elbows and hands should still describe the swing. Restore the weapon and follow the grip through anticipation, impact and recovery. Check both hands on a two-handed sword. Track each shoulder relative to the belt. For a bow, draw the complete curve behind the grip and hide the fingers and string to check for breaks.

## Keep surface details consistent

Treat each boot, cuff, clasp and weapon grip as part of the fighter’s identity. Keep a separate source drawing for each side. Perseus’s nearer sandal has bright toe straps and a short sole. The farther sandal has a longer toe and a different ankle highlight. Replacing both with a common pattern changes the material even when every color comes from the original palette.

- **Planted or still.** Reuse the original pixels at their original coordinates. Key the legs independently of the weapon arm. A sword salute can shift the hips while the straps and soles stay fixed.
- **Moving without turning.** Translate the same drawing by whole pixels. Bend the limb into the cuff and keep the ankle attached. Check the two leg layers separately where they cross.
- **Turning or obscured.** Carry the distinctive details around the turn. Redraw only the newly visible surface or the joint that changes shape. Check the complete layer underneath a shield or cloak, then check the visible result.
- **Check above the sole.** Follow each boot from toe to cuff through both contacts and both passes. The bottom rows can match while a shin guard, strap or trouser fold vanishes. Check the equivalent details from knuckles to sleeve and from grip to blade tip.
- **Close the join.** When a moving piece uncovers a gap, extend the lining or shadow just beneath the moving edge. Step through both sides of the pose. Preserve intentional openings between limbs and check for stray pixels beside the silhouette.
- **Verify the export.** Compare idle with the first changed frame, the extreme pose and the return to idle in every clip. At integer zoom, blink between frames with the soles aligned. Test fixed areas pixel for pixel, including their transparent outlines. For a moving part, undo its translation before comparing it with the source. Check curved or foreshortened poses by eye.

## Review before handoff

- Step through each pose with the previous frame faintly visible. Toggle the original on and off. Check the jaw against the collar, the grips, the leg silhouettes and the supporting foot through the loop seam. An unbroken outline can still hide a longer neck.
- Check integer zoom with nearest-neighbor sampling, native size and actual phone size on the [seven-column board](../pantheon/board-design.md#arena-and-art-direction). Watch ten fighters together on light and dark ground. Stagger idle starts and vary the pauses. Keep reduced-motion poses readable as stills.
- Check idle, walk, attack, hit, wounded idle, victory and defeat. Robin adjusts his bow casually and lowers it when wounded. Leonidas breathes evenly and braces behind his shield. Mulan keeps her blade ready even when hurt.
- Keep editable layers, named clips and a review sheet together. For playback, export cached sprite frames with durations and a shared foot anchor. Redraw on frame changes and pause offscreen. Keep studies separate from the live battle interface.
