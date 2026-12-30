# OUTSCALE

The [local daily draft](http://127.0.0.1:4173/team-draft) offers 18 of [90 recruits](balance/expansion-comparison.md) and three relics for a shared $14. Everyone gets the same shop each New York day.

**Start with the [roadmap and agent handoff](roadmap.md)** for current progress, local preview instructions and the next task. This page holds the roster proposal, playtest plan, art comparisons and site decisions.

**Modes** — Team Draft and Gauntlet are public. [Pantheon](pantheon/README.md) has a [playable beta](https://playoutscale.com/?pantheon=1) against the General. The [new board](https://playoutscale.com/pantheon/) adds bots, deck building, link duels and pass and play. For the separate [shared board redesign](pantheon/board-design.md), start with the [Pantheon handoff](pantheon/PANTHEON-HANDOFF.md).

Can a shop full of gods, monsters and folk heroes make someone stop scrolling and start picking a team? Record recognition and first picks in the next playtest.

**Approved art direction** — [Expressive Art Deco cartoon portraits](art/README.md#character-portraits). Use the [six primary references](art/README.md#six-primary-references) for character, framing and color. Keep the Row C paper grain and fine halftone dots in the layout. For playback, use crisp, limited-palette pixel art. Read the [visual standards](art/README.md#visual-standards) and [playback examples](art/README.md#harbor-references) before creating art. Use **OUTSCALE** in all caps for the brand and lowercase `outscale` in paths and technical identifiers.

## Team Draft · Relics 5

Open [today’s local shop](http://127.0.0.1:4173/team-draft) or [a Relics 4 shop with Ariadne’s Thread](https://playoutscale.com/?v=relics-4&day=2026-12-29). Each day offers three of 12 relics. Draft a recruit, then select a relic to equip them. You can spend the shared $14 budget on up to one relic and return it for a full refund before locking in.

The [504-day audit](balance/relics-v5.md) covers all three offers per shop. [Relics 4](balance/relics-v4.md) established the $1 price for +1 Tactics.

The browser saves your opening, active phase, lineup, equipped relic and wearer as you play. Reopening the same day and version in that browser restores your draft or locked result. Clearing site data removes these saves.

After locking in, use **Copy results** or **Share results** on supported devices. The message includes your phase colors, score, rank and a challenge link. Friends play the same shop with their own save. They see your lineup and relic after locking in.

## Gauntlet

The daily game uses [Reserve Five](balance/booster.md) (`reserve-4`) on the frozen [Legends 2 calendar](gauntlet/legends-2.json). Kraken keeps all three targets at 10. Hydra needs 11 Combat, and one finale target rises to 13. Previous editions keep their own links, ratings, results and saves.

[Play OUTSCALE Gauntlet](https://playoutscale.com/gauntlet) · [Local preview](http://127.0.0.1:4173/gauntlet) · [Legends 1 rules and calendar](balance/gauntlet.md)

Scout all five bosses before opening a pack. Choose two of five recruits for fight one, two of three before fight two, then one from each of the last three packs. Your seven fighters can each fight twice. Compare abilities and use **Story** to read each recruit’s story. On desktop, turn over several cards at once and choose **Front** to return to a portrait. On a phone, a larger card opens over the pack. Tap anywhere to flip back. Confirm the selection to reveal each recruit’s six ratings. Choose two fighters to meet at least two of the boss’s three targets. Plan ahead for Fenrir or Cthulhu.

[Regular Reserve Five](http://127.0.0.1:4173/gauntlet?v=reserve-2) · [Reserve Five Plus](http://127.0.0.1:4173/gauntlet?v=reserve-3) · [Legends 2](http://127.0.0.1:4173/gauntlet?v=legends-2) · [Opening comparisons and checks](balance/booster.md). Each version has separate saves. When only two fighters remain, both are selected for review. Press Fight to commit.

## Proposed first shop

The original [fixed Kraken shop](../index.html?v=harbor-3) uses [proposal 5](roster.json). The daily rotation includes these 18 and all six groups below. Red Riding Hood remains in the original gallery studies.

| New card | Sample cost | Draft appeal | Portrait idea |
| --- | --- | --- | --- |
| Harry Houdini | $2 | Slip out of chains in a flooded hold and unlock the hatch for the crew | Raised wrists in linked cuffs, broken reflections in a teal water tank, white shirt and brass locks |
| Puss in Boots | $2 | A bluffing cat who can outwit an ogre | Perrault's clever cat in high boots, whiskers and a rabbit sack against wheat fields in rust and cornflower blue |
| Alice | $2 | Changing size to get past an obstacle | Carroll's Alice clutching a tiny key at a giant keyhole, lilac and butter yellow |
| Robin Hood | $3 | A precision shot from cover | Arrow drawn level with one eye, yew branches in pine green and copper |
| Mulan | $3 | A cavalry commander who can hold the line | Warrior from the ballad, windblown helmet plume above a mountain pass in indigo and vermilion |
| Blackbeard | $3 | Cannon fire and intimidation | Full-length command on deck, pointing over a firing cannon beneath torn sails |
| Nikola Tesla | $3 | Restore power to a damaged beacon | Leaning over a violet coil, adjusting the dial as a white spark jumps |
| King Arthur | $4 | Protecting allies with Excalibur and its scabbard | Kneeling over the sword in the stone, silver and royal blue |
| Frankenstein’s Monster | $4 | Strength and endurance | Shelley's long black hair and watery eyes, glacial peaks in cold turquoise and slate |
| Headless Horseman | $5 | A high-speed supernatural pursuit | Empty collar, raised pumpkin and covered bridge in ember orange and midnight purple |

With Dracula at a provisional $5, the eight existing portraits contribute one cheap, three mid and four top-tier cards. These ten additions bring the [shop](../docs/team-draft.md) to 8/6/4. The comparison sheets retain Dracula at $6. The public game is unchanged.

## Roster growth

### Roster philosophy

**Players should be able to predict what a recruit can do and still debate where to use them.** A single famous trait can make one pick obvious while leaving every other rating feeling arbitrary. Start with what an average player already knows. Avoid inventing secondary strengths to balance the numbers.

**Choose named characters.** Start with a concrete action the recruit can reliably perform for the team. Ask what gives them an advantage over an ordinary person and where a similarly priced rival would do better. A personality adjective, a material or a situation someone survived is weak evidence. Red Riding Hood walking through the woods gives players little reason to trust her to navigate a rescue. Pinocchio’s nose exposes a lie. It gives him no advantage in a bluff.

Sun Wukong can race to the boats, fight the tentacles with his staff or withstand the Kraken. Spending him early costs an option later. With Holmes and Tesla, ask when deduction beats engineering and when players would reverse the pick. If players understand the distinction but the jobs reward the same thing, review the missions.

Favor recognizable characters with multiple familiar abilities, clear weaknesses and similarly priced rivals. Lean toward mythology, legendary warriors, monsters and supernatural folklore. Apply the same test to historical figures, ordinary humans and fairy-tale characters. Mixing worlds is welcome. Players should be able to picture how each recruit helps against a supernatural threat. Keep some cheap specialists when the savings unlock a meaningful choice elsewhere. Avoid filling the shop with interchangeable gods and fighters.

**Price changes the test.** A $2 specialist can do one thing exceptionally well if the saved dollar changes the team. A $3 recruit should offer an elite specialty or an extra option. Expect several plausible uses from mid-price recruits and a genuine dilemma about when to spend a premium card.

Use [proposal 8](roster-v8.json) and the [full list by price](balance/expansion-comparison.md) for the next playtest. The [original review](roster-review.md) and [balance report](balance/proposal6.md) explain the choices.

### Writing Gauntlet card backs

For each new recruit in the [roster](roster-v8.json), add an entry under the same ID in [stories.json](gauntlet/stories.json). The roster supplies the name. The card back uses two plain-text fields.

- **title** is a short identity, such as *Legendary outlaw of Sherwood Forest*. The game sets it in italics. Leave the author, country of origin and source credits in the roster.
- **story** gives someone meeting the character for the first time a scene to remember. Aim for 30–40 words in at least two sentences. Include a familiar deed, object or talent when it belongs in the story. Let players infer the rest. Leave out ratings, ability bonuses, tactical advice and lists of strengths or weaknesses.

Use the same version of the character as the portrait and roster. Draw on the original tale, distinguish legend from documented history, and write fresh prose. See the [portrait and sprite guide](art/README.md#making-a-new-portrait) for the visual handoff.

**Robin Hood**

*Legendary outlaw of Sherwood Forest*

> Deep in Sherwood Forest lived an outlaw whose arrows rarely missed their mark. With his Merry Men at his side, Robin Hood robbed wealthy travelers and shared their riches with the poor.

Run `node --test outscale/gauntlet.test.mjs` to check coverage. In [local Gauntlet](http://127.0.0.1:4173/gauntlet?day=2027-02-17), turn all five cards over together on desktop. At 320 and 390 pixels, check the larger story card, close it and confirm that focus returns to the same Story button. Check that the last sentence is reachable, the row stays put and flipping preserves selection. Try keyboard navigation and reduced motion too.

### Reviewing the roster

1. Start with the name and available art. Before reading the intended role or ratings, list the abilities a casual player might expect. Flag anything that depends on obscure lore, such as the protection from Arthur’s scabbard. Label predictions separately from observed feedback.
2. Look for two plausible jobs competing for that recruit. Name a similarly priced rival and explain what would make the player switch. For a specialist, explain what the saved budget buys. Check the [mission examples](stats.md#roster-review) and [Combat results](balance/combat.md#ratings) afterward.
3. Record one row per recruit with price, recognizable abilities, competing jobs or specialist value, closest rival, and a recommendation to **keep, rework or replace**. Distinguish a confusing portrait, an unclear mission and a weak character fit. Suggest a replacement only when it improves the choice, and apply the same test to the newcomer.
4. Review the proposed mix across tiers. Preserve the 18-card shop, its 8/6/4 split and Cthulhu’s boss-only role. Settle the roster before retuning ratings or producing more art. Keep existing challenge data intact and version any adopted changes separately.

### Price mix and rotation groups

Aim for four $2–$3 cards, three $4–$5 cards and two $6–$7 cards per nine additions after the first shop. Proposal 8 has 39 cheap, 30 mid and 21 top-tier recruits.

The expanded roster includes ten $6 recruits and eleven $7 recruits. Tides applies two discounts to the [baseline prices](roster-v6.json). Anubis and Ra cost $6 each. Grim Reaper stays at $7. The [price experiment](balance/premium.md) explains the choice.

The candidate list records the source and intended job of each card. The first 18 form the original Kraken shop. The daily shops mix recruits from all nine groups.

| Group | Cheap | Mid | Top |
| --- | --- | --- | --- |
| 19–27 | Pied Piper, The Little Mermaid, Joan of Arc, Leonardo da Vinci | Achilles, Peter Pan, Invisible Man | Poseidon, Merlin |
| 28–36 | David, Zorro, Odysseus, Amelia Earhart | Captain Nemo, Midas, Big Bad Wolf | Thor, Ra |
| 37–45 | Gingerbread Man, The Third Little Pig, Van Helsing, Napoleon Bonaparte | Shere Khan, Paul Bunyan, Cyclops (Polyphemus) | Grim Reaper, Archangel Michael |
| 46–54 | Florence Nightingale, The Sandman, Sun Tzu, Genghis Khan | The Snow Queen, Pegasus, Cerberus | Odin, Hades |
| 55–63 | Tinker Bell, Miyamoto Musashi, Billy the Kid, Leonidas | Cheshire Cat, Minotaur (Asterion), Perseus | Loki, Buddha |
| 64–72 | Mowgli, Hannibal Barca, Captain Hook, Arsène Lupin | Tin Woodman, Wicked Witch of the West, Beowulf | Athena, Hermes |
| 73–81 | Albert Einstein, The Tortoise, Aladdin, Alexander the Great, Captain Ahab, Spartacus, The Tooth Fairy | Bigfoot, Dr. Jekyll & Mr. Hyde | — |
| 82–90 | — | Gilgamesh, Jack Frost, The Mummy, Werewolf | Apollo, Baba Yaga, Heimdall, Ares, The Genie |

**Cthulhu is an exclusive boss.** Archangel Michael takes the $7 recruit slot and can face Cthulhu. His role is to protect an evacuation route while driving back a dragon.

## Character stats

The [stat guide](stats.md) defines **Power, Speed, Defense, Combat, Intelligence and Tactics** for both modes. In Team Draft, each phase shows two or three weighted stats. On phones, the bottom bar shows each stat’s weight in gold dots below its icon. Players see the 1–7 ratings after locking in. Select a recruit in the results to see their ratings, stat calculation and points added. Closing the card returns you to the same spot in the results. For instance, Intelligence helps Holmes deduce where captives are held, Tactics helps Odysseus get past the guards and Combat helps Mulan fight through a blockade.

Use [v9](ratings-v9.json) with [proposal 8](roster-v8.json) for Relics 5, Reserve Five and Legends 2. Use [v8](ratings-v8.json) with [proposal 6](roster-v6.json) for Legends 1, Relics 4 and Tides. Keep the [v7 ratings](ratings-v7.json) and [original roster](roster.json) together for harbor-3. The [balance report](balance/combat.md) compares the rating passes and recommends $14 for this specific Kraken shop.

See the [Kraken example](stats.md#kraken-example) for both openings and the [proposal 5 comparisons](stats.md#roster-review) for the earlier cast.

## Daily shop rotation

The [Relics 5 calendar](balance/relics-v5.json) repeats every 504 days starting December 23, 2026. Adjacent days never repeat a boss, recruit or relic. Every rolling week offers all 90 recruits. Every shop has a competitive lineup that skips the relics.

### Earlier Tides drafts

The [Tides 2 calendar](balance/tides-v2.json) starts on December 23, 2026 in New York and repeats after 504 days. Every four-day block includes all four bosses. Each twelve-day block uses all three middle missions for each boss. The opening choice belongs to the player. The two approaches lead to the same middle and finale that day.

Each shop contains eight $2–$3, six $4–$5 and four $6–$7 cards. No recruit or boss repeats on adjacent days. Every rolling week offers all 72 recruits. For any recruit, at least one team without them clears all three phases and scores within 1.3 points of the best. At most ten assignments finish within one point. See the [balance results](balance/tides.md).

The version, date and ordered shop determine the meaning of a shared team code. Use [Tides 2](https://playoutscale.com/?v=tides-2) or [Tides 1](https://playoutscale.com/?v=tides-1) to open those shops and saves.

## Next playtest

1. Open the shop in a fresh private browsing session on a phone for each participant. Locked results persist on refresh.
2. Show the shop to current players and people who have never played OUTSCALE. Ask which card they want first, who they would team up with and why.
3. Before lock-in, ask “Where else would you use that recruit?” and “Who would you choose instead, and why?” Record their reasoning before offering any explanation. For a separate recognition check, cover the names and ask who the player sees and what the recruit might do. Compare their answers with the [portrait criteria](art/README.md#reviewing-existing-portraits).
4. After lock-in, check whether players recognize the [new sprites](art/harbor-sprites.png) during playback. Ask them to read the outcome from the comic panel, then open a portrait in the results and explain the points. Record recognition, unprompted picks and requests to play or share the challenge. Prioritize characters players want to draft before tuning ratings.

## Art Deco palette study

Compare the [three rows](outscale-palette.jpg) or [inspect the print texture](outscale-palette-detail.jpg). All 27 cards use the same grain and fine halftone layers. Prices, frames and character order stay fixed.

| Row | Art direction | Portrait source |
| --- | --- | --- |
| A | Shared palette | Original Row 5 from the hybrid study |
| B | Individual palettes | Color variations on the original compositions |
| C | Individual palettes and settings | Same color briefs as B, with backgrounds drawn for each character |

Open `index.html?study=palette` for the full layout or `index.html?study=palette-detail` for the three-character detail view. The [palette prompts](art/palette-prompts.json) describe the ink colors and setting for each portrait.

## Ink and Art Deco

The [hybrid sheet](outscale-hybrids.jpg) keeps the two favorites from the [first comparison](outscale-cards.jpg) in their original positions. The [print close-up](outscale-print-detail.jpg) isolates the finish on three characters.

| Row | Portrait | What to compare |
| --- | --- | --- |
| 1 | Comic ink | Original |
| 2 | Deco + bold comic ink | Character-specific colors, heavy brushwork and deep shadows |
| 3 | Deco + fine comic ink | Same color briefs, broader flat shapes and selective detail |
| 4 | Art Deco | Original |
| 5 | Art Deco + grain and fine halftone | Row 4 files with two texture layers on the portraits |

Open `index.html?study=hybrids` or `index.html?study=texture` to reproduce the layouts. The first comparison remains the default.

## First experiment

Open [the sheet layout](index.html) to compare the same nine characters across five styles. The layout uses the [existing card styles](../src/shared/styles.css) with sample prices and origins. It is intentionally nine cards wide for image export. Each column holds the same character in all five rows.

| Row | Art direction | Filename prefix |
| --- | --- | --- |
| 1 | Comic ink | `ink` |
| 2 | Painted fantasy | `paint` |
| 3 | Retro anime | `cel` |
| 4 | Art Deco | `deco` |
| 5 | Pixel art | `pixel` |

## Keep the projects separate

**Current setup** — [OUTSCALE](https://playoutscale.com/) opens the game picker. The [original Marvel/DC game](https://playoutscale.com/?og) and [Gauntlet](https://playoutscale.com/og-gauntlet) keep their saves on the same origin. The root handles existing numeric-version challenges, old prototype flags and the three fixed Kraken drafts.

The [homepage](../index.html) links to [Team Draft](team-draft.html), [Gauntlet](gauntlet.html) and [Pantheon Beta](https://playoutscale.com/?pantheon=1). Use the original game as a reference. Bring over only reusable code and assets with documented rights. Give playable builds separate save keys, version IDs and challenge links. Leave published puzzles, routes and the original domain alone.

The [Pages workflow](../.github/workflows/pages.yml) packages Relics 5, Relics 4, Tides, Reserve Five, both Legends Gauntlet versions and all three original Kraken drafts with their art and game data. The gallery, studies and balance tools stay out of the Pages build. Files in a public repository remain visible there.

**Name review** — The US search found [OUTSCALE registration 4348462](https://tsdr.uspto.gov/#caseNumber=79105169&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch). Commercial clearance is unresolved. Review [similar marks and unregistered uses](https://www.uspto.gov/trademarks/search/comprehensive-clearance-search-similar-trademarks) before committing to a name.
