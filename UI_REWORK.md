# UI rework: handoff notes

Goal: make the site look intentional instead of "vibecoded" (dark background, one neon accent, thin gray boxes everywhere, generic condensed font, template layout). Apply to **both modes** (Power Matchup `index.html` and Team Draft `draft/index.html`).

## Chosen direction: clean dark comic book

The user compared three working prototypes (comic book, pixel arcade like krillion.io, Wordle-style minimal) and chose comic book, then asked for a dark, cleaner version. Both modes use the approved direction in [styles.css](styles.css). [design/comic-clean.css](design/comic-clean.css) remains the prototype reference.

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
3. Open `http://127.0.0.1:4173/` for Power Matchup or `http://127.0.0.1:4173/draft/` for Team Draft. The reference script `node design/preview-theme.mjs comic-clean` injects the prototype and writes `/tmp/comic-clean-full.png`.

## Implementation

- Power Matchup uses the new theme for the arena, tier reveal, completion screen, and dialogs.
- Team Draft uses the theme for loading, phase assignments and the native “Move to…” menu, the phone bar, challenge comparisons, playback, scoring details, and sharing.
- The shipped dark palette uses a charcoal masthead, toned-down borders, and muted amber accents. The encounter, budget, and rule callouts use dark backgrounds. A light variant remains a separate design decision.
