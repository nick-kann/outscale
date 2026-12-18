# UI rework: handoff notes

The clean dark comic-book direction applies to Outscale at `index.html`. The original redesign also covered [Power Matchup](archive/power-matchup.md).

## Chosen direction: clean dark comic book

The chosen direction is the clean dark comic-book theme in [styles.css](../styles.css). [design/comic-clean.css](../design/comic-clean.css) remains the prototype reference.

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

1. `npm run dev`
2. Start Chrome headless: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --remote-debugging-port=9333 --user-data-dir=/tmp/chrome-ui about:blank`
3. Open `http://127.0.0.1:4173/` for Outscale. The reference script `node design/preview-theme.mjs comic-clean` injects the prototype and writes `/tmp/comic-clean-full.png`.

## Current draft layout

- On wide screens, the budget bar keeps three phase buttons in view while players scroll the shop. Each button also accepts dropped cards. On phones, the bottom phase controls choose the briefing shown above the shop.
- On phones, the draft bar sits after the footer and uses the browser's native bottom-sticky positioning. The previous viewport offset caused the bar to jump while scrolling. Verify the toolbar hiding and returning on a physical iPhone.
- Boss art and satin price-tier cards carry the comic-book styling. The briefing uses quieter rules and borders so stat hints and the chosen route remain easy to scan.
- Results start with the score and share action, followed by phase scores and inline character cards. The daily-best lineup remains behind its spoiler disclosure.
- Results and copied text use the same rank label. Within the top 1%, the rank rounds up to a tenth, with 0.1% as the smallest label. Tied scores share a rank.

## Implementation

- Power Matchup uses the new theme for the arena, tier reveal, completion screen, and dialogs.
- Team Draft uses the theme for loading, phase assignments, the phone bar, challenge comparisons, playback, scoring details, and sharing. The Move button opens inline phase choices. On desktop, drag cards into phases to assign them or back into the shop to remove them.
- The shipped dark palette uses a charcoal masthead, toned-down borders, and muted amber accents. The encounter, budget, and rule callouts use dark backgrounds. A light variant remains a separate design decision.
