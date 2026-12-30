# Choosing a pixel animation workflow

The first pass encoded Perseus as a shield bash with a guard pose for victory. The walk moved both sandals around their original sides of a wide stance. The output passed palette, timing and contact tests. None of those tests established which weapon struck, whether the feet passed each other, or whether a pose looked celebratory.

## Workflow for Perseus and the roster

[The project skill](../../../.agents/skills/pantheon-animation/SKILL.md) is a repo-local Codex skill. In a checkout containing that directory, invoke `$pantheon-animation` or follow the file directly. [Codex skill discovery](https://learn.chatgpt.com/docs/build-skills) describes the repository search path. This prototype has no additional runtime dependency.

1. **Block the action.** Choose the support, draw the extreme poses and test them as stills at board size. Raymond Schlitter’s [human walk cycle](https://www.slynyrd.com/blog/2024/5/24/pixelblog-50-human-walk-cycle) describes contact, down, pass and swing on both sides. His [melee tutorial](https://www.slynyrd.com/blog/2018/9/8/pixelblog-9-melee-attacks) and [weapon timing examples](https://www.slynyrd.com/blog/2025/5/23/pixelblog-56-top-down-character-attack-animation) show how anticipation, the striking frame and recovery give different weapons weight.
2. **Use the existing pixel groups.** Keep a reference layer. Reuse unchanged artwork with [linked cels](https://aseprite.org/docs/linked-cels/) and inspect trajectories with [onion skinning](https://aseprite.org/docs/onion-skinning/). Separate the sword from the mirror. Change the elbow, knee, boot and cloth contours wherever the original pose hides pixels. The code example is [perseus.mjs](perseus.mjs).
3. **Measure and review.** [inspect.mjs](inspect.mjs) reads exported leg cels. At opposite contacts the new Perseus near foot goes from 24 pixels ahead to 24 behind. The swinging sole lifts six pixels on each pass. In [the review](preview/review.html), compare both versions in motion, at tile size and in silhouette. Test the state without relying on a caption or an effect.
4. **Review one state across a batch.** Run `node study.mjs walk 1` for the first five fighters. Compare the neutral pose with both contacts and both passes. Watch for an expanding knee, a narrowing calf when the shin approaches horizontal, and sole texture changing with leg length. Copy a visible boot as a unit and bend the shin above it. For robes, high steps and occluded feet, isolate the exposed pixels and check the new foot against the same material. Test alternative gaits, including mounts, swimming and flight, on their own terms.
5. **Check the costume through the whole pose.** In victory and defeat, select **Source sprite** and step through the raised arm and the knee fold. Track the cuff, glove highlights and boot trim. Turn those pixels together and draw only newly exposed seams. Keep planted legs and hems fixed underneath moving cloth or weapons. See [Robin and Santa](finale.mjs).
6. **Record and replay.** Record the action and any remaining caveat in [the state notes](audit/). Rebuild, regenerate the [comparison data](report.mjs) and check playback beside the first pass. Make sure a subtle idle still reads in a group. Check the striking weapon, a held low wounded pose and a distinct victory outline before moving on.

## Editing a movement frame by frame

Give one editor the full clip and a second reviewer the rendered sequence. Keep the neighboring poses visible while drawing. Decide which parts can stay linked and which joints need their own contours on each frame. For example, [Paul Bunyan](bunyan.mjs) keeps his boots while the denim changes shape above them. [Beowulf](beowulf.mjs) needs his shoulder, collar and elbow to turn with the strike. The build script combines these drawings into editable layers and runtime sheets.

Before approval, compare each isolated layer with the complete sprite. Follow a strip of the visible material through each joint. A black outline can bridge a gap in the denim. A tiger’s jaw can touch a foreleg that has separated from the chest. See the [four examples from the second phone review](REVIEW.md#four-follow-up-clips).

## Checking the connection at the hip

1. In the neutral pose, mark the two hips under the belt and identify which pixels belong to the garment. With both leg layers hidden, look for a triangle of thigh, boot or trouser left on the torso. Trace the garment edge along the actual cloth. Check Napoleon and the Monster at keys 3 and 7 for examples.
2. Draw each thigh underneath the pelvis. Hide the opposite leg, weapon and cape. Follow an unbroken path from the pelvis through the knee into the original cuff and shoe. Repeat on the other side. The [fitted walks](walk-joints.mjs) keep the knee panel intact and shorten the boot shaft above the foot. They carry the two hips forward in turn. The [Perseus walk](perseus.mjs) does the same with angled thigh sections.
3. For these 21 walks, the [joint tests](walk-joints.test.mjs) require four adjoining pixels of overlap on two successive rows under the body and three shared pixels between successive rows down to the cuff. The leading hip switches at opposite contacts. Apply these checks when fitting another biped at this scale. The roster-wide test catches disconnected lower-body regions of six or more pixels. A successful composite can hide a missing limb. Inspect both layer views and the timed loop at tile size.
4. Draw separate tracks for all weight-bearing paws. When one is hidden at rest, reconstruct it from the same animal’s anatomy and shade it for depth. Check front and back contacts, crossings and visible toes on every frame, as in [Shere Khan](tiger.test.mjs).
5. On a weapon action, hide the weapon. Check whether the shoulders, elbows and hands alone describe the action. Restore the blade, confirm that its handle stays in both hands where appropriate and trace the cutting edge through the impact and recovery. See [Musashi’s tests](attack-joins.test.mjs).

## Checking a texture repair

1. Open the [texture comparison](preview/textures.html#santa/walk). Pause on the flagged frame and switch from **Before fix** to **Original sprite**. Trace one feature through the preceding key, the flagged key and the next key. Follow the same limb through a crossing. A visible sole can match while the boot above it loses its trim.
2. Compare each moving layer after aligning the ankle, wrist or grip. Preserve the whole visible material, including the outline, folds and highlight spacing. Bend the joint above the cuff. If the angle exposes a hidden side, draw a continuation using that side’s own pattern. Inspect the assembled sprite again. A sleeve or weapon on top can mask a drawing error.
3. For a split in fabric, overlap the moving pieces with a small patch of the original lining underneath. Check the full swing for new holes and for filled-in negative space. Look for detached pixels at both ends of a weapon and along the silhouette. [Perseus’s tunic](perseus.mjs) and the [idle linings](idle.mjs) show both cases.
4. Rebuild the affected fighters and run `npm test`. Match frames by fighter, action and timed key. Deduplication can renumber the cells. Keep the [first archive](preview/audit/repairs/), [phone review archive](preview/audit/selected/), [follow-up archive](preview/audit/four/) and [original findings](preview/audit/textures.json) intact. Confirm the adjacent keys, loop and battlefield view, then record the correction and any remaining limitation in the [repair notes](preview/audit/repairs/notes.json). The synchronized viewer assumes equal key counts and hold lengths. If timing changes, revisit that pairing before comparing.

## Tool choices

| Option | What the documentation offers | Fit for this project |
| --- | --- | --- |
| [Aseprite CLI](https://aseprite.org/docs/cli/) and [Lua API](https://aseprite.org/api/) | Batch export, tagged clips, frame data and editor scripting | Best addition for an artist editing by hand. Keep edited masters separate and add an import path before letting them supersede generated cels. The editor is absent from this workspace. |
| [diivi/aseprite-mcp](https://github.com/diivi/aseprite-mcp) | Contact sheets, loop diagnostics and a foot-sliding check with optional travel compensation | Useful for a workstation with Aseprite and MCP. A foot sliding test alone can miss a shuffle. Check which foot leads as well. |
| [with-pebbly/aseprite-ai-artist](https://github.com/with-pebbly/aseprite-ai-artist) | Agent workflows for separating parts, posing, drawing, reviewing and fixing sprites | A useful workflow reference. The project skill keeps Pantheon’s own anchors, palette tests and approved sheets. |
| [PixelLab skeletons](https://www.pixellab.ai/docs/tools/animate-with-skeleton) and [animation transfer](https://www.pixellab.ai/docs/tools/animation-to-animation) | Reusable skeleton poses and motion reference inputs | Potential source of rough timing or alternative poses. Check every generated pixel group for identity drift and weapon choice. This is an external service. |

These are documentation findings. No external tool above was installed or given project art. The actual build used the local indexed sprite writer, an independent Aseprite parser, ImageMagick and browser playback.

## Example direction for a specialist

> Watch the unlabeled sequence at tile size. Describe the action and identify the limb or prop driving it. Then check each contact, the overlap at the passing pose, the planted foot and the return to frame one. Report the first key where the action breaks, what moves incorrectly and the smallest pose change that would fix it. If the action only reads when enlarged, flag it for revision.
