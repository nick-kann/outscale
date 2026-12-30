# Pantheon · Legendary summon review

**[Current effects](../README.md)** — This comparison predates the [revised Legendary and Mythic summons](../ascend/README.md). Use it to see the earlier versions and the reasons for the revisions.

This study compares the 15 proposed Legendaries in the current main roster with existing Rare and Mythic entrances. Santa Claus is confirmed. The shortlist is still provisional. It includes the revised bronze pillars for Hercules and the lamp and palace for the Genie. All summons use their existing art, time and placement. This page runs independently of the shared board and the live beta.

## How to use it

Open the packaged HTML, or run `python3 build.py` from this folder and open index.html. The builder uses the six sibling study folders in the source archive. No packages, CDN or server are needed to build or play. To start with a specific comparison add `?fighter=hermes` to the URL. The first view is a shared 500 ms still. Use Play for a full replay or scrub to compare individual beats. On a phone, tap any tier to place it on the large board. The small Mythic preview follows the sky during the entrance.

Each panel renders ten fighters using its original study's simulated lineup, so the surrounding fighters can differ. The arrival square, arena and time match across panels. Durations are 830 ms for Rare, 1,160 ms for Legendary and 1,660 ms for Mythic. Each panel holds its last frame when its own entrance ends. Switching comparisons interrupts the old one. Reduced motion displays settled boards. Playback stops updating when hidden, offscreen or paused. The comparison runs three scenes for art review. Its cost does not represent one scene on a physical phone.

## What to change first

A Rare can own the tile with a distinctive silhouette. A Legendary should get a brief sequence with a cause, a recognizable reveal and a response from the immediate landscape. A Mythic can transform the skyline, water and far side of the arena. Keep the present timing. The extra 330 ms between Rare and Legendary is enough for a second action.

| Priority | Fighters | Direction |
| --- | --- | --- |
| Rethink | Loki, Ares, Hermes, Athena, Apollo | Replace the stationary emblem or familiar Rare motif with a distinctive event. Start with Loki next to Medusa and Ares next to Genghis Khan. |
| Strengthen | Poseidon, Hades, Anubis, Archangel Michael, Hercules, Merlin, Santa Claus | Keep the event. Improve nearby reflections, cast shadows, displaced grit or visibility against the arena. Preserve Hercules's restrained entrance. |
| References | Thor, The Genie, Heimdall | One tight strike, one large apparition tied to a lamp and one visible journey ending at a gate. All leave space for Mythic spectacle. |

The comparison page gives an observation and a suggested art change for each fighter. The comparison preserves each entrance as it appeared before revision.

## Scale check

For a secondary check, I rendered the ten-unit scenes with and without the arrival layer at matching times. I counted 420 × 468 source pixels where any color channel differed by more than 42 of 255. Counts include the arriving fighter, shadows and light. I sampled at 24 fps before the health bar appeared, through the main reveal. A1 and A7 were sampled every other frame. The table uses A4. These measurements help flag overlap and are not a quality score or a target for future work.

| Fighter | Ashen Strand peak | Laurel Falls peak |
|---|---:|---:|
| Jack Frost · Rare | 2,306 | 2,207 |
| Captain Nemo · Rare | 2,684 | 3,179 |
| Sherlock Holmes · Rare | 2,720 | 2,756 |
| Loki | 2,373 | 2,351 |
| Ares | 2,777 | 3,080 |
| Hermes | 1,947 | 2,069 |
| Athena | 2,263 | 2,095 |
| Apollo | 3,330 | 3,211 |
| Poseidon | 3,815 | 3,715 |
| Hades | 3,438 | 3,707 |
| Anubis | 3,336 | 3,179 |
| Archangel Michael | 2,942 | 2,923 |
| Hercules | 2,361 | 2,791 |
| Merlin | 3,171 | 3,640 |
| Santa Claus | 2,170 | 2,588 |
| Thor | 7,782 | 14,378 |
| The Genie | 7,146 | 6,752 |
| Heimdall | 6,480 | 6,049 |
| Zeus · Mythic | 69,577 | 137,879 |

On Laurel Falls, eight Legendaries tied or fell below Captain Nemo. Apollo covers a little more area but his identity is still hard to read once his body hides the lyre. Santa covers less area but his journey is easy to follow. This is why each recommendation also considers movement and silhouette.

## Source and checks

Edit the comparisons in review.js and the layout in template.html and style.css. The build script maps the original module and sprite references to local data URLs. Run `python3 check.py` with Playwright and Chromium to test the packaged HTML with networking disabled. For the hosted version, pass its URL as the first argument. The check covers both maps, every trio, transport, reduced motion and eight viewport sizes.

Einstein’s revised Bent Light is separate. See journeys/README.md and journeys/signatures.js. His revised visual does not change the timing, combat records or roster.
