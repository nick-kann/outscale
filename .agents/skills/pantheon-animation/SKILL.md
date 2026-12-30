---
name: pantheon-animation
description: Author or review a Pantheon fighter animation from an existing 64 × 72 sprite. Use for walk cycles, weapon actions, damage reactions, wounded stances, victory, defeat, Aseprite export, or checking motion at board size.
---

# Pantheon fighter animation

Read the repo’s AGENTS.md and [animation guide](../../../outscale/art/fighter-animation.md). Open the approved Leonidas reference and the selected sprite. Work under [the motion study](../../../outscale/pantheon/motion/) for prototypes. Preserve the original bitmap, game and battle interface.

## Inspect before drawing

1. Use the fighter ID in `groups.mjs` to find the previous [Astra review](../../../outscale/pantheon/motion/preview/audit/first-pass.json). Verify it against the actual frames. It is a record of the first pass only.
2. Name the supporting foot or contact surface, the active hand and weapon, the other hand, and what moves last. For a fighter carrying two items, identify the attacking item from the fighter’s design. Resolve ambiguous choices against the fighter description.
3. Write a one-line direction with an observable outcome. For Perseus the sword clears the mirror at impact, the mirror braces him when hurt, and the sword rises above his winged helmet in victory.
4. Draw the two or three most informative poses first. Compare them with idle, including as silhouettes at about 44 × 50 pixels. A reviewer should be able to identify the intended action with the label hidden. Revise ambiguous poses before spacing the motion.
5. [Preserve surface details](../../../outscale/art/fighter-animation.md#keep-surface-details-consistent). Mark which parts stay fixed, translate or turn. Keep each side’s original straps, soles, cuffs and highlights. Moving a hand must never switch the artwork on a stationary foot.

## Choose the action

| State | Keys to draw and what to check |
| --- | --- |
| Idle | Hold a quiet stance. Let a single breath, adjustment, ear, plume or cloth detail lead. Check ten units for distracting synchronized motion. |
| Walk | For grounded bipeds draw contact, down, pass and rise twice. Reverse the lead foot for the second contact. The travel of the supporting sole should match the intended ground speed. Keep each limb on its own layer as it crosses. Use hoof contacts, a tail stroke, cloth sweep or wingbeats for other gaits. |
| Attack | Draw anticipation, impact, follow-through and recovery. The attacking hand must lead its weapon through the target. Let the off hand counterbalance. Ensure the result still reads with effects hidden. |
| Take hit | Interrupt the ready pose. Move weight away from the impact, then catch the weight and recover. Let cloth and held items lag. |
| Wounded | Start from a lower, sustainable stance with a changed support point or disabled guard. Make the injury evident on a single paused frame. Add the strained breath last. |
| Victory | Open the silhouette. Give the gesture a clear peak and a long hold. Keep the face clear, with the support arm and trophy or weapon serving different roles. |
| Defeat | Take weight off the failing leg, fold it under the pelvis, land and settle. Check contact order and remove any remaining active aim. Compare the final silhouette with wounded. |

Keep helmet, jaw and collar connected. Preserve original pixel groups wherever possible and hand-ink the revealed joints and occlusions. Check limb width perpendicular to the bone, the original palette, hard alpha and the ground line. Keep the source at (24, 24) in a 112 × 96 cell with its foot anchor at (56, 96). Code-driven examples live in `perseus.mjs` and `trio.mjs`. If editing an exported Aseprite file by hand, work on a separate copy. The builder overwrites its generated files.

## Check the export

Run from `outscale/pantheon/motion`. Substitute the fighter ID. Use `npm ci` once for authoring dependencies. ImageMagick 7 is required for the build.

```sh
node build.mjs perseus
node inspect.mjs leonidas perseus
node review.mjs /tmp/pantheon-poses perseus
npm test
```

- Open the generated sheet, step every key, check the loop seam and watch the timed clip at normal speed. Compare the silhouette, the detailed sprite and the 10-unit field. Inspect the approved motion anchors in `motion.test.mjs`.
- Blink between idle, the first changed key, the peak and recovery. Compare fixed regions pixel for pixel with the source. Align translating parts by their anchors and check each cel separately under overlaps. Add a regression test for any unintended texture change. Review the joints and any turned surfaces at integer zoom.
- For a texture issue, follow the [repair workflow](../../../outscale/pantheon/motion/WORKFLOW.md#checking-a-texture-repair). Compare the same key in the original sprite, the previous clip and the new export. Check above the sole and cuff as well as the contact rows. Preserve the archived comparisons and record the changed detail and any caveat in the [repair notes](../../../outscale/pantheon/motion/preview/audit/repairs/notes.json).
- For [frame-by-frame edits](../../../outscale/pantheon/motion/WORKFLOW.md#editing-a-movement-frame-by-frame), keep the whole clip with one editor. Trace the visible fabric or fur across each joint in the assembled sprite. Touching outlines can conceal a gap. Track shoulder travel relative to the belt and check the weapon behind the grip.
- Follow the [hip and grip checks](../../../outscale/pantheon/motion/WORKFLOW.md#checking-the-connection-at-the-hip). Hide both legs to find remnants on the torso. Restore one at a time and verify the attached thigh, knee and cuff on all keys. Extend the per-leg checks to new fitted walks. Check each paw separately on a quadruped. Hide the weapon and confirm the arm motion still reads.
- For a normal biped, `inspect.mjs` reports each sole center and lift. Check opposite signs of the lead at double contact, a lifted passing foot on each half-cycle, and no unsupported frame. The heuristic uses the bottom row of each leg cel. Inspect occluded feet, large robes and unusual gaits manually.
- When the user requests specialist review, organize the review by state. Give the reviewer the original sprite, action sheets and timing. Ask them to describe the motion they see before giving them the desired action. Record the exact key, the defect and a concrete correction. Recheck the changed keys and nearby transitions.
- Keep runtime playback on the prebuilt sheets. Record visual findings separately from automated checks. Reserve “approved” for user-approved references.
