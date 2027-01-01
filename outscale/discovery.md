# OUTSCALE on search and daily game sites

## Directory listing

**OUTSCALE** is a free daily card game. Draft a team of legends to face one boss in Team Draft, or open packs and take on five bosses in Gauntlet. Everyone gets the same challenges each day.

Use [the homepage](https://playoutscale.com/) when a directory accepts one entry. Leave dates and challenge codes off directory links. The games reset at midnight in New York.

| Game | Short description | Artwork |
| --- | --- | --- |
| [OUTSCALE Team Draft](https://playoutscale.com/team-draft) | You have $14 and three missions. Draft heroes and monsters, choose a relic and lock in your team to reveal their ratings. | [Team Draft preview](brand/team-draft.png) |
| [OUTSCALE Gauntlet](https://playoutscale.com/gauntlet) | Seven recruits, five bosses. Each fighter can battle twice. Who will you save for the finale? | [Gauntlet preview](brand/gauntlet.png) |

[Homepage preview](brand/home.png) · [Kraken card icon](brand/kraken.png) · [OUTSCALE logo](brand/wordmark.svg)

## Daily game directories

For a single playable puzzle, lead with **OUTSCALE Team Draft**. It’s free, runs in a browser without sign-up and resets at midnight in New York (America/New_York). Use the official game name and check for an existing listing before suggesting it. Check each directory for approval after submitting.

**One-line pitch** — Spend $14 on heroes, monsters and a relic, then split your team across three missions. Can you beat your friends on the same daily draft?

**How to play** — Choose an opening approach, assign recruits to each mission and equip an optional relic. Lock in to reveal your team’s ratings and compare scores.

**For Gauntlet** — Scout five bosses and recruit seven fighters from five packs. Pick a pair for each fight and use each fighter up to twice.

### Submission routes

Use the tagged link when accepted. If a directory needs a clean URL, remove the query string. For sites that list one entry for OUTSCALE as a whole, use the homepage and the two-mode description above.

| Directory | Suggested link | Submission details |
| --- | --- | --- |
| [DLES.gg](https://dles.gg/submit-game) | [Team Draft](https://playoutscale.com/team-draft?utm_source=dlesgg) | Choose a category such as Tabletop Games and identify the maker. |
| [Alldle](https://www.alldle.net/submit) | [Team Draft](https://playoutscale.com/team-draft?utm_source=alldle) | Provide the playable URL and name, and check the creator box when applicable. |
| [Wordleverse](https://wordleverse.net/submit) | [Team Draft](https://playoutscale.com/team-draft?utm_source=wordleverse) | Use the short pitch and separate mechanics description. See the [curation guidance](https://wordleverse.net/faq#descriptions). |
| [Daily Games Hub](https://www.dailygameshub.com/) | [Team Draft](https://playoutscale.com/team-draft?utm_source=dailygameshub) | Choose **Suggest a Game** on the homepage. |
| [Daily Games Atlas](https://dailygamesatlas.com/submit/) | [OUTSCALE](https://playoutscale.com/?utm_source=dailygamesatlas) | Email contact@dailygamesatlas.com with subject “Game suggestion”, the name, URL, one sentence and reset time. |
| [Daily Games List](https://dailygameslist.com/contact) | [OUTSCALE](https://playoutscale.com/?utm_source=dailygameslist) | Email contact@dailygameslist.com with the game name and official URL. |
| [DLEs.io](https://dles.io/submit-game) | [Team Draft](https://playoutscale.com/team-draft?utm_source=dlesio) | Sign-in required. Link directly to the playable puzzle. |
| [The DLES by aukspot](https://tally.so/r/mOKOea) | [Team Draft](https://playoutscale.com/team-draft?utm_source=aukspot) | The form requires a human-written description. Write it independently and answer the AI disclosure questions accurately. |
| [Daily Game Hub](https://dailygamehub.com/suggest) | [Team Draft](https://playoutscale.com/team-draft?utm_source=dailygamehub) | Confirm a round takes under ten minutes. Email hello@dailygamehub.com with the name, link, one line, creator relationship and embedding preference. |
| [Dailydles](https://dailydles.com/submit) | [Team Draft](https://playoutscale.com/team-draft?utm_source=dailydles) | Confirm phone play and gather two independent signs of real players, such as discussion and coverage. |

[Daily Web Games](https://dailywebgames.com/) lists suggestions as closed. Recheck before outreach. Its [tagged link](https://playoutscale.com/team-draft?utm_source=dailywebgames) is ready if submissions reopen.

### Measuring arrivals

In PostHog, break down `game_opened` and `first_pick` by `traffic_source` and filter by mode. Daily Game Hub and Daily Games Hub are different sites. The homepage adds the matching fixed tag to both daily game links without sending an event or storing a referral. Recognized campaign tags take priority over the referring website. If both are missing, a visit cannot be attributed to a specific directory.

Use [this fallback link](https://playoutscale.com/team-draft?utm_source=daily-directory) for a new partner until it has its own label. It reports as **Other daily game directory**. To measure a new site separately, add its public domain, display name and tag to [directories](analytics.js), cover both routes in the [tests](analytics.test.mjs) and add its submission link here. Never use personal identifiers in campaign links.

## Google Search Console

1. Add a **Domain** property for `playoutscale.com` in [Google Search Console](https://search.google.com/search-console/welcome). Use the account that should own the property.
2. Follow the provider prompt. For manual verification, copy the full TXT value Google gives you. In [Cloudflare DNS](https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-dns-records/), select the domain, open **DNS → Records → Add record**, choose **TXT**, use `@` as the name and paste the value into Content. Save, then select **Verify** in Google. Leave the [verification record](https://support.google.com/webmasters/answer/9008080?hl=en) in place.
3. After deployment, check that the [sitemap](https://playoutscale.com/sitemap.xml) lists the homepage and both game URLs and that [robots.txt](https://playoutscale.com/robots.txt) points to it. Submit `https://playoutscale.com/sitemap.xml` under **Sitemaps**.
4. In **URL Inspection**, check the homepage and each game URL from the table. Use **Test live URL** to check the deployed page. Select **Request indexing** once per URL. [Recrawling can take days to weeks](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).
5. After Google revisits, check the last crawl and Google's selected canonical URL for each game. In **Performance → Search results**, look at impressions, clicks and queries for each page. Watch for searches like “outscale game” and “outscale gauntlet”.

The original games remain available through their old links. Allow crawlers to read their [noindex tags](https://developers.google.com/search/docs/crawling-indexing/block-indexing). A third-party listing with stale text needs an update from its publisher.
