# Super Scadle

A daily comic-book power guessing game. Pick the more powerful character in ten matchups drawn from a mixed roster of **305 Marvel and DC characters: 170 Marvel and 135 DC**. Same-universe and cross-universe matchups are both possible.

The expanded roster includes the Avengers, X-Men, Fantastic Four, Guardians of the Galaxy, Justice League, Titans, Lantern Corps, Gotham villains, and cosmic beings. Every entry has a stated version, a game tier, character artwork, and an explanation revealed after your guess.

Dark comic-inspired design, character artwork, power-tier reveals, keyboard controls, progress saving, daily stats and streaks, spoiler-free sharing, and a mobile layout. No framework, build step, API key, account, or backend needed.

## Play locally

From this folder, run:

```sh
npm run dev
```

Open **http://localhost:4173**. Alternatively, run `python3 -m http.server 4173 --bind 127.0.0.1` directly; Node is needed only for checks and tests. Serve the files over HTTP rather than opening `index.html` as a local file, because the game uses JavaScript modules.

## Put it on GitHub Pages

For this project's connected account, a public repository named `super-scadle` will use **https://nick-kann.github.io/super-scadle/**. A separate repository gives the game its own URL and keeps your existing homepage intact.

### Easiest route: upload the website files

1. Open [GitHub's new repository page](https://github.com/new). Choose owner **nick-kann**, name **super-scadle**, and visibility **Public**, then click **Create repository**. Adding a README is optional.
2. On the repository's Code page, click **uploading an existing file** (for a new empty repo) or **Add file → Upload files** (if you added a README).
3. Extract `super-scadle-site.zip`. Drag the **contents** of its `super-scadle-site` folder into the upload area. The files should land directly in the repository root, not inside another folder. Upload the files themselves, not the ZIP.
4. Confirm that `index.html`, `styles.css`, `app.js`, `game.js`, `characters.js`, `roster-expansion.js`, `.nojekyll`, and the `assets` folder are present. On a Mac, **Command + Shift + .** shows the hidden `.nojekyll` file in Finder.
5. Click **Commit changes**. Use `main` as the branch.
6. Go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**, then **main** and **/ (root)**, and click **Save**.
7. Wait for GitHub's Pages deployment to finish. Refresh Settings → Pages and use **Visit site**, or open **https://nick-kann.github.io/super-scadle/**. If it is not ready yet, check the **Actions** tab for the Pages build status.

These settings follow [GitHub's publishing-source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

### Full source route: deploy with the included workflow

1. Create a GitHub repository (for example, `super-scadle`) and upload this folder, **including the `.github` folder**. Use `main` as the default branch.
2. In the repository, go to **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. Push to `main`, or open **Actions → Deploy to GitHub Pages → Run workflow**.
4. When deployment finishes, your game is available at `https://YOUR-USERNAME.github.io/super-scadle/`. The workflow also displays the actual site URL.

The included workflow checks and tests the game, then deploys only the static site files. Every path is relative, so both project pages and a `YOUR-USERNAME.github.io` repository work. If your default branch has a different name, change the branch in `.github/workflows/pages.yml`.

You can also use branch-based Pages hosting: choose **Deploy from a branch**, select `main` and `/ (root)`. No compilation is necessary.

The workflow follows [GitHub’s custom Pages workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Daily rules

- Ten matchups per day, with a single mixed Marvel + DC roster.
- No repeated characters within a daily set and no equal-tier pairings.
- A seed based on the UTC date and roster version gives everyone the same characters, order, and sides.
- New matchups arrive at **00:00 UTC**, without a scheduled workflow or server. The timer also updates an already-open tab when the date changes.
- One guess per matchup. The higher of six published game tiers wins.
- Local storage remembers answers, completed issues, and streaks on that browser/device. Reloading resumes the last answer reveal; clearing browser data clears your history. Storage is a convenience, not anti-cheat protection.
- If artwork or browser storage is unavailable, the game still plays. Artwork falls back to a character monogram; unavailable storage keeps progress only in the open tab.

## Power rankings and artwork

The six tiers are **editorial game rules**, not canonical Marvel/DC rankings or VS Battles data. They simplify overall power, including magic and other abilities, for the specific version displayed on a card. Standard gear and no preparation time apply unless stated. The game does not simulate every possible fight. The tier guide in the game explains the ranking system.

The original character definitions live in `characters.js`; 265 additions live in `roster-expansion.js`. The rules modal reads the roster size automatically. Keep both modules in the deployment.

Roster version 2 preserves original saves: existing issues use their original 40-character pool, and new issues use the expanded 305-character pool. Historical scores and streaks are calculated against the roster version saved with each issue. An existing player finishing an old issue gets the larger pool with their next daily issue. The browser storage key remains stable so history can migrate automatically.

Keep released roster versions immutable. For another expansion, retain the previous roster and generation seed, add a new version in `dailyMatchups`, and extend the save migration rather than changing old puzzle answers.

Artwork is loaded from the version-pinned [akabab/superhero-api](https://github.com/akabab/superhero-api) image collection through jsDelivr. Fonts are served by Google Fonts, with system font fallbacks. Those are the only external display assets; daily generation and all game logic run locally. Character names and artwork belong to their respective owners. This is an unofficial, unaffiliated fan game.

## Checks

```sh
npm run check
npm test
```

The test suite verifies seeded daily consistency, mixed-universe pairing, no character repeats or ties, scoring, UTC rollover, malformed save recovery, statistics and streaks, spoiler-free share grids, and static deployment paths. Dependencies do not need to be installed.
