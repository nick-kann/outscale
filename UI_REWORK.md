# UI rework: handoff notes

Goal: make the site look intentional instead of "vibecoded" (dark background, one neon accent, thin gray boxes everywhere, generic condensed font, template layout). Apply to **both modes** (Power Matchup `index.html` and Team Draft `draft.html`).

## Chosen direction: clean dark comic book

The user compared three working prototypes (comic book, pixel arcade like krillion.io, Wordle-style minimal) and chose comic book, then asked for a dark, cleaner version. The approved prototype is [design/comic-clean.css](design/comic-clean.css). It only overrides `styles.css` variables and classes; it is not wired into the pages yet.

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
3. `node design/preview-theme.mjs comic-clean` writes `/tmp/comic-clean-full.png` (drafts two cards first so assigned states show).

## Remaining work

1. Fold `design/comic-clean.css` into `styles.css` properly (replace the old dark-lime palette and fonts rather than layering overrides), then delete the `design/` prototype files or keep them as reference.
2. Restyle Power Matchup (`index.html`, `app.js` markup): arena, character cards, tier reveal, completion screen, stats dialog, help dialog.
3. Team Draft states not covered by the prototype: loading bar, phone bottom bar, results breakdown, You/Them comparison chips and stat cards, best-lineup spoiler, rank line, playback panel, "How scoring works", share status, challenge banner.
4. Check phone (390px) and desktop (1280px) for both pages, focus outlines, contrast, and `prefers-reduced-motion`. Fix the native `select` ("Move to…") styling.
5. Decide whether to also ship a light variant via `prefers-color-scheme` (user has not decided; dark is the approved default).
6. Run `npm test` and `npm run check`; the tests parse `index.html`, so keep element IDs stable.
