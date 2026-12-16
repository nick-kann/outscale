# Super Scadle

A daily comic-book power guessing game. Pick the more powerful character in ten matchups drawn from **520 Marvel and DC roster entries**, including Absolute Universe, live-action, and mainline comics incarnations. Same-universe and cross-universe matchups are both possible.

The expanded roster includes the Avengers, X-Men, Fantastic Four, Guardians of the Galaxy, Justice League, Titans, Lantern Corps, Gotham villains, and cosmic beings. Each entry has a stated version, a game tier, and a reveal explanation. Cards with no verified portrait use a monogram.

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
4. Confirm that both HTML files, all JavaScript files, `styles.css`, `.nojekyll`, and the `assets` folder are present. On a Mac, **Command + Shift + .** shows the hidden `.nojekyll` file in Finder.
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
- New issues use adjacent power tiers and a seven-day cooldown for each identity. Several related variants share that cooldown.
- Power and equipment descriptions appear after a brief reveal animation.
- A seed based on the date in New York (Eastern time) and roster version gives everyone the same characters, order, and sides.
- New matchups arrive at **midnight Eastern** (following daylight saving time), without a scheduled workflow or server. The timer also updates an already-open tab when the date changes.
- One guess per matchup. The higher of six published game tiers wins.
- Local storage remembers answers, completed issues, and streaks on that browser/device. Reloading resumes the last answer reveal; clearing browser data clears your history. Storage is a convenience, not anti-cheat protection.
- If artwork or browser storage is unavailable, the game still plays. Artwork falls back to a character monogram; unavailable storage keeps progress only in the open tab.

## Power rankings and artwork

The six tiers are **editorial game rules**, not canonical Marvel/DC rankings or VS Battles data. They simplify overall power, including magic and other abilities, for the specific version displayed on a card. Standard gear and no preparation time apply unless stated. The game does not simulate every possible fight. The tier guide in the game explains the ranking system.

The v4 roster adds 69 curated entries. The [FiveThirtyEight Marvel and DC character CSVs](https://github.com/fivethirtyeight/data/tree/master/comic-characters) are useful for discovering older characters. They cover a 2014 snapshot and omit power ratings and modern adaptations. The additions use [DC's Absolute Universe guide](https://www.dc.com/allin), publisher film and television pages, and the [Grand Comics Database](https://www.comics.org/issue/1604110/). Source links appear in the verdict when a card has a reference. Every entry is stored locally in the game files, and the tiers are assigned to specific incarnations. Existing saves retain their original opponents and scores.

## Team Draft

Each day (midnight to midnight Eastern) has one boss encounter with three phases, a $12–$14 budget, and 18 shop cards drawn from a pool of 129: eight at $2–$3, six at $4–$5, and four at $6 or more. You can lock in with money left as soon as you have at least one pick. Select a phase, draft into it, then move or remove picks as needed. On phones, a bar at the bottom of the screen keeps the money left, phase buttons, and **Lock lineup** within reach while you browse the shop. Phase descriptions hint at useful skills. Shop cards show the character, portrait, universe, and cost.

Phase one offers two approaches with different stat weights. Phase two is drawn from three options per boss, including sabotage, repair, investigation, pursuit, counter-ambush, and containment jobs. Choose an approach before locking in. The dots beside each stat icon show its weight. Each boss has one visible rule. Marked characters lose up to two points each when assigned to the finale. The daily shop is screened so both approaches have a lineup within 1.5 points of the daily best. The best score is at least 38, a best lineup covers all three phases, at most three lineups tie for best, and at most ten finish within one point. A lineup counts once for screening at its stronger approach. If none of the day's 288 candidate shops passes, the day uses the candidate that came closest, so every day still has its own shop. Your browser remembers which candidate a day used so it loads instantly next time. The best possible score appears after lock-in.

The results reveal Power, Speed, Defense, Tactics, Utility, and Tech on a 1–7 scale. Tech covers gadgets, computers, and machines; Utility covers versatile powers and improvisation. Ratings of 6 and 7 are reserved for standout abilities. To calculate fit out of 15, the game converts the ratings to `1, 2, 3, 4, 4.5, 4.75, 5` and weights the skills each phase needs. The best-fit character earns their fit as points. Each backup earns an eighth of the previous rate based on their own fit. Each contribution rounds to the nearest tenth. A phase caps at 15 points, an empty phase scores zero, and the encounter totals up to 45.

After locking in, watch an optional pixel scene with the characters assigned to each phase taking action. Playback holds each outcome in the center of the scene for 1.5 seconds. Every draft card has its own sprite silhouette, costume art, and signature equipment or power detail. **Copy results** shares your score, the day's best possible score, one square per phase (🟩 cleared, 🟨 partial, 🟥 failed), and a link. The link names shop positions rather than characters, so it does not spoil the puzzle. Whoever opens it plays the same day, and after locking in sees your draft next to theirs, phase by phase. Each side's opening approach is shown, and tapping a character opens their ratings and how they scored. Results also show how your lineup ranks against every possible three-phase lineup, and today's best lineup sits behind a spoiler. Previous challenge links retain their matching historical shop and rules, including version 9's five stats and scoring curve.

The proposed Franklin Richards and Superboy-Prime cards and their balance tests are documented in the [Team Draft super-pick plan](SUPER_PICKS.md).

## Checks

```sh
npm run check
npm test
```

The test suite verifies seeded daily consistency, mixed-universe pairing, no character repeats or ties, scoring, midnight Eastern rollover across daylight saving changes, malformed save recovery, statistics and streaks, spoiler-free share grids, and static deployment paths. Dependencies do not need to be installed.
