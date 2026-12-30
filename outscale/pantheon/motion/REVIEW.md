# Animation review

## Individual idles

After the [five approved examples](preview/idle-five.gif), the remaining 85 fighters received 1,219 individually timed frames. Each [loop](idles/) has 13–16 poses and lasts 2.105–2.890 seconds. The longest hold is 341 ms. Watch the Piper tap a foot, Cerberus turn his heads in sequence and Pegasus lift his wings in the [comparison viewer](README.md#specialist-review).

Astra reviewed each frame against its neighbors and the timing sheet, then rechecked corrections. These included Achilles’s spear shaft, Ares’s shield rim against his shin, Apollo’s arrow, Lupin’s hat brim, Houdini’s forearm and gaps in cloak linings. The viewer shows [notes by fighter](audit/idle.json), with [Perseus recorded separately](report.mjs).

Twelve loops retain a raised heel, extended stride or rearing mount from the source pose. Hermes holds a sprint and Pegasus stays reared through the wingbeat. On Perseus’s mirror a small glint moves while the larger diagonal reflection stays fixed.

The five approved sheets matched their prior exports. All 90 neutral poses and all 4,320 frames across 540 other actions kept their pixels and timing. The [archived idles](preview/audit/idles/) also keep earlier texture feedback tied to the exact frames that were reviewed.

In Chrome at 390 × 844, all 85 fighters animated on both teams in both arenas, ten fighters at a time. Reduced motion held the last group still on each board. Sustained playback on a physical phone remains to be checked.

## Texture repairs

### Four follow-up clips

The second phone review accepted 39 of 43 revisions. [Compare the four further revisions](preview/possible.html?batch=four) against `88fc41f`. Astra checked the new poses. No further phone decisions have been recorded for these four clips.

- **Shere Khan** now rolls the striped shoulder into the chest through the front paw’s reach and return. [Foreleg checks](tiger.test.mjs) cover the join as well as the paws.
- **Paul Bunyan** has eight individually drawn trouser poses. In the previous walk, dark outlines touched while the blue fabric separated at frame 6. The [denim check](bunyan.test.mjs) follows the fabric from the waist into both legs.
- **Beowulf** pulls his shoulders and collar back, then drives them forward with his arms. The [attack checks](attack-joins.test.mjs) follow shoulder travel relative to his belt.
- **Robin Hood** uses a continuous wooden bow behind his hand. The [bow checks](robin-wounded.test.mjs) follow the curve and grip across all seven poses.

Astra reviewed all 32 poses. Thirty changed, with Beowulf’s opening and closing guard retained. Across 5,017 timed frames, the other 626 clips matched pixel for pixel, including all 39 accepted revisions. Timings stayed fixed. The four runtime sheets grew by 926 bytes in total. The build renders the poses ahead of time.

Checked both comparison panes at every frame in Chromium with phone emulation, plus saved choices, undo, filters, reduced motion and copied results. A fix now records the paused frame or the whole clip during playback. Physical phone testing remains open.

### Phone review

All 81 possible issues received decisions. The 38 accepted clips retain their pixels. The [43 revised clips](preview/possible.html?batch=selected) cover 37 fighters. See the [notes for each change](preview/audit/selected/notes.json). The [next review](#four-follow-up-clips) records the decisions.

| Action | Revised | Accepted unchanged |
| --- | ---: | ---: |
| Idle | 0 | 13 |
| Walk | 25 | 0 |
| Attack | 7 | 5 |
| Take hit | 5 | 9 |
| Wounded idle | 6 | 11 |
| Total | 43 | 38 |

- Compare [Robin Hood](preview/possible.html?batch=selected#robin/walk) at both contacts and [Napoleon](preview/possible.html?batch=selected#napoleon/walk) at both passes. The old drawings could pass the sole checks with thighs barely touching the coat or remnants of a thigh still on the torso. The [new checks](walk-joints.test.mjs) examine the layers separately on 21 biped walks. All 21 failed against the previous generator and passed after the changes. A separate check scans all 720 exported walk keys for large disconnected regions below the hips.
- [Shere Khan](preview/possible.html?batch=selected#shere/walk) had three moving legs. His fourth leg uses the shaded fur and paw colors because the standing pose hides it. Astra noted that the legs still overlap in frames 6 and 7, with both forepaws visible. Hades’s new back boot also had to be inferred. [Musashi](preview/possible.html?batch=selected#musashi/attack) now lifts both elbows, extends both hands on the cut and finishes below his belt.
- Compared all 5,017 keys with `f08ba0c`. Of the 340 keys in the selected clips, 289 changed, including every cited frame. All other 587 clips, all neutral drawings, durations, impact keys, stills and loops match. The 90 runtime sheets grew by 805 bytes in total. The archive is only for review.
- Checked both canvases against the two sheets for all 340 keys in Chromium with phone emulation. Checked the original review, filtering, decision buttons, undo, saved choices, copy and reduced motion. Physical phone playback is still open.
- Astra also found that the far hind paws on Wolf and Cerberus have little visible toe detail. Neither walk was in the 43 selections.

### First texture pass

Astra reviewed five actions for all 90 fighters. The [original findings](preview/audit/textures.json) refer to the art at `196fcc6`. The [texture viewer](preview/textures.html#medusa/walk) pairs each of the 91 clear findings with its revision. The [repair notes](preview/audit/repairs/notes.json) describe what changed and any remaining overlap.

| Action | Detail restored | Gap closed | Revised | Possible, unchanged | No issue spotted |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Idle](preview/textures.html#perseus/idle) | 0 | 7 | 7 | 13 | 70 |
| [Walk](preview/textures.html#santa/walk) | 34 | 1 | 35 | 25 | 30 |
| [Attack](preview/textures.html#shere/attack) | 21 | 1 | 22 | 12 | 56 |
| [Take hit](preview/textures.html#robin/damage) | 10 | 8 | 18 | 14 | 58 |
| [Wounded idle](preview/textures.html#perseus/wounded) | 9 | 0 | 9 | 17 | 64 |
| **Total** | **74** | **17** | **91** | **81** | **278** |

The first 91 corrections span 59 fighters. Look for the hem above Medusa’s green calf and gold sandal, the cream underside of Shere Khan’s swiping paw, Robin’s bracer under the arrow and the reflections on Perseus’s lowered sword. Some views remain partly obscured. Medusa’s train covers most of the rear sandal, Santa’s rear boot turns to a different angle and Odin’s cloak moves with his torso during the attack.

### Checks on the first texture pass

- Compared all 5,017 timed keys with the earlier sheets using the visible pixels in each cell. The 91 revised clips contain 718 keys. Of those, 577 changed, including every cited key. All 539 other clips retained their pixels, including every victory and defeat. Durations, loop settings and still positions stayed identical across all 630 clips.
- Checked the 718 archived keys against the earlier export. In Chromium, stepped through all 3,485 keys in the five-action viewer and compared both canvases with the sheets. Checked control widths from 320 to 1,200 CSS pixels. This was phone emulation.
- Run `npm test` in the motion directory. The [walk](walk-surfaces.test.mjs), [hit](hit-ink.test.mjs) and [cross-action checks](repairs.test.mjs) cover details including leg trim, wrist shading, fabric seams and sword reflections. A changed frame alone cannot establish that the new pose reads well. Use the [workflow](WORKFLOW.md#checking-a-texture-repair) for visual review.

## Victory and defeat follow-up

Astra reviewed both actions for all 90 fighters, including Perseus. In the [comparison viewer](preview/review.html#robin/victory), **Previous** shows the version from `5a38dc7`. Choose **Source sprite** to check the original costume. The notes below each clip record any remaining visual concern.

| Action and notes | Revised | Retained |
| --- | ---: | ---: |
| [Victory](audit/finale-victory.json) | 36 | 54 |
| [Defeat](audit/finale-defeat.json) | 60 | 30 |

Robin's raised fist carries the rolled cuff and leather bracer. Santa's mitten carries the fur trim. Their planted legs keep the original pixels throughout victory. In defeat the boots turn with the lower legs, with separate motion for the cloak or coat. Robin's cape covers most of the tucked leg. Check this overlap at tile size.

The [tests](motion.test.mjs) check planted soles, robe hems and costume details on moving limbs. For that pass, the comparison of `196fcc6` with `5a38dc7` confirmed all 450 other clips kept their pixels, timing, loop settings and still frames. The subsequent texture repairs are counted separately above.

## Roster comparison against the first pass

The seven Astra specialists each reviewed one state for the 89 fighters following the Perseus study. The [18 review batches](choreography.mjs) follow roster order, skipping Perseus. Batches 1 to 17 contain five fighters apiece. Batch 18 contains four. Open the [comparison viewer](preview/review.html) on the preview server for the first pass, the current clip, and a note on each action. [The notes](audit/) record visual caveats as well as changes.

| Action | Changed | Retained | What to check |
| --- | ---: | ---: | --- |
| Idle | 89 | 0 | A characteristic gesture followed by a quiet hold. The original trio has longer pauses. |
| Walk | 88 | 1 | Opposite leads and lifted passing feet. Look under the capes, at weapon grips and through the overlap of the boots. |
| Attack | 78 | 11 | Ares brings his blade past the shield. The first three keep their attack choreography, with boot corrections for Leonidas and Mulan. |
| Take hit | 89 | 0 | A brief recoil, then a return to the opening pose. The first three keep their reactions with corrected footwear. |
| Wounded | 89 | 0 | A sustained low stance. Robin lowers the bow, Leonidas covers his face, and Mulan keeps her blade ready. |
| Victory | 85 | 4 | Robin pumps his fist, Holmes holds the lens aloft and Leonidas retains the approved salute. |
| Defeat | 89 | 0 | A knee, paw or wing takes the weight. The spear dips for Leonidas. Gingerbread trips and lands on his side. |
| **Total** | **607** | **16** | **623 clips reviewed after Perseus** |

[The report](report.mjs) compares the actual visible pixels and hold lengths with the previous clips. A changed clip can be a new pose, a timing change or a small correction. A retained clip is identical to its earlier version. The first-pass verdicts below describe the historical version alone.

### Verification

- The current export has 4,040 drawings and 5,017 timed keys. All 90 idle cycles have different lengths, from 2.37 to 7.487 seconds.
- The [motion tests](motion.test.mjs) check the 70 alternating walks for opposite leads, two lifted passes and ground contact. They also compare travelling shoe pixels before compositing. Where both the shoe and its original are visible in their own layers, they must match. The approved Leonidas walk and victory are compared separately, pixel by pixel and hold by hold. The other 20 travel clips include swimming, riding, skating, quadrupeds, floating and flight.
- The builder reopens every editable Aseprite file and compares the flattened keys and times. The headless Chromium comparison check stepped through all 630 clips, read both versions of every sheet and checked page widths from 320 to 1,280 CSS pixels. Both the hosted and self-contained copies displayed all 630 first-pass notes.
- In one eight-second run at 390 × 844 CSS pixels and 3× device scale, the ten-fighter scene recorded 139 idle draws. A second eight-second run recorded 804 walking draws. Pausing produced no draws for 850 ms. These are emulated browser measurements. A physical phone is needed to assess sustained frame pacing and battery use.

Watch the less distinct gestures at tile size. Blackbeard's skyward point can read as an order, a raised coil can look like a charge, and the rider and mount can merge in defeat. The note below each comparison identifies remaining issues. The board and game still load none of the study assets.

## First-pass findings

Seven Astra reviewers each inspected one state across all 90 fighters from the first pass at `6efa153`. The [630 observations](preview/audit/first-pass.json) are a frozen record. Each reviewer applied a visual judgment to the original sheets. Counts are recommendations for that version.

| State | Redraw | Revise | Keep |
| --- | ---: | ---: | ---: |
| Idle | 10 | 48 | 32 |
| Walk | 70 | 12 | 8 |
| Attack | 32 | 45 | 13 |
| Take hit | 36 | 51 | 3 |
| Wounded | 48 | 42 | 0 |
| Victory | 36 | 47 | 7 |
| Defeat | 70 | 20 | 0 |
| **Total** | **302** | **265** | **63** |

[Perseus](perseus.mjs) was reviewed separately as the reference for the next round. The near sandal changes lead, the sword clears the mirror on attack, and the victory raises the blade. Wounded keeps a lowered shield planted and defeat folds the rear knee. Follow-up edits smoothed the rear sandal transition, sword recovery, mirror glint and final grip.

## Original batch review


Astra reviewed all six batches and checked the revised sheets. The [batch list](groups.mjs) gives row order. The three overview sheets per batch show five fighters apiece. Read each row from the source through held idle, two passing steps, attack, hit, wounded, victory and defeat. The seven state sheets include every key at full frame size.

| Batch | Focus | Changes from review and follow-up |
| --- | --- | --- |
| 1 | Front line | Restored coverage behind capes and shields. Separated Achilles's hair from his spear, Perseus's blade from his leg and Wukong's knee from his staff. Kept the approved Leonidas walk and victory. |
| 2 | Travellers and tricksters | Gave the Piper's raised leg its own pivot. Adjusted Billy's rifle. Re-inked Bunyan's axe through the grip and lowered the highest swing to clear the canvas. |
| 3 | Standards, sabers and bows | Repaired Tin Man's collar behind the moving shaft. Kept Gilgamesh's axe straight through his grip. Separated the arrow release from Apollo's bow. |
| 4 | Casters and long robes | Kept long hems continuous over the supporting foot and checked light effects and weapon tips where they cross a hand. |
| 5 | Brawlers and beasts | Kept Wolf's whole paw in the same moving part and hinged Loki's raised shin at the knee. Corrected Cerberus and Mowgli overlaps. Reduced the forward travel of Cyclops's boulder to keep his wrists aligned. |
| 6 | Riders and flight | Adjusted Pegasus and Michael and protected the faces of airborne fighters from wing and prop motion. Kept flight and swimming separate from the planted walk. |

## Original batch verification

- All 630 clips contain at least four distinct drawings. The sheets store 3,799 drawings for 5,038 timed keys. All 90 idle durations differ, ranging from 2.787 to 5.427 seconds. The battlefield also staggers starting phases and rates.
- Automated checks cover source matches, palettes, hard alpha, margins, ground contact, named tags, timings, clip boundaries and stills. Mermaid, Peter, Tinker, Witch and Tooth Fairy have airborne or swimming keys. The original trio has additional torso and shin checks. The approved walk and salute match every reference pixel and hold.
- In headless Chromium the preview loaded all 90 fighters and stepped through every clip and key. The same checks passed on the self-contained HTML served alone with additional requests blocked. Roster layouts were checked at 320, 375, 390, 412, 768 and 1280 CSS pixels. Checks included reduced motion, original comparison, stepping, speed, mirroring, the roster filters, ten distinct fighters, selection, shuffle and the end of a one-shot clip.
- A 390 × 844 Chromium viewport at 3× device scale recorded 169 sprite draws in eight seconds of ten idles and 789 draws in eight seconds of ten walks. Pausing produced zero further draws in 850 ms. Machine load can affect these counts. This measures redraw behavior in emulation.

## Remaining review

Check a physical phone for legibility, sustained performance and battery use. The gestures use per-fighter pixel masks with shared motion patterns. Inspect fine overlaps, especially long weapons crossing clothing, through the full cycle before integration. Use **Original** to compare a frame and **Battlefield** to check the silhouette. A clean pixel comparison alone cannot establish whether an action reads clearly.
