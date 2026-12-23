# OUTSCALE prototype roadmap and agent handoff

## Start here

**Unlisted preview** — [Play the prototype](https://playoutscale.com/?prototype). Pages ships the playable shop, its assets and all three challenge versions. Keep prototype links out of default navigation. The flag provides no access control.

**Current milestone — six-stat Kraken draft.** Run `npm run dev` from the root and open the [local shop](http://127.0.0.1:4173/prototypes/outscale/shop.html). The fixed `harbor-3` challenge uses the first 18 of the [72 recruits](balance/combat.md#ratings), [v7 ratings](ratings-v7.json) and a shared $14 budget. [Phone briefing](previews/phone.webp) · [Phone shop](previews/phone-shop.webp) · [Desktop](previews/desktop.webp) · [Mission playback](previews/playback.webp) · [Arrow](previews/arrow.webp) · [Finale](previews/finale.webp) · [Results](previews/results.webp) · [Expanded card](previews/card.webp).

**Combat replaces Skill.** Read the [balance results](balance/combat.md). Keep [harbor-2](shop.html?v=harbor-2) on v6 and [harbor-1](shop.html?v=harbor-1) on v5. Each version owns its missions, links and saves.

**Current roster for rotation** — [Proposal 6](roster-v6.md) keeps all 18 playable recruits and replaces eight future cards. [V8 ratings](ratings-v8.json) are for offline use with [roster-v6.json](roster-v6.json) and the v7 encounters. All 485 regenerated shops passed the [balance checks](balance/proposal6.md). Keep all three playable versions on proposal 5.

**Working prices for the next playtest** — Use the [72-character price list](roster-v6.md#the-72-by-price). Apply the `anubis+ra` variant from the [premium experiment](balance/premium.md) to proposal 6. Anubis and Ra cost $6 and Grim Reaper stays at $7. The [trial file](prices-v7.json) contains all three discounts, so applying it in full would give the wrong split.

**Next task if asked to continue** — Run the [hidden-rating comparisons](roster-v6.md#first-playtest) with players before expanding the portrait set. Check whether the cheaper specialists make sense as teammates. In parallel with playtesting, review the missions where Gingerbread Man, Mowgli and Tinker Bell rarely lead. Check how often players expect terrain or equipment to change scoring.

**Playtest follow-up** — Run the [recognition and first-pick playtest](README.md#next-playtest) to check those predictions. Check whether players can explain Combat versus Power, discover stat help and recognize sprites on deck. Keep player feedback separate from solver results. Check whether players find the Reaper worth $7. Review which missions let a $2 specialist clear a phase alone on a $6 + $6 + $2 team.

1. Read [the repository guide](../../AGENTS.md), [the proposed shop](README.md#proposed-first-shop), [the stat guide](stats.md) and [the visual standards and examples](art/README.md#visual-standards).
2. Run `git status --short` from the repository root. Keep unrelated edits intact. All prototype implementation, assets, tests and notes belong under `prototypes/outscale/`.
3. To compare the original style studies, open the [palette study](http://127.0.0.1:4173/prototypes/outscale/index.html?study=palette). Scroll to **Row C**. The [saved sheet](outscale-palette.jpg) and [detail view](outscale-palette-detail.jpg) work without the server. The default gallery opens the first experiment.
4. Check the user's latest request against the decisions below. Update this section and check off completed milestones as work lands.

## Decisions to carry forward

| Status | Decision |
| --- | --- |
| Chosen | Use **OUTSCALE** in all caps for the commercial game. Use lowercase `outscale` in paths and technical identifiers. Keep the original Marvel/DC game available for fun and separate from the commercial prototype. |
| Chosen | Reuse the playing-card feel, price frames, wordmark, three-column mobile shop and familiar mechanics. Team Draft comes first, then Gauntlet. Power Matchup stays archived. |
| Chosen | Keep the original Team Draft layout and [shared styles](../../src/shared/styles.css). Show five cards per row at 1120–1339 CSS pixels and six from 1340 upward. Keep the existing playback and results widths. On desktop, put phase assignments left of the shop and pin the budget and phase controls at the top. On phones, show the active briefing and one sticky bottom row. Keep boss art in the background, stat icons with gold weight dots, drag-and-drop and gray shading on unaffordable cards. Sort the shop by ascending price on entry. Keep saved pick IDs tied to proposal order. |
| Chosen | Follow the original Motion Comic timing. Stamp each outcome and score inside the [Kraken scene](harbor-playback.js) before moving on. Use the [native 320 × 180 coastline](harbor-coast.js) and [limited-palette sprites](art/harbor/) with smoothing disabled. Robin Hood fires a feathered arrow. Phase 2 fights an arm at the dock. In Phase 3 a flare draws the Kraken into moonlit open water. A clear secures two chains, a partial one and a failure none. Keep sprites in playback. Use portrait buttons in stacked phase panels and expand the full shop card and score calculation inline. Lock once per challenge. Omit replay, retry and the full roster ratings list. |
| Chosen | **Row C** uses Art Deco shapes, distinct expressions, individual palettes and story-specific backgrounds with Row 5's print finish. Use AI-assisted original art to keep costs down. The earlier search for five free alternatives per character is closed. |
| Playable harbor-3 | Use [Power, Speed, Defense, Combat, Intelligence and Tactics](stats.md). Show two or three weighted stats per phase. Reveal ratings after lock-in. |
| Chosen | Reserve Cthulhu exclusively for an eldritch boss encounter. Archangel Michael is a $7 recruit. |
| Proposed | The [ten additional characters and sample prices](README.md#proposed-first-shop), Dracula at $5 and the Kraken as first boss. The prototype benchmark covers these sample prices. The existing sheets show Dracula at $6. |
| Open | Commercial name and asset clearance, launch host, domain migration, which features to sell and what to charge. The unlisted preview uses the existing domain. |

## 1. From portraits to an 18-card shop

- [x] Compare five art styles, ink hybrids and palette variations. Select Row C and document the [generation brief](art/README.md#reusable-prompt-for-a-new-character).
- [x] Create nine reference portraits. The gallery IDs are `wukong`, `zeus`, `anubis`, `dracula`, `medusa`, `hercules`, `holmes`, `santa` and `red`. Use `art/generated/scene-<id>.webp`. The other prefixes are studies. The pixel portraits are not the required playback sprites.
- [x] Record [roster criteria and growth targets](README.md#roster-growth). Proposal 2 removes Red from the active pool, keeps her art in the studies and proposes 18 first-shop cards plus two groups of nine for rotation.
- [x] Expand to 72 candidates in proposal 3. The 36 additions bring the totals to 32 cheap, 24 mid and 16 top-tier.
- [x] Settle the initial cast in proposal 4. The Little Mermaid replaces Pinocchio, the Sandman replaces William Tell, Rapunzel replaces Jack, Hannibal Barca replaces Hattori Hanzo and the Snow Queen ($5) replaces Mr. Hyde ($4). The tier counts and first 18 are unchanged.
- [x] Replace Cthulhu in the recruit pool with Archangel Michael in proposal 5. Keep the first 18 unchanged. The [proposal 4 snapshot](balance/roster-v4.json) preserves the historical rating experiments.
- [x] Check Houdini at $2 beside the eight retained portraits at phone size before extending the set to 18. Reference [the gallery markup](index.html) and [shared card styles](../../src/shared/styles.css). Apply [the print layers](gallery.css) once via `.printed`. The gallery's fixed 1,920-pixel width is for exports. Keep that width out of the phone preview.
- [x] Verify three columns on phones, a usable desktop grid, legible faces and prices, full names and no horizontal scrolling. Check that the dots still read as print at card size. Capture desktop and phone previews.
- [x] Extend to 18 once the cast is settled. Review the first new portrait at phone size before producing the other nine. Use the revised [Anubis](art/generated/scene-anubis.webp) as the detail benchmark. Preserve facial structure, distinctive props and an imposing silhouette. Avoid repeated faces, generic sunbursts and sparse logo-like figures.
- [x] Review [all 72 recruits](roster-review.md) for recognizable abilities, competing uses and similarly priced alternatives. The review records the earlier proposal 5 decisions.
- [x] Choose [proposal 6](roster-v6.md) and test the eight new profiles, two price reductions and the roles of the twelve $2 recruits. Keep Sun Tzu and Billy the Kid at $3.
- [x] Compare [eight premium price combinations](balance/premium.md) across 485 dates. Use seven $6 recruits and nine $7 recruits for the next playtest.
- [ ] Run the [recognition and first-pick playtest](README.md#next-playtest). Record the shop version, participant count, who people recognized without labels, who they wanted to draft and whether they wanted another challenge. Keep observed player behavior separate from solver results.

### Future portrait review

- [ ] Inspect all 18 shop portraits at full size for AI drawing errors, especially hands, grips and how props fit together. Start with [Robin Hood](art/generated/scene-robin.webp) and correct the orientation of his hand on the bow. Check [Harry Houdini](art/generated/scene-houdini.webp) wrist by wrist so the cuffs close around his wrists and the chain connects them plausibly.
- [ ] Review the [shop grid](previews/desktop.webp) as a set. Flag repeated head-and-shoulders poses, especially characters looking up and to the right. Keep the [Row C print style](art/README.md#what-makes-a-row-c-card) while mixing close-ups, waist-up scenes and full-body action. Vary the camera angle, gaze and silhouette.
- [ ] Try [Blackbeard](art/generated/scene-blackbeard.webp) in a full-body shot on his ship’s deck signaling a broadside, and [Nikola Tesla](art/generated/scene-tesla.webp) adjusting a coil as a spark jumps between electrodes. Check that the character and action still read at phone and desktop card sizes with names hidden.

## 2. First playable Team Draft

The [playable page](shop.html) uses [its own scoring and solver](harbor.js) and [draft controls](shop.js). The historical gallery remains in `index.html`. An earlier exploratory Dracula draft used a different cast. Its score and lineups do not establish balance for this shop.

- [x] Define the [six stats](stats.md) and group all 72 recruits into mission comparisons.
- [x] Rate all 72 and run [matched and regenerated calendar tests](balance/README.md), the Intelligence and Tactics comparison, and exhaustive checks against the public scorer.
- [x] Check that Pied Piper, Florence Nightingale, Amelia Earhart, Joan of Arc, Tin Woodman, Beowulf and Pegasus each have a competitive use against a similarly priced alternative without relying on a finale bonus.
- [x] Build one fixed, independently versioned [Team Draft](../../docs/team-draft.md). Reference [scoring and solver](../../src/team-draft/team.js) and [draft controls and saves](../../src/team-draft/draft.js). Check imports for dependencies on the superhero roster, art and encounters before reusing code.
- [x] Use an 18-card shop with eight $2–$3, six $4–$5 and four $6–$7 cards. Preserve the shared $12–$14 budget, underspending, two openings, three phases, hidden ratings until lock-in and 15/45 ceilings.
- [x] Try the [Kraken encounter](stats.md#kraken-example) with the first 18, v7 ratings and $14. Provide original boss art, a distinct bitmap sprite for every recruit and an appropriate shared playback effect. Review [Motion Comic guidance](../../docs/roadmap.md#motion-comic-playback).
- [x] Verify drafting, moving, removing, locking, playback, results and spoiler-free sharing. Use separate save keys, seed identities and challenge URLs. Confirm that at least one best lineup clears every phase and that old OUTSCALE links still work.

## 3. Daily play and Gauntlet

- [ ] Design Cthulhu’s eldritch encounter. Keep Cthulhu out of every shop. Michael remains eligible in all twelve benchmark scenarios.
- [ ] Implement [daily rotation](README.md#daily-shop-rotation) once the first draft is fun. Keep 8/6/4 slots and boss exclusion fixed. Prefer 0–2 repeats, avoid three-day streaks and aim for full coverage each week. Preserve the New York rollover and deterministic replay.
- [ ] Combine rotation with shop screening in the playable generator. The offline experiments isolate these two steps. Audit rotation against uniform draws using the [balance workflow](../../docs/balance/workflow.md). Measure exposure by tier, repeat frequency, coverage, forced picks and all-green optima on a full year and a holdout.
- [ ] Recheck Anubis and Hades across more mission types. Monitor Peter Pan and Tesla for high forced-pick rates. See [individual results](balance/recruits.md).
- [ ] Adapt [Gauntlet](../../docs/gauntlet-v3.md#handoff) with six recruits across five fights, limited uses, visible boss rules and exact ratings on recruitment. Verify every opening pick has a sweep route.
- [ ] Test return play and shared challenges with existing players and newcomers. Use those results to decide whether to invest in a larger roster.

## 4. Commercial release decisions

- [ ] Review source versions, visual rights, credits and the working name. See [name and site notes](README.md#keep-the-projects-separate). Keep Marvel/DC assets, characters and promotional material out of this build.
- [ ] Choose a commercial host and test a separate preview. The [Pages workflow](../../.github/workflows/pages.yml) currently ships the unlisted playable shop on the existing domain. Preserve the existing site's routes and saves. Any future move of `playoutscale.com` needs a plan for old links and browser storage.
- [ ] Test demand for optional purchases while keeping the shared daily competition free and fair. Ideas include a founder cosmetic pack, custom challenges, practice and archive access. No payment integration or pricing is settled.

## Verification and handoff

For code changes run `npm run check` and `npm test` from the root. The current [package scripts](../../package.json) cover the main game. Exercise prototype pages separately using the [browser preview workflow](../../docs/ui.md#previewing). For scoring work, compare the optimized solver with exhaustive `scoreTeam` calls for both openings and record measured results under this directory. Version changes to shops, stats, prices, bosses, phases or scoring independently of published puzzles.

For the three Kraken versions and proposal 6, run `node --test prototypes/outscale/harbor.test.mjs prototypes/outscale/proposal6.test.mjs` from the root. The [exhaustive comparison](balance/README.md#playable-kraken-check) covers both openings. Keep the ordered IDs in proposal 5 stable for saved teams. Version any future shop independently.

The Combat release has eight prototype tests. Checked phase tips by mouse, keyboard and simulated touch, the mobile bar at 320–700 CSS pixels, desktop layout up to 1512 pixels and all three versions’ results, saves and share links in Chrome.

The earlier results and playback update passed all 84 public tests, the syntax checks and four prototype tests. Replayed Mulan alone on Fortify the fleet, confirmed a partial success at 9/15 and two unassigned phases, and checked the expanded calculation. Also checked an all-clear lineup, shared scores, a backup pick and reduced motion. Chrome at 320, 390, 521, 701, 768, 980 and 1280 CSS pixels showed no horizontal scrolling. Checked the Kraken background, the sticky controls and simulated desktop drops onto tabs, phase panels and the shop. The commercial prototype adds a sword for Combat and legacy Skill, a light bulb for Intelligence and a legacy-only cross for Support alongside the four [shared icons](../../src/shared/stat-icons.js). The phone run exercised hiding names, switching approaches, moving and refunding recruits, budget enforcement, reload, lock, phase panels, inspection, copying a result with a simulated clipboard, loading the link and reduced motion. Checked all three finale outcomes in Chrome and verified that individual portrait buttons still expand after removing the replay, retry and full ratings controls. Shared results include the prototype flag, version and encoded team.

When handing off, record the next specific task, what changed, how to reproduce it, checks run and any open decisions. Keep the [shop proposal](README.md) and [art guide](art/README.md) as the detailed references for their respective topics.
