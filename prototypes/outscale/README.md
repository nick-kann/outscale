# OUTSCALE prototype

The [playable Kraken draft](shop.html) uses six stats and a $14 budget. See the [balance comparison](balance/six.md) for the transition from seven stats. [Legacy drafts](shop.html?v=harbor-1) retain their original scoring.

**Start with the [roadmap and agent handoff](roadmap.md)** for current progress, local preview instructions and the next task. This page holds the roster proposal, playtest plan, art comparisons and site decisions.

Can a shop full of gods, monsters and folk heroes make someone stop scrolling and start picking a team? Test that before investing in a full roster, balance work or commissions.

**Approved art direction** — [Row C](outscale-palette.jpg), with character-specific colors and settings, paper grain and fine halftone dots. For playback, use crisp, limited-palette pixel art. Read the [visual standards](art/README.md#visual-standards) and [playback examples](art/README.md#harbor-references) before creating art. Use **OUTSCALE** in all caps for the brand and lowercase `outscale` in paths and technical identifiers.

## Proposed first shop

Use [roster.json](roster.json) for the commercial prototype. The gallery preserves the original art comparisons, including Red Riding Hood, who is out of the draft pool. The [local Kraken draft](http://127.0.0.1:4173/prototypes/outscale/shop.html) includes the eight retained portraits and all ten additions below. Run `npm run dev` from the repository root. The shop opens in ascending price order. **The Kraken** is the boss. That leaves Dracula available to draft. The original Dracula encounter idea can return in a shop where he sits out.

| New card | Sample cost | Draft appeal | Portrait idea |
| --- | --- | --- | --- |
| Harry Houdini | $2 | Slip out of chains in a flooded hold and unlock the hatch for the crew | Raised wrists in open cuffs, broken reflections in a teal water tank, white shirt and brass locks |
| Puss in Boots | $2 | A bluffing cat who can outwit an ogre | Perrault's clever cat in high boots, whiskers and a rabbit sack against wheat fields in rust and cornflower blue |
| Alice | $2 | Changing size to get past an obstacle | Carroll's Alice clutching a tiny key at a giant keyhole, lilac and butter yellow |
| Robin Hood | $3 | A precision shot from cover | Arrow drawn level with one eye, yew branches in pine green and copper |
| Mulan | $3 | A cavalry commander who can hold the line | Warrior from the ballad, windblown helmet plume above a mountain pass in indigo and vermilion |
| Blackbeard | $3 | Cannon fire and intimidation | Smoking fuses under a broad hat, torn sails in charcoal and sea green |
| Nikola Tesla | $3 | Restore power to a damaged beacon | Narrow face and high collar framed by coils in electric violet and white |
| King Arthur | $4 | Protecting allies with Excalibur and its scabbard | Sword reflecting the lake, silver and royal blue |
| Frankenstein’s Monster | $4 | Strength and endurance | Shelley's long black hair and watery eyes, glacial peaks in cold turquoise and slate |
| Headless Horseman | $5 | A high-speed supernatural pursuit | Empty collar, raised pumpkin and covered bridge in ember orange and midnight purple |

With Dracula at a provisional $5, the eight existing portraits contribute one cheap, three mid and four top-tier cards. These ten additions bring the [shop](../../docs/team-draft.md) to 8/6/4. The comparison sheets retain Dracula at $6. The public game is unchanged.

## Roster growth

Require three things from each candidate. Can players recognize the character without a label? Can they name a mission where they would pick them? Can they explain why they would choose them over a similarly priced alternative? Test those answers with players before committing to the full set of portraits.

Aim for four $2–$3 cards, three $4–$5 cards and two $6–$7 cards per nine additions after the first shop. Proposal 5 keeps the 72-character pool at 32 cheap, 24 mid and 16 top-tier recruits.

The [candidate list](roster.json) records the source, sample price and intended job of each card. The first 18 form the playable shop. The six groups of nine are planning batches. Daily shops can mix candidates across batches.

| Group | Cheap | Mid | Top |
| --- | --- | --- | --- |
| 19–27 | Pied Piper, The Little Mermaid, Joan of Arc, Leonardo da Vinci | Achilles, Peter Pan, Invisible Man | Poseidon, Merlin |
| 28–36 | Rapunzel, Zorro, Odysseus, Amelia Earhart | Captain Nemo, Midas, Big Bad Wolf | Thor, Ra |
| 37–45 | Gingerbread Man, Three Little Pigs, Albert Einstein, Napoleon Bonaparte | Werewolf, Bigfoot, Cyclops (Polyphemus) | Grim Reaper, Archangel Michael |
| 46–54 | Florence Nightingale, The Sandman, Sun Tzu, Genghis Khan | The Snow Queen, Pegasus, Cerberus | Odin, Hades |
| 55–63 | Dorothy, Miyamoto Musashi, Billy the Kid, Cleopatra | Cheshire Cat, Minotaur, The Mummy | Loki, Buddha |
| 64–72 | Mowgli, Hannibal Barca, Captain Hook, Arsène Lupin | Tin Woodman, Wicked Witch of the West, Beowulf | Athena, Phoenix |

**Cthulhu is an exclusive boss.** Archangel Michael takes the $7 recruit slot and can face Cthulhu. His role is to protect an evacuation route while driving back a dragon.

## Character stats

The [stat guide](stats.md) defines **Power, Speed, Defense, Skill, Intelligence and Tactics**. Each phase shows two or three weighted stats. Players see the 1–7 ratings after locking in. For instance, Intelligence helps Holmes deduce where captives are held, Tactics helps Odysseus get past the guards and Skill helps Houdini open the locks.

Use the [72-recruit rating sheet](balance/six-roster.md) or [v6 JSON](ratings-v6.json) for prototype drafts. The [balance report](balance/six.md) compares the rating passes and recommends $14 for this specific Kraken shop.

See the [Kraken example](stats.md#kraken-example) for both openings and the [roster review](stats.md#roster-review) for all 72 recruits.

## Daily shop rotation

Keep **18 cards** per day. Exclude the active boss, then draw eight $2–$3, six $4–$5 and four $6–$7 recruits. Preserve at least one highest-scoring lineup that clears every phase and check for competitive alternatives.

Prefer shops with **0–2 repeats from yesterday**. Avoid a third consecutive appearance and favor recruits missing from the last six shops. Aim to show every recruit within seven days and keep long-term appearances roughly equal within each tier. Relax these preferences when needed to preserve puzzle quality.

Use the versioned New York calendar and prior scheduled shops so everyone gets the same draft regardless of play history. For a uniform independent draw with all 72 eligible, expected overlap is 8²/32 + 6²/24 + 4²/16 = 4.5 cards. Compare actual repeats, streaks, seven-day coverage and per-card appearances against that baseline. Track competitive lineup use separately.

## Next playtest

1. Open the shop in a fresh private browsing session on a phone for each participant. Locked results persist on refresh. Select **Hide names** before handing it over.
2. Show the shop to current players and people who have never played OUTSCALE. Hide names briefly to check recognition. Then reveal the names and ask which card they want first, who they would team up with and why.
3. After lock-in, check whether players recognize the [new sprites](art/harbor-sprites.png) during playback. Ask them to read the outcome from the comic panel, then open a portrait in the results and explain the points. Record recognition, unprompted picks and requests to play or share the challenge. Prioritize characters players want to draft before tuning ratings.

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

Open [the sheet layout](index.html) to compare the same nine characters across five styles. The layout uses the [existing card styles](../../src/shared/styles.css) with sample prices and origins. It is intentionally nine cards wide for image export. Each column holds the same character in all five rows.

| Row | Art direction | Filename prefix |
| --- | --- | --- |
| 1 | Comic ink | `ink` |
| 2 | Painted fantasy | `paint` |
| 3 | Retro anime | `cel` |
| 4 | Art Deco | `deco` |
| 5 | Pixel art | `pixel` |

## Keep the projects separate

**Current setup** — The Marvel/DC game stays at `playoutscale.com` while the prototype runs locally. No domain move has been approved.

**Launch recommendation** — Test the new game on a separate preview site. If the OUTSCALE name is cleared and the new game launches under it, consider giving it `playoutscale.com` and moving the original game to a separate noncommercial home. Before switching, plan how to route existing dated challenges and preserve browser saves. Keeping a local copy of the original is also an option.

Keep prototype pages, code, data, tests and art in this directory. Use the original game as a reference. Bring over only reusable code and assets with documented rights. Give playable builds separate save keys, version IDs and challenge links. Leave published puzzles, routes and the original domain alone.

The [Pages workflow](../../.github/workflows/pages.yml) copies the root public pages and the `assets/`, `draft/` and `src/` trees. It skips `prototypes/`. This keeps the prototype off the live site. Files pushed to a public repository are still visible there.

**Name review** — The US search found [OUTSCALE registration 4348462](https://tsdr.uspto.gov/#caseNumber=79105169&caseSearchType=US_APPLICATION&caseType=DEFAULT&searchType=statusSearch). Commercial clearance is unresolved. Review [similar marks and unregistered uses](https://www.uspto.gov/trademarks/search/comprehensive-clearance-search-similar-trademarks) before committing to a name.
