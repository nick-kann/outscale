# Animation review

## Seven specialist reviews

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

Perseus is the first fighter reworked after the specialist reviews. The seven specialists checked revised poses. The walk now changes lead, the sword clears the mirror on attack, and the victory raises the blade. Wounded keeps a lowered shield planted and defeat folds the rear knee. Follow-up edits smoothed the rear sandal transition, sword recovery, mirror glint and final grip. These poses await user review. The other 89 have their original first-pass clips.

The current atlas has 3,807 drawings across 5,043 timed keys. Run `node inspect.mjs --all` to triage foot contacts. A missing or positive signal needs visual interpretation for nonhuman gaits, robe hems and occluded legs.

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
