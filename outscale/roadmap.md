# OUTSCALE roadmap and agent handoff

## Start here

**[Devlog and backlog](#devlog-and-backlog) is the source of truth for what’s next.** Choose from its unchecked items. The rest of this roadmap provides context, playtest notes and milestone history.

**Routes** — The [homepage](https://playoutscale.com/) is a picker for [Team Draft](https://playoutscale.com/team-draft) and [Gauntlet](https://playoutscale.com/gauntlet). Pantheon has a “Coming soon” teaser only. Pages copies both playable HTML entries from this directory to the site root. The original modes remain at [Team Draft](https://playoutscale.com/?og) and [Gauntlet](https://playoutscale.com/og-gauntlet).

**Local milestone — 90 recruits in both modes.** Run `npm run dev` and open the [local shop](http://127.0.0.1:4173/team-draft). Team Draft and Gauntlet share the striped loading bar and show the date as a label. Keep dated challenge links playable. [Original 72 portraits](previews/tides-roster.jpg) · [18 additions](previews/expansion-cast.png) · [Boss banners](previews/tides-banners.png) · [Playback](previews/tides-playback.png) · [Integration checks](balance/relics-v5.md).

The default [`relics-5` calendar](balance/relics-v5.json) uses [proposal 8](roster-v8.json), [v9 ratings](ratings-v9.json) and a $14 budget. Anubis and Ra cost $6, Grim Reaper $7. Each [encounter](balance/tides-encounters.json) has two opening approaches, three possible middle missions and a fixed finale. Each shop offers three of 12 relics and lets the player equip one recruit. Preserve [Relics 4](balance/relics-v4.json), [Tides 2](balance/tides-v2.json), [Tides 1](balance/tides-v1.json) and their ordered shops for saves and challenges. Change the challenge version for new calendars, prices, missions or ratings.

[Harbor 3](../index.html?v=harbor-3), [Harbor 2](../index.html?v=harbor-2) and [Harbor 1](../index.html?v=harbor-1) use proposal 5 and ratings v7, v6 and v5 respectively. See the [Combat comparison](balance/combat.md).

**Gauntlet — Legends 2.** Open the [local Gauntlet](http://127.0.0.1:4173/gauntlet) for the [28-day rotation](balance/gauntlet-distribution.md). [Legends 1](gauntlet/legends-1.json) keeps proposal 6 and v8 ratings. Keep [OG Gauntlet](../og-gauntlet.html) separate. Kraken and Hydra guard fight four. Cthulhu and Fenrir appear only as finales.

**Scouting** — The gold badge stays on the current fight. The glow follows the selected preview until you select another boss or advance. Next Pack reveals the incoming boss and pack in 275 ms, with an instant change for reduced motion. Check [banner crops](art/README.md#visual-standards) on phones and desktop when updating boss art. The scenery on the right follows the current encounter. See [Dracula’s recap](previews/gauntlet-dracula.jpg) and [Fenrir’s finale](previews/gauntlet-fenrir.jpg).

**Fight reports** — Select a fighter to inspect their card in a dialog. The boss effect shows the trigger and the penalty or avoidance.

**Card motion** — [Shared effects](card-motion.js) send recruits to the bench or a temporary team confirmation when the bench is below the screen. Team Draft uses the assigned portrait or sticky phase button. The [Gauntlet pack](gauntlet/open-pack.js) tears from the right notch, lifts the gold seal and deals three cards face up one at a time in 790 ms. Reduced motion shows all three cards immediately. The bench keeps short origins and grays out exhausted recruits. Check rapid picks, scrolling and reduced motion when changing either layout.

**Sound** — [Playback](sounds.js) uses four short clips generated with OpenAI Sound. A [foil rip](sounds/foil-rip.mp3) starts when a Gauntlet pack opens. A [soft tap](sounds/card-tap.mp3) accompanies a new card landing in either mode. Each animated Gauntlet rating lands with a [tick](sounds/stat-tick.mp3) or a [heavier stamp](sounds/stat-slam.mp3) for 5 and up. Dismissing the card cancels pending hits. The speaker button remembers the mute setting across both modes. Browsing, moving cards and battles stay quiet.

**Mobile header** — At 700px and below, the page heading identifies the current game. The header links directly to the other mode and keeps sound and help visible.

**Shop controls** — A drafted card shows its phase. Tap it again to remove it, or select a different phase and tap to move it. The shop portrait stays visible in both directions. On phones, the sticky phase tab stands in for an offscreen lineup. On removal, the returning copy fades into the portrait as it briefly brightens. Selecting a recruit in the lock review returns to their lineup controls.

**Pack layout** — The sealed pack shares a grid cell with the hidden, inert recruitment panel so the cards reserve their full height before the reveal. Check that the heading, bosses, bench and scroll position stay fixed when opening each pack. When scrolling, the current boss moves with the recruit cards. Verified all six packs on December 23, 2026 at 320, 390, 820, 900 and 1512 CSS pixels in Chrome.

**Card backs** — [All 90 stories](gauntlet/stories.json) use the [character writing guide](README.md#writing-gauntlet-card-backs). Flip turns individual cards in place in packs, fighter selection, the bench and fight reports. At widths up to 700 px or heights up to 500 px, Flip opens a larger story card. Keep both faces on one rotating element. Check whether new players can explain a recruit’s role after reading the story.

**Flip verification** — Open [Robin Hood’s pack](http://127.0.0.1:4173/gauntlet?day=2027-02-17&v=legends-1) in a fresh local profile. In Chrome, checked story layouts for all 72 recruits at 320, 390, 740 (landscape), 820, 1280 and 1512 CSS pixels. Verified independent desktop flips, phone dismissal, selection and focus, reduced motion, bench cards and fight reports. At 320 × 568, one story needed a short scroll. Check the 420 ms turn in both directions when changing card styles.

**Pack ratings** — Show abilities while choosing. Confirming a recruit lifts the chosen card and reveals all six ratings in sequence. Ratings land 220 ms apart. A 5 or higher gets a gold highlight, a brief recoil and a 480 ms beat. The card stays up until the player taps anywhere, selects Continue or presses Escape. Reduced motion shows the full card immediately. Selecting a card or scouting another boss keeps pack ratings hidden.

**Tides playtest** — Run the [hidden-rating comparisons](roster-v6.md#first-playtest) with players across a week of Tides. Check whether they can identify the new recruits and explain where Leonardo and Tesla can lead.

**Team Draft difficulty** — Tides 2 requires a team within 1.3 points of the best that clears every phase without each given recruit. Keep the limit of ten assignments within one point. All 504 shops passed. The [shop trial](balance/shop-trial.md) found that a simple picking strategy cleared more often but hit the best score less often. Ask players which picks they reconsider before locking in. The [Relics 4 audit](balance/relics-v4.md) covers the current calendar, including teams that skip equipment.

**Playtest follow-up** — Run the [recognition and first-pick playtest](README.md#next-playtest) to check those predictions. Check whether players can explain Combat versus Power, read stat weights and recognize sprites on deck. Keep player feedback separate from solver results. Check whether players find the Reaper worth $7. Check whether players spot the Sandman’s solo clear on Set the snare. Watch for players repeatedly choosing pursuit against Fenrir or outflanking against Hydra. These openings lead on 102 and 94 of their 126 dates respectively.

1. Read [the repository guide](../AGENTS.md), [the proposed shop](README.md#proposed-first-shop), [the stat guide](stats.md) and [the visual standards and examples](art/README.md#visual-standards).
2. Run `git status --short` from the repository root. Keep unrelated edits intact. All commercial game implementation, assets, tests and notes belong under `outscale/`.
3. To compare the original style studies, open the [palette study](http://127.0.0.1:4173/outscale/index.html?study=palette). Scroll to **Row C**. The [saved sheet](outscale-palette.jpg) and [detail view](outscale-palette-detail.jpg) work without the server. The default gallery opens the first experiment.
4. Check the user's latest request against the decisions below. Update this section and check off completed milestones as work lands.

## Devlog and backlog

- [ ] **Refresh character sprites** — Review the [90 playback sprites](art/sprites/) on the homepage and in battle. Start with faces that disappear into solid black at small sizes. Restore readable features with highlights and shadow contrast while preserving each character’s skin tone, expression and silhouette. [Rebuild the homepage sheet](art/README.md#visual-standards), compare against their card portraits and check the revisions at actual phone and playback sizes.

- [x] **Gauntlet results** — The [final results](gauntlet/results.js) show five fights below the finale artwork. Open a score or comparison banner to see targets, bonuses and boss effects. Tap either fighter’s card or name to inspect ratings. Recruit order and the daily best run expand separately. Mid-game recaps stay in place.

- [x] **Homepage overscroll** — The [background](brand/home.css) extends above and below the screen. On phones the fade now reaches navy at both visible edges. Verified the top and bottom in the iPhone 16 Safari simulator. Check the native bounce on a physical phone after deployment.

- [x] **Team Draft results** — The [results screen](brand/draft-results.css) shows the boss, score and rank above three mission rows. Tap a portrait, relic badge or name to see the stat breakdown. Shared challenges show both teams and each opening's weights when players took different routes. Checked all four bosses, stacked picks, empty phases, wins, ties, losses and the best lineup.

- [x] **Daily result sharing** — [Team Draft](shop.js) and [Gauntlet](gauntlet/ui.js) use the same [daily number](results-share.js) starting with #1 on December 23, 2026. Copied and shared results put the percentile on its own line with the challenge link below.

- [x] **Mobile portrait framing** — Both banners now show more of each character. The [mobile layout](brand/home.css) clips the diagonal dividers without enlarging the portraits. Taller mobile exports bring all six images to 173 KB. Checked 19 screen and density combinations and the WebP fallback. Desktop framing stays the same.

- [x] **Homepage banners, local** — The six illustrations now use [AVIF exports](art/build-home.mjs) with WebP fallbacks. The transfer fell from 566 KB to 148 KB on phones and 188 KB on desktop. In three local Chrome cold loads per layout at 4 Mbps and 80 ms latency, median load time fell from 1.78 seconds to 1.01 seconds at 390 px and 1.04 seconds at 1440 px. Checked 14 viewport and pixel density combinations, plus both layouts with AVIF disabled.

- [x] **Homepage performance and Pantheon teaser, local** — Pantheon shows three question marks and “Coming soon” below the playable games. The background now uses one [lossless sheet](brand/sprites.webp) in place of the roster request and 40–48 initial sprite requests. Verified all 90 tiles against the sources, a full rotation, and pause and resume. In three cold loads per layout in local Chrome at 4 Mbps and 80 ms latency, median page load fell from 2.04 to 1.78 seconds at 390 px and from 2.14 to 1.78 seconds at 1440 px. Both versions averaged 60 FPS in short samples.

- [x] **Floating sprites, local** — The [game picker](brand/float.js) cycles through all 90 playback sprites. The group rises together and each character bobs independently. On phones, larger, brighter sprites use the extra room around the logo while the banners and Play buttons keep their size. Players can pause the motion. It starts paused for reduced motion and pauses in hidden tabs. Checked the full rotation, pause and resume in Chrome. The [Sun Wukong mural](brand/mural.css) remains the static link preview.

- [x] **Game picker** — The [local homepage](http://127.0.0.1:4173/) gives Team Draft and Gauntlet equal space. The cards feature Sun Wukong, Athena and Zeus for Team Draft and Captain Hook, Cthulhu and Dracula for Gauntlet. Both modes have distinct canonical URLs, sharing images and entries alongside the homepage in the sitemap. Verified the packaged navigation, drafting and pack opening at 320, 390 and 1280 px.

- [x] **Crest and Wildcard, local** — [Team Draft](http://127.0.0.1:4173/team-draft) and [Gauntlet](http://127.0.0.1:4173/gauntlet) use the [approved logo, icons and pack](art/README.md#visual-standards), a shared Crest stylesheet and matching share images. Checked headers at eight widths from 320 to 1512 px, both help dialogs, drafting and removing a pick, pack opening and recruit selection. Syntax checks and 144 tests passed.

- [x] **Crest logo studies, local only** — [Compare the five marks at two sizes](studies/crest-logos/comparison.png). The [standalone SVGs](studies/crest-logos/) use outlined Bangers lettering. Option 05 wraps Undertow’s tentacle around the O. All five passed SVG validation and Chrome export checks. Option 03 was selected and revised to show both card corners.

- [x] **Dark variations, local only** — [Compare the current logo and five alternatives](http://127.0.0.1:4173/outscale/studies/#dark/brand). Crest, Ember, Moonrise, Undertow and Guild keep the current layout and vary the branding, typography and palette. Checked both games at 320, 390 and 1440 px, drafting, opening packs, selecting a recruit and resetting temporary saves. Syntax checks and 143 tests passed. Crest was selected.

- [x] **Five interface studies, local only** — Run `npm run dev` and open the [comparison gallery](http://127.0.0.1:4173/outscale/studies/#all/draft/wide). Sunday Ink, Kraken Quest, Gilded Deck, Arena and Tide Atlas use the same December 27, 2026 games. Compare Team Draft, Shop, Gauntlet and Open pack at desktop and phone sizes. Each preview uses temporary saves. Chrome checks covered 320, 390 and 1440 px, drafting, switching games, opening a pack and selecting a recruit. Syntax checks and 143 tests passed. The [studies](studies/) stay out of Pages. A full review of later gameplay screens remains open.

- [x] **Search and branding, local** — Both commercial games use the [Kraken card icon and Wildcard logo](art/README.md#visual-standards), stable titles, descriptions, canonical URLs and individual share images. The [sitemap](sitemap.xml) lists the homepage and both daily games. Original games and draft redirects request no indexing and keep their routes. Chrome checks covered widths from 320 to 1512 px, help, picking, switching modes, opening a pack and the original game links. Checked the packaged Pages files and parsed the sitemap. Syntax checks and all 141 tests passed.
- [ ] **Search launch** — After publishing, verify the live icons, sitemap and Cloudflare robots response. Follow the [Search Console and directory checklist](discovery.md). Check the three indexed URLs, search descriptions and queries before submitting to daily game directories.

- [x] **Loading and rendering** — Both modes use [responsive art](art/README.md#responsive-artwork) and shared cache URLs. The shop loads nearby portraits first and keeps the cards mounted. Opening a pack reuses its preview. Gauntlet paints each verdict once and keeps the 1.2-second hold. The existing editions, saves and scores are unchanged.
  - **Local comparison** — Three cold Chrome runs per mode on December 25, 2026 challenges, 390 × 844 CSS pixels, 3× density, 4× CPU slowdown, 80 ms latency and 4.8 Mbps. Served gzip locally with external fonts blocked. Median largest contentful paint went from 4.89 to 2.26 seconds for [Relics 5](http://127.0.0.1:4173/?v=relics-5&day=2026-12-25) and 2.32 to 2.02 seconds for [Legends 2](http://127.0.0.1:4173/gauntlet?v=legends-2&day=2026-12-25). Initial resource bodies excluding HTML went from 3.72 to 0.94 MB and 1.31 to 0.85 MB respectively. Scrolling brings in the rest of the shop. Through Start, Gauntlet went from 2.48 to 1.76 MB.
  - **Verification** — Syntax checks and 136 tests passed. Compared screenshots and played through both modes at 320, 390 and 1512 px. Checked sorting, drag and drop, budget refunds, scouting, all six packs, five fights, reduced motion, results, saves and older challenge routes. On a cache-enabled local server, 19 shared resources transferred zero bytes on a mode switch. Recheck on physical phones with production caching and fonts after deployment.

- [ ] **Gauntlet opening (deferred)** — Try replacing the first two packs with one five-card booster. Players see all five cards before choosing two recruits for the first fight. Keep six recruits per run and two uses per recruit.
- [x] **Shop item trial** — [Four relics](balance/relics.md) tested at $1 and $2. Rotating $2 offers added competitive teams on 252 of 504 dates. All 504 retained an all-green maximum and a competitive unequipped team. Tides 2 stays frozen.
- [x] **Team Draft shop** — Relic practice uses the original draft UI and playback. Shop source labels use at most two lines, with full sources on the revealed cards. Checked the December 25 Hydra shop at 320, 390 and 1512 px and all twelve relics in Chrome.
- [x] **Relics 2 calendar** — [Play locally](http://127.0.0.1:4173/outscale/relics/?v=relics-2) · [Balance report and checks](balance/relics-v2.md). All 504 shops offer two of 12 relics. Each opens an exclusive competitive team. Unequipped teams compete every day. An equipped lineup reaches the maximum on 249 dates, including 47 ties with an unequipped team.
- [x] **Three-relic layout B** — [Play locally](http://127.0.0.1:4173/?v=relics-3&day=2026-12-23) · [Desktop rail and phone detail](previews/relics-b.png) · [Compare A–F](http://127.0.0.1:4173/outscale/relics/layouts.html#b). The [12 practice shops](balance/relics-v3.json) cycle through all encounter variants. Each has three competitive offers, a competitive unequipped team and a one-item limit. Desktop uses a right rail and phones use a sticky row. Both share the [12 illustrations](relics/art.svg) with the detail cards. Checked outside dismissal, phase selection, equipment changes and refunds in Chrome at 320, 390 and 1400 px. Relics 2 retains its two-offer calendar.
- [x] **Relics 4 calendar** — [Try Ariadne’s Thread](https://playoutscale.com/?v=relics-4&day=2026-12-29) · [Matched comparison and audit](balance/relics-v4.md). Removed phase locks on Wings, Thread and Hide. Sol verified all 504 three-offer shops. Ariadne’s Thread costs $1 for +1 Tactics. A competitive unequipped team exists every day. Equipment reaches the maximum on 184 dates, including 55 ties.
- [x] **Relics 4 launch** — The homepage uses layout B on desktop and phones. Each browser saves the opening, active phase, lineup, relic, wearer and lock status by version and date. Verified all 1,512 offers and tested desktop-to-phone challenges with separate saves.
- [ ] **Relic playtest** — Check whether players skip equipment, buy the Stone on sight or can anticipate the Thread’s best phase. Compare boss frequency, opportunities for weaker items and the share of equipped optima on the next rotation. Revisit Hide versus Armor at the same price.
- [x] **More characters** — Integrated 18 recruits in [Relics 5 and Legends 2](balance/relics-v5.md). Both local defaults use the same [90 recruits by price](balance/expansion-comparison.md).
  - **[90-recruit balance trial](balance/expansion.md)** — The [third ratings proposal](balance/expansion-v3.json) passed all 504 Team Draft shops and 28 Gauntlet days offline. Every recruit appeared on a first-year all-green maximum and fought on a five-win route. See the [Relics 5 audit](balance/relics-v5.md) for the new calendar with relics.
  - **Expansion portraits and card backs · 18 of 18** — [All portraits and sprites by price](previews/expansion-cast.png) · [Card backs](gauntlet/stories.json) · [Sources and prompts](art/expansion-prompts.json). Reviewed the printed portraits without names at [320](previews/expansion-all-320.png), [390](previews/expansion-all-390.png) and [1512](previews/expansion-all-1512.png) pixels. Player recognition and release review remain open.
  - **Expansion sprites · 18 of 18** — [All 18 on the Hydra pier](previews/expansion-sprites.png) and [comparisons at teammate size](previews/expansion-sprite-pairs.png). The [static PNGs](art/sprites/) match the trial IDs. Compared all 18 with the finished portraits. At playback size Jekyll and Hyde share a hunched figure with a green flask. [Art notes](art/expansion.md) and [shared effects](harbor-playback.js) accompany the files. The Pages workflow includes all 18 portraits and sprites.
  - **[Gauntlet offer rotation](balance/gauntlet-distribution.md)** — Legends 2 uses the [revised 28 days](gauntlet/legends-2.json). Each recruit appears 4–9 times with no consecutive days. The Genie fell from 17 offers to 9 and the Tortoise rose from 1 to 4. Keep Legends 1 frozen.
  - **Final pack variety (deferred)** — Only 10 of the 90 recruits qualify for the last pack. In a future roster expansion, consider $6–$7 recruits whose passives can help on debut against Fenrir, Cthulhu or both. Recheck how often each recruit appears across the 28-day rotation.
  - **Playtest prices for the 18 new recruits**
    - **$2** — Albert Einstein, the Tortoise (Aesop’s *The Tortoise and the Hare* — high Defense and low Speed)
    - **$3** — Aladdin, Alexander the Great, Captain Ahab, Spartacus, the Tooth Fairy
    - **$4** — Bigfoot, Dr. Jekyll & Mr. Hyde (one recruit)
    - **$5** — Gilgamesh, Jack Frost, the Mummy, Werewolf
    - **$6** — Apollo, Baba Yaga, Heimdall
    - **$7** — Ares, the Genie
  - The [same-price comparisons](balance/expansion.md) revisit the [earlier roster review](roster-review.md#replacement-trials). The playtest uses the Bluff Creek giant, King Lycaon and the mummy from Conan Doyle’s *Lot No. 249*.
- [ ] **Live Battle** — Build the mode using the existing Live Battle plan.
- [ ] **Player check** — Show one unstamped panel at a time and ask players what happened. To see the motion, lock a lineup in a fresh [December 23 Kraken draft](http://127.0.0.1:4173/?day=2026-12-23&v=tides-2) and watch the wave before the score appears. Compare the [December 24 Fenrir draft](http://127.0.0.1:4173/?day=2026-12-24&v=tides-2) for the chains. The [timing tests](harbor-battle.test.mjs), syntax checks and full suite passed. Checked unstamped frames for all four bosses and playback controls in Chrome at phone and desktop widths.

- [x] **Cloudflare Pages migration** — The [GitHub Actions workflow](../.github/workflows/pages.yml) tests and publishes `_site` to the `outscale` Pages project on pushes to `main`, Monday refreshes and manual runs on `main`. It precomputes 120 days of puzzles. The workflow uses the repository variable `CLOUDFLARE_ACCOUNT_ID` and secret `CLOUDFLARE_API_TOKEN` with Cloudflare Pages Edit access.
  - Keep `https://playoutscale.com` and the existing save keys. Cloudflare redirects HTTP and `www` to that address with the full path and query string. The previous GitHub Pages deployment still redirects old `nick-kann.github.io/outscale/` links.
  - [First deployment](https://github.com/nick-kann/outscale/actions/runs/52038102489) — All 134 tests passed. Verified Team Draft and Gauntlet save restoration on the preview, both shared challenges, `?og` and a numeric draft link. All 25 checks of routes, files and exclusions passed on the preview and live domain. Keep the root [404 page](404.html) so missing files return 404 instead of the homepage.

- [x] **Cookieless PostHog analytics** — Commercial Team Draft and Gauntlet share a [Privacy footer](analytics.js) without a prompt. Respect prior refusals, Global Privacy Control and Do Not Track. Remove legacy tracking IDs on load and persist only an opt-out. Leave game saves untouched. Only `https://playoutscale.com` sends events. Exclude original games, practice shops, full URLs, invitation codes and encoded teams and runs.
  - Keep [cookieless tracking](https://posthog.com/tutorials/cookieless-tracking) enabled in PostHog US, with New York time, autocapture and replay off. The event must carry both `$posthog_cookieless` as its distinct ID and `$cookieless_mode: true` in properties. PostHog uses the request IP, user agent and host for a daily ID, then strips the IP and user agent. Check ingestion with a synthetic `integration_check` event excluded from reports. An HTTP 200 alone is insufficient.
  - Count a first pick as a start and a lock or fifth fight as a finish. Daily players are estimates. Deduplicate renders in memory, count successful copies and native shares, and treat challenge opens as page loads. Daily IDs cannot measure unique weekly players, cross-day retention or who referred whom. Use playtests for the [growth experiment](growth.md#two-weeks-to-decide-what-to-build).
  - **Where players come from** groups first-pick player-days by the earliest observed source that day across both modes. Send only fixed labels on opens and first picks. Recognized `utm_source` tags such as [Reddit](https://playoutscale.com/?utm_source=reddit) take priority over the referring site. Direct / unknown includes apps that hide referrers. Older events without a label are unrecorded. Never forward a referring URL, path, search term or arbitrary campaign value.
  - Run [analytics tests](analytics.test.mjs) and open the [local draft](http://127.0.0.1:4173/team-draft?analytics-preview) or [local Gauntlet](http://127.0.0.1:4173/gauntlet?analytics-preview) to test the shared opt-out without sending data.

## Decisions to carry forward

| Status | Decision |
| --- | --- |
| Chosen | Use **OUTSCALE** in all caps for the commercial game. Use lowercase `outscale` in paths and technical identifiers. Keep the original Marvel/DC game available for fun and separate from the commercial game. |
| Chosen | Reuse the playing-card feel, price frames, wordmark, three-column mobile shop and familiar mechanics. Keep Team Draft and Gauntlet accessible from the mode switcher. Power Matchup stays archived. |
| Chosen | Keep the original Team Draft layout and [shared styles](../src/shared/styles.css). Show five cards per row at 1120–1339 CSS pixels and six from 1340 upward. Keep the existing playback and results widths. On desktop, put phase assignments left of the shop and pin the budget and phase controls at the top. On phones, show the active briefing and one sticky bottom row with 20–25px stat icons above their gold weight dots. Keep boss art in the background, stat icons with gold weight dots, drag-and-drop and gray shading on unaffordable cards. Sort the shop by ascending price on entry. Keep saved picks tied to the ordered shop for that date and version. |
| Chosen | Follow the original Motion Comic timing. Stamp each outcome and score inside the [Kraken scene](harbor-playback.js) before moving on. Use the [native 320 × 180 coastline](harbor-coast.js) and [limited-palette sprites](art/harbor/) with smoothing disabled. Robin Hood fires a feathered arrow. Phase 2 fights an arm at the dock. In Phase 3 a flare draws the Kraken into moonlit open water. A clear draws it to the horizon, a partial leaves it offshore and a failure lets it reach the pier. Reserve the chains for Fenrir. Keep sprites in playback. Use portrait buttons in stacked phase panels. On desktop and phones, open one Gauntlet-style card with the ratings and score calculation inside the same frame. Lock once per challenge. Omit replay, retry and the full roster ratings list. |
| Chosen | **Row C** uses Art Deco shapes, distinct expressions, individual palettes and story-specific backgrounds with Row 5's print finish. Use AI-assisted original art to keep costs down. The earlier search for five free alternatives per character is closed. |
| Chosen | Both modes use the [six stats](stats.md) and [shared icons](../src/shared/stat-icons.js). Team Draft shows static weight dots and reveals ratings at lock-in. Gauntlet reveals ratings after recruitment. |
| Chosen | Reserve Cthulhu exclusively for an eldritch boss encounter. Archangel Michael is a $7 recruit. |
| Proposed | The [ten additional characters and sample prices](README.md#proposed-first-shop), Dracula at $5 and the Kraken as first boss. The prototype benchmark covers these sample prices. The existing sheets show Dracula at $6. |
| Chosen | Host on Cloudflare Pages at `playoutscale.com` and deploy through GitHub Actions. |
| Open | Commercial name and asset clearance, which features to sell and what to charge. |

## 1. From portraits to an 18-card shop

- [x] Compare five art styles, ink hybrids and palette variations. Select Row C and document the [generation brief](art/README.md#reusable-prompt-for-a-new-character).
- [x] Create nine reference portraits. The gallery IDs are `wukong`, `zeus`, `anubis`, `dracula`, `medusa`, `hercules`, `holmes`, `santa` and `red`. Use `art/generated/scene-<id>.webp`. The other prefixes are studies. The pixel portraits are not the required playback sprites.
- [x] Record [roster criteria and growth targets](README.md#roster-growth). Proposal 2 removes Red from the active pool, keeps her art in the studies and proposes 18 first-shop cards plus two groups of nine for rotation.
- [x] Expand to 72 candidates in proposal 3. The 36 additions bring the totals to 32 cheap, 24 mid and 16 top-tier.
- [x] Settle the initial cast in proposal 4. The Little Mermaid replaces Pinocchio, the Sandman replaces William Tell, Rapunzel replaces Jack, Hannibal Barca replaces Hattori Hanzo and the Snow Queen ($5) replaces Mr. Hyde ($4). The tier counts and first 18 are unchanged.
- [x] Replace Cthulhu in the recruit pool with Archangel Michael in proposal 5. Keep the first 18 unchanged. The [proposal 4 snapshot](balance/roster-v4.json) preserves the historical rating experiments.
- [x] Check Houdini at $2 beside the eight retained portraits at phone size before extending the set to 18. Reference [the gallery markup](index.html) and [shared card styles](../src/shared/styles.css). Apply [the print layers](gallery.css) once via `.printed`. The gallery's fixed 1,920-pixel width is for exports. Keep that width out of the phone preview.
- [x] Verify three columns on phones, a usable desktop grid, legible faces and prices, full names and no horizontal scrolling. Check that the dots still read as print at card size. Capture desktop and phone previews.
- [x] Extend to 18 once the cast is settled. Review the first new portrait at phone size before producing the other nine. Use the revised [Anubis](art/generated/scene-anubis.webp) as the detail benchmark. Preserve facial structure, distinctive props and an imposing silhouette. Avoid repeated faces, generic sunbursts and sparse logo-like figures.
- [x] Review [all 72 recruits](roster-review.md) for recognizable abilities, competing uses and similarly priced alternatives. The review records the earlier proposal 5 decisions.
- [x] Choose [proposal 6](roster-v6.md) and test the eight new profiles, two price reductions and the roles of the twelve $2 recruits. Keep Sun Tzu and Billy the Kid at $3.
- [x] Compare [eight premium price combinations](balance/premium.md) across 485 dates. Use seven $6 recruits and nine $7 recruits for the next playtest.
- [ ] Run the [recognition and first-pick playtest](README.md#next-playtest). Record the shop version, participant count, who people recognized without labels, who they wanted to draft and whether they wanted another challenge. Keep observed player behavior separate from solver results.

### Portrait review

- [x] Revised Cerberus, Minotaur, Odysseus, Beowulf and Tinker Bell for recognition at card size. Compared the [five revisions](art/action-prompts.json) with their originals at 83, 107 and 153 CSS pixels. Checked the three-column shops for May 10, 11, 13 and 16, 2028 in Chrome. Blackbeard keeps his original action portrait.
- [x] Revised [Cyclops](art/generated/action-cyclops.webp) for Team Draft and Gauntlet. Turquoise singles out his eye against the blue stone and sienna skin. Checked the [Hydra shop](http://127.0.0.1:4173/?v=tides-2&day=2028-05-12) at 320, 390 and 1512 CSS pixels.
- [x] Rework the [Kraken banner](previews/kraken-banner.png) as a maritime woodblock print. A blood moon frames the Kraken as one arm curls around a ship. Checked title clearance and the crop in Chrome at 320, 390 and 1512 CSS pixels.
- [x] Inspect all 18 portraits at full size. Correct Robin’s bow grip and give Houdini two closed cuffs joined by a continuous chain.
- [x] Break up the row of upward-looking faces. Blackbeard signals a broadside, Tesla tunes a sparking coil and Arthur draws the sword from the stone. Hercules lifts a slab overhead. Keep the original Row C study and use the [revised composition guide](art/README.md#what-makes-a-row-c-card) for future batches.
- [x] Verify the portraits in price order. The shop now keeps names visible and offers one-tap sorting by ascending price, descending price or name. Checked all 18 printed portraits in Chrome at [390 px](previews/portraits-phone.png) and [1512 px](previews/portraits-desktop.png). Both rosters use the six new files.
- [ ] During the recognition playtest, ask what each recruit is doing before revealing names. Check whether players identify Blackbeard at full length and understand Tesla’s equipment at phone size.

## 2. First playable Team Draft

The [playable page](../index.html) uses [its own scoring and solver](harbor.js) and [draft controls](shop.js). The historical gallery remains in `index.html`. An earlier exploratory Dracula draft used a different cast. Its score and lineups do not establish balance for this shop.

- [x] Define the [six stats](stats.md) and group all 72 recruits into mission comparisons.
- [x] Rate all 72 and run [matched and regenerated calendar tests](balance/README.md), the Intelligence and Tactics comparison, and exhaustive checks against the public scorer.
- [x] Check that Pied Piper, Florence Nightingale, Amelia Earhart, Joan of Arc, Tin Woodman, Beowulf and Pegasus each have a competitive use against a similarly priced alternative without relying on a finale bonus.
- [x] Build one fixed, independently versioned [Team Draft](../docs/team-draft.md). Reference [scoring and solver](../src/team-draft/team.js) and [draft controls and saves](../src/team-draft/draft.js). Check imports for dependencies on the superhero roster, art and encounters before reusing code.
- [x] Use an 18-card shop with eight $2–$3, six $4–$5 and four $6–$7 cards. Preserve the shared $12–$14 budget, underspending, two openings, three phases, hidden ratings until lock-in and 15/45 ceilings.
- [x] Try the [Kraken encounter](stats.md#kraken-example) with the first 18, v7 ratings and $14. Provide original boss art, a distinct bitmap sprite for every recruit and an appropriate shared playback effect. Review [Motion Comic guidance](../docs/roadmap.md#motion-comic-playback).
- [x] Verify drafting, moving, removing, locking, playback, results and spoiler-free sharing. Use separate save keys, seed identities and challenge URLs. Confirm that at least one best lineup clears every phase and that old OUTSCALE links still work.

## 3. Daily play and Gauntlet

- [x] Add Cthulhu, Hydra and Fenrir alongside the Kraken. Keep bosses outside the recruit pool and rotate all 12 encounter variants.
- [x] Publish 72 portraits, sprites and six-stat profiles on the homepage. Check the four bosses at 320, 390 and 1512 CSS pixels and round-trip their shared results.
- [x] Combine rotation with screening over a full year and holdout. Verify weekly coverage, repeats and all-green optima across the [calendar](balance/tides.md).
- [ ] Recheck Anubis and Hades across more mission types. Monitor Peter Pan and Tesla for high forced-pick rates. See [individual results](balance/recruits.md).
- [x] Test the OG five-fight rules against the 72 recruits and verify one board for each [Tides finale](balance/gauntlet.md).
- [x] Adapt [Gauntlet](../docs/gauntlet-v3.md#handoff) with six recruits across five fights, limited uses, visible boss rules and exact ratings after recruitment. Verify every opening pick has a sweep route.
- [ ] Test return play and shared challenges with existing players and newcomers. The [two-week growth experiment](growth.md#two-weeks-to-decide-what-to-build) tracks who finishes a friend's draft and who initiates the next one. Use those results to decide whether to invest in a larger roster.

## 4. Commercial release decisions

- [ ] Review source versions, visual rights, credits and the working name. See [name and site notes](README.md#keep-the-projects-separate). Keep Marvel/DC assets, characters and promotional material out of this build.
- [x] Serve Tides from the site root and keep original Team Draft under `?og`. Preserve the earlier routes and saves.
- [ ] Test demand for optional purchases while keeping the shared daily competition free and fair. Ideas include a founder cosmetic pack, custom challenges, practice and archive access. No payment integration or pricing is settled.

## Verification and handoff

For code changes run `npm run check` and `npm test` from the root. The [package scripts](../package.json) cover both games. Check the UI using the [browser preview workflow](../docs/ui.md#previewing). For scoring work, compare the optimized solver with exhaustive `scoreTeam` calls for both openings and record measured results under this directory. Version changes to shops, stats, prices, bosses, phases or scoring independently of published puzzles.

For Relics 5, Relics 4, Tides and all three Kraken versions, run `node --test outscale/*.test.mjs` from the root. The [exhaustive comparison](balance/README.md#playable-kraken-check) covers both openings. Keep the ordered IDs in proposal 5 stable for saved teams. Version any future shop independently.

Check the [shared stat icons](../src/shared/stat-icons.js) in Team Draft phase labels, Gauntlet banners and target tiles. At phone size, the Combat sword should have a continuous blade outline from the tip to the crossguard. Keep the same sword for Skill on older challenges.

The earlier results and playback update passed all 84 public tests, the syntax checks and four prototype tests. Replayed Mulan alone on Fortify the fleet, confirmed a partial success at 9/15 and two unassigned phases, and checked the expanded calculation. Also checked an all-clear lineup, shared scores, a backup pick and reduced motion. Chrome at 320, 390, 521, 701, 768, 980 and 1280 CSS pixels showed no horizontal scrolling. Checked the Kraken background, the sticky controls and simulated desktop drops onto tabs, phase panels and the shop. The phone run exercised hiding names, switching approaches, moving and refunding recruits, budget enforcement, reload, lock, phase panels, inspection, copying a result with a simulated clipboard, loading the link and reduced motion. Checked all three finale outcomes in Chrome and verified that individual portrait buttons still expand after removing the replay, retry and full ratings controls.

**Challenge links** — Team Draft shares the version and encoded team, plus the date for Relics and Tides. Equipped teams append `~` and two letters for the relic and wearer, indexed from `a` in the frozen catalog and ordered shop. Gauntlet shares the date, version and encoded run. Old `stats=1` links resume a separate preview save if one exists. New links use the standard daily save. The homepage still accepts old `?prototype` links and removes the flag without changing the challenge.

Keep priorities and completion status in the [Devlog and backlog](#devlog-and-backlog). When handing off, record what changed, how to reproduce it, checks run and any open decisions. Keep the [shop proposal](README.md) and [art guide](art/README.md) as the detailed references for their respective topics.
