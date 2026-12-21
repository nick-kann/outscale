# UI rework: handoff notes

The clean dark comic-book direction applies to Outscale at `index.html`. The original redesign also covered [Power Matchup](archive/power-matchup.md).

## Chosen direction: clean dark comic book

The chosen direction is the clean dark comic-book theme in [styles.css](../src/shared/styles.css). [design/comic-clean.css](../design/comic-clean.css) remains the prototype reference.

What the approved look includes:

- Charcoal page (`#15161c`) with a faint light halftone dot texture, cream text and ink lines (`#f3e9d2`).
- Yellow masthead (`#ffd23f`) with a 4px black bottom border; wordmark in Bangers, red/blue with a black stroke and offset shadow; nav tabs as white boxes with black borders and hard shadows, the active tab blue.
- Bangers only for display text (title, phase names, shop heading, character names, primary button). Nunito for everything else.
- Panels and shop cards: dark `#20222b`, 3px cream borders, hard black offset shadows. The phase being drafted gets a yellow border and red shadow.
- Yellow callouts for the boss label, the budget, the boss rule, and price tags. Red primary button. Blue for the selected approach.

User feedback already applied (keep these):

- No blue backing bars beside portraits; portraits sit on the card color.
- Boss encounter label is level, not tilted. No tilted panels.
- "TEAM DRAFT" title smaller (60px) with a plain dark shadow, not the heavy red one.
- No starburst price tags (hard to read). Prices are simple yellow tags with a thin ink border.
- Overall: cleaner and less overwhelming than the first comic draft.

## Previewing

1. `npm run dev` starts the local preview with caching disabled. When changing shared module exports, update versioned import URLs in Team Draft, its worker and the Gauntlet import map together. Workers load their own dependencies independently of HTML import maps.
2. Start Chrome headless: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --remote-debugging-port=9333 --user-data-dir=/tmp/chrome-ui about:blank`
3. Open `http://127.0.0.1:4173/` for Team Draft or `http://127.0.0.1:4173/gauntlet` for Gauntlet. The reference script `node design/preview-theme.mjs comic-clean` injects the prototype and writes `/tmp/comic-clean-full.png`.

## Current draft layout

- On wide screens, the budget bar keeps three phase buttons in view while players scroll the shop. Each button also accepts dropped cards. On phones, the single-row bottom bar shows the selected phase’s stat icons and weight dots. Switching phases updates the briefing above the shop.
- The phone shop shows three cards per row with 44px draft buttons.
- The budget bar and phase panels use the same boss-tinted borders as the results. The budget has a halftone background, and the active phase has a gold edge.
- Team Draft shows a loading bar from the first paint. It shows measured progress when the browser generates a missing daily shop. Motion Comic sprites load in the background after the shop renders for players with motion enabled.
- The fixed Doomsday bonus draft opens at `/?map=doomsday`. Its results links return directly to the same bonus draft with the sender’s lineup after lock-in.
- On phones, the draft bar sits after the footer and uses the browser's native bottom-sticky positioning. The previous viewport offset caused the bar to jump while scrolling. Verify the toolbar hiding and returning on a physical iPhone.
- Team Draft and Gauntlet share a boss-tinted backdrop. The Team Draft encounter sets the artwork, and Gauntlet follows the current fight while scouting. The briefing uses quieter rules and borders so stat hints and the chosen route remain easy to scan.
- Results start with the score and share action. The copy button shows a checkmark and reads COPIED after a successful copy. Each phase uses the same weight dots as the briefing, and the inline card highlights the weights in its calculations. The daily-best lineup remains behind its spoiler disclosure.
- Lock lineup, the main Gauntlet actions, and the playback skip buttons use the same press feedback as Copy results. Enabled buttons darken and move into their shadow while pressed. Reduced motion keeps the color and shadow feedback.
- Team Draft and Gauntlet share the boss-tinted results panel, halftone score strip, and comic copy button. Gauntlet fight reports use the same panel spacing and outcome styling when shown between fights or in the final results.
- Gauntlet fighter chips open the same character card used by Team Draft. The card shows the fighter’s base ratings and Gauntlet ability.
- Results and copied text use the same rank label. Within the top 1%, the rank rounds up to a tenth, with 0.1% as the smallest label. Tied scores share a rank.

## Headers, buttons, and How to Play

- Both modes use the same Outscale masthead with two mode tabs, a highlighted current tab, and a How to Play button. The browser titles use **Outscale — Daily Team Draft** and **Outscale — Daily Gauntlet**.
- The Outscale wordmark uses red for OUT and blue for SCALE.
- The page stops vertical overscroll at its edges so the boss backdrop stays below the masthead when scrolling back to the top.
- Primary, secondary, navigation, and game controls share press and focus feedback. Game-specific states still identify the active phase, selected fighters, scouted boss, and unavailable actions. Reduced motion keeps the color and shadow feedback without the press movement.
- Each mode’s guide has four illustrated panels with short captions. The dialog supports Previous, Next, arrow keys, and Escape, and returns focus to How to Play when it closes. Gauntlet guides describe the rules for the version opened. The small WebP sprites in [assets/guide](../assets/guide) come from the existing playback sprites.

## Implementation

- Power Matchup uses the new theme for the arena, tier reveal, completion screen, and dialogs.
- Team Draft uses the theme for loading, phase assignments, the phone bar, challenge comparisons, playback, scoring details, and sharing. The Move button opens inline phase choices. On desktop, drag cards into phases to assign them or back into the shop to remove them.
- The shipped dark palette uses a charcoal masthead, toned-down borders, and muted amber accents. The encounter, budget, and rule callouts use dark backgrounds. A light variant remains a separate design decision.

## Gauntlet

The start screen shows the day’s bosses in fight order. Start Gauntlet opens the scouting area and first pack. The instruction above the pack tells players to select it. The entire wrapper opens the pack. Saved runs resume at their current step.

The start cards and scouting banners show each boss’s three tested stat icons. Completed banners use green for wins and red for losses, with an icon, label, and score. The run summary leads with bosses cleared because wins determine rank and points break ties.

Gauntlet’s Copy results link carries the original date, rules version, and choices. Players who open it see the shared score, recruit order, and fighters for each boss once they finish that run.

Team Draft and Gauntlet cards lift slightly under a mouse pointer. On touch, pressing an active card control briefly compresses the card. With reduced motion, the feedback uses brightness alone.

The active boss sets the backdrop. Selecting a different banner previews its rule in the same card space. Check the pack and team positions before and after switching bosses. V1 and V2 mark the tripled stat after each fight. V7 shows three separate challenge targets, with two clears needed for a win. Card tier finishes are visible at recruitment. Each recruit’s exact ratings unlock when you recruit the hero. **Your team** uses the full Team Draft result card layout. The fights-left badge sits beside the publisher, above the name, ratings, and ability. Pack cards align their ability headings even when names wrap. Fight previews and reports center each total over its target, with green tiles for targets met and red tiles for targets missed. Both Gauntlet fighters attack together in separate positions. Team Draft retains its lead and backup staging. See the [five-fight handoff](gauntlet-v3.md#handoff) for the current playtest and boss art.
