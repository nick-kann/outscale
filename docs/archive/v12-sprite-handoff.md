# Team Draft v12 sprite handoff

This completed handoff records the bitmap sources for the v12 expansion. The IDs are the exact filenames the game uses. For new work, follow the [current character workflow](../balance/workflow.md#adding-a-draft-character).

- Match [the existing roster sheet](../../art/roster-sprite-sheet.jpg) and the playable art in [art/sprites](../../art/sprites). Use a full-body, three-quarter combat stance, readable silhouette, dark pixel outlines, and limited shaded clusters. Match the existing head, hand, and body proportions. Keep hands, feet, and signature props inside the crop.
- Use the character's game portrait and named incarnation as costume references. For variants, make sure the costume and silhouette read independently. Existing examples include Batman, Spider-Man, Hal Jordan, and the Green Goblin boss sprite.
- Save the source as `art/sprites/<id>.jpg` with a solid, contrasting backdrop and padding. Use green for blue costumes and blue for green costumes. Use [the sheet slicer](../../scripts/slice-sprite-sheet.mjs) for 2×2 sheets if useful.
- Preview at roughly 78 pixels tall alongside existing characters. Check the packaged art on both dark and light backgrounds for backdrop remnants, costume pixels removed by keying, clipped props, and incorrect foot anchors.
- The sprite agent owns the JPG sources. Leave stats, shared playback effects, and the generated bitmap module to the integration agent. Flag any files that need a keying exception. The integration agent will run `node scripts/build-draft-sprites.mjs` once the sources are ready.

Hal Jordan already has a playable card and sprite. The expansion included comics Guy Gardner. The 2025 Guy Gardner is not included. The Prime and Franklin experiments and boss-only cosmic candidates remain separate.

Sources for every card below are saved in `art/sprites`. Kingpin, Loki, and Ultron were already there. Blue costumes were drawn on bright green so the builder can tell the suit from the backdrop: Mockingbird, Iceman, Havok, Nova, Nebula, Stargirl, Killer Frost, Black Bolt, Power Girl, Captain Atom, Superboy, General Zod, Bizarro, Superman (2025), Mister Fantastic (First Steps), Invisible Woman (First Steps), and Absolute Superman. Likely keying exceptions, because wings, tentacles, or a whip can enclose the backdrop: Vulture, Dinah Soar, Bumblebee, Doctor Octopus, Hawkman, Absolute Catwoman, Mister Fantastic (First Steps), Elasti-Woman, and Shalla-Bal.

| Character | Sprite ID | Price | Source |
| --- | --- | --- | --- |
| Bullseye | `141-bullseye` | $3 | Create |
| Domino | `227-domino` | $3 | Create |
| Mockingbird | `462-mockingbird` | $3 | Create |
| Hellcat | `323-hellcat` | $2 | Create |
| Silk | `595-silk` | $4 | Create |
| Jubilee | `372-jubilee` | $2 | Create |
| Nick Fury | `489-nick-fury` | $3 | Create |
| Multiple Man | `478-multiple-man` | $3 | Create |
| Kraven the Hunter | `395-kraven-the-hunter` | $3 | Create |
| Kingpin | `391-kingpin` | $3 | Reuse and verify |
| Shocker | `591-shocker` | $3 | Create |
| Vulture | `701-vulture` | $3 | Create |
| Batroc the Leaper | `batroc` | $2 | Create |
| Dinah Soar | `dinah-soar` | $2 | Create |
| Frog-Man | `frog-man` | $2 | Create |
| Grasshopper | `grasshopper` | $2 | Create |
| Batwoman | `73-batwoman-v` | $3 | Create |
| Spoiler | `68-batgirl-vi` | $2 | Create |
| Robin (Carrie Kelley) | `565-robin-vi` | $2 | Create |
| Arsenal | `545-red-arrow` | $2 | Create |
| Rick Flag | `557-rick-flag` | $2 | Create |
| Lady Shiva | `lady-shiva` | $3 | Create |
| Rorschach | `569-rorschach` | $2 | Create |
| Vibe | `692-vibe` | $4 | Create |
| Bumblebee | `142-bumblebee` | $4 | Create |
| Riddler | `558-riddler` | $2 | Create |
| Two-Face | `678-two-face` | $2 | Create |
| Scarecrow | `576-scarecrow` | $3 | Create |
| Black Mask | `black-mask` | $2 | Create |
| Heat Wave | `320-heat-wave` | $2 | Create |
| Plastique | `521-plastique` | $2 | Create |
| Detective Chimp | `detective-chimp` | $2 | Create |
| Ambush Bug | `ambush-bug` | $3 | Create |
| Polka-Dot Man (The Suicide Squad) | `polka-dot-man-dceu` | $2 | Create |
| Ratcatcher 2 (The Suicide Squad) | `ratcatcher-2-dceu` | $2 | Create |
| Iceman | `339-iceman` | $6 | Create |
| Psylocke | `529-psylocke` | $5 | Create |
| Spider-Woman | `623-spider-woman` | $5 | Create |
| X-23 | `723-x-23` | $4 | Create |
| Cable | `145-cable` | $6 | Create |
| Bishop | `92-bishop` | $5 | Create |
| Emma Frost | `241-emma-frost` | $5 | Create |
| War Machine | `703-war-machine` | $6 | Create |
| Nova | `496-nova` | $7 | Create |
| Cloak | `180-cloak` | $5 | Create |
| Dagger | `198-dagger` | $4 | Create |
| Dazzler | `211-dazzler` | $4 | Create |
| Firestar | `259-firestar` | $5 | Create |
| Havok | `311-havok` | $5 | Create |
| Mantis | `431-mantis` | $4 | Create |
| Nebula | `487-nebula` | $4 | Create |
| Darkhawk | `202-darkhawk` | $5 | Create |
| Deathlok | `215-deathlok` | $5 | Create |
| Blink | `115-blink` | $4 | Create |
| Sif | `594-sif` | $5 | Create |
| Sabretooth | `570-sabretooth` | $4 | Create |
| Doctor Octopus | `225-doctor-octopus` | $5 | Create |
| Electro | `237-electro` | $5 | Create |
| Rhino | `556-rhino` | $4 | Create |
| Red Skull | `550-red-skull` | $3 | Create |
| MODOK | `463-modok` | $6 | Create |
| Lizard | `412-lizard` | $4 | Create |
| Kid Flash | `384-kid-flash` | $5 | Create |
| Miss Martian | `455-miss-martian` | $6 | Create |
| Batman Beyond | `69-batman` | $5 | Create |
| Stargirl | `633-stargirl` | $5 | Create |
| Wonder Girl | `718-wonder-girl` | $6 | Create |
| Big Barda | `81-big-barda` | $6 | Create |
| Deadman | `212-deadman` | $4 | Create |
| Azrael | `58-azrael` | $4 | Create |
| Green Lantern (Jessica Cruz) | `360-jessica-cruz` | $6 | Create |
| Green Lantern (Kyle Rayner) | `397-kyle-rayner` | $7 | Create |
| Killer Croc | `386-killer-croc` | $4 | Create |
| Killer Frost | `387-killer-frost` | $5 | Create |
| King Shark | `390-king-shark` | $5 | Create |
| Cheetah | `174-cheetah-iii` | $6 | Create |
| Black Manta | `105-black-manta` | $5 | Create |
| Metallo | `445-metallo` | $5 | Create |
| Clayface | `clayface` | $5 | Create |
| Ra’s al Ghul | `538-ras-al-ghul` | $4 | Create |
| Black Bolt | `96-black-bolt` | $6 | Create |
| Hercules | `325-hercules` | $7 | Create |
| Beta Ray Bill | `79-beta-ray-bill` | $7 | Create |
| Adam Warlock | `705-warlock` | $7 | Create |
| Sentry | `583-sentry` | $7 | Create |
| Mighty Thor (Jane Foster) | `mighty-thor-jane` | $7 | Create |
| Wonder Man | `719-wonder-man` | $6 | Create |
| Loki | `414-loki` | $7 | Reuse and verify |
| Hela | `321-hela` | $7 | Create |
| Red Hulk | `547-red-hulk` | $6 | Create |
| Abomination | `4-abomination` | $6 | Create |
| Apocalypse | `35-apocalypse` | $7 | Create |
| Ultron | `680-ultron` | $7 | Reuse and verify |
| Kang | `379-kang` | $7 | Create |
| Mandarin | `430-mandarin` | $6 | Create |
| Power Girl | `524-power-girl` | $7 | Create |
| Captain Atom | `150-captain-atom` | $7 | Create |
| Flash (Wally West) | `266-flash-iii` | $6 | Create |
| Superboy | `641-superboy` | $6 | Create |
| Etrigan | `246-etrigan` | $6 | Create |
| General Zod | `278-general-zod` | $7 | Create |
| Lobo | `413-lobo` | $7 | Create |
| Brainiac | `136-brainiac` | $7 | Create |
| Bizarro | `93-bizarro` | $6 | Create |
| Reverse-Flash | `528-professor-zoom` | $6 | Create |
| Steppenwolf | `637-steppenwolf` | $6 | Create |
| Solomon Grundy | `609-solomon-grundy` | $5 | Create |
| Enchantress | `242-enchantress` | $6 | Create |
| Black Adam | `95-black-adam` | $7 | Create |
| Doomsday | `230-doomsday` | $7 | Create |
| Green Lantern (Guy Gardner) | `305-guy-gardner` | $6 | Create |
| Batman (The Batman) | `batman-reeves` | $4 | Create |
| Catwoman (The Batman) | `catwoman-reeves` | $2 | Create |
| Riddler (The Batman) | `riddler-reeves` | $2 | Create |
| Superman (2025) | `superman-dcu` | $7 | Create |
| Mister Fantastic (First Steps) | `reed-first-steps` | $5 | Create |
| Invisible Woman (First Steps) | `sue-first-steps` | $6 | Create |
| Human Torch (First Steps) | `johnny-first-steps` | $5 | Create |
| Thing (First Steps) | `ben-first-steps` | $5 | Create |
| Silver Surfer (First Steps) | `shalla-bal-first-steps` | $7 | Create |
| Bloodsport (The Suicide Squad) | `bloodsport-dceu` | $4 | Create |
| King Shark (The Suicide Squad) | `king-shark-dceu` | $5 | Create |
| Negative Man (Doom Patrol) | `negative-man-tv` | $5 | Create |
| Elasti-Woman (Doom Patrol) | `elasti-woman-tv` | $5 | Create |
| Crazy Jane (Doom Patrol) | `crazy-jane-tv` | $6 | Create |
| Absolute Superman | `absolute-superman` | $7 | Create |
| Absolute Flash | `absolute-flash` | $5 | Create |
| Absolute Catwoman | `absolute-catwoman` | $3 | Create |
| Absolute Black Canary | `absolute-black-canary` | $4 | Create |
| Absolute Bane | `absolute-bane` | $5 | Create |
| [Hawkman](https://www.dc.com/characters/hawkman) (Carter Hall) | `hawkman` | $5 | Create |
| [Green Lantern (John Stewart)](https://www.dc.com/characters/john-stewart) | `john-stewart` | $7 | Create |
| [Huntress](https://www.dc.com/characters/huntress) (Helena Bertinelli) | `huntress` | $2 | Create |
| [Mister Miracle](https://www.dc.com/characters/mister-miracle) (Scott Free) | `mister-miracle` | $6 | Create |
| [Valkyrie](https://www.marvel.com/characters/valkyrie-brunnhilde) (Brunnhilde) | `valkyrie` | $6 | Create |
| [Shuri](https://share.marvel.com/comics/discover/2387/women-of-marvel-shuri) (comics Black Panther) | `shuri` | $5 | Create |
