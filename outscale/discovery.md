# OUTSCALE on search and daily game sites

## Directory listing

**OUTSCALE** is a free daily card game. Draft a team of legends to face one boss in Team Draft, or open packs and take on five bosses in Gauntlet. Everyone gets the same challenges each day.

Use [the homepage](https://playoutscale.com/) when a directory accepts one entry. Leave dates and challenge codes off directory links. The games reset at midnight in New York.

| Game | Short description | Artwork |
| --- | --- | --- |
| [OUTSCALE Team Draft](https://playoutscale.com/team-draft) | You have $14 and three missions. Draft heroes and monsters, choose a relic and lock in your team to reveal their ratings. | [Team Draft preview](brand/team-draft.png) |
| [OUTSCALE Gauntlet](https://playoutscale.com/gauntlet) | Six recruits, five bosses. Each fighter can battle twice. Who will you save for the finale? | [Gauntlet preview](brand/gauntlet.png) |

[Kraken card icon](brand/kraken.png) · [OUTSCALE logo](brand/wordmark.svg)

## Google Search Console

1. Add a **Domain** property for `playoutscale.com` in [Google Search Console](https://search.google.com/search-console/welcome). Use the account that should own the property.
2. Follow the provider prompt. For manual verification, copy the full TXT value Google gives you. In [Cloudflare DNS](https://developers.cloudflare.com/dns/manage-dns-records/how-to/create-dns-records/), select the domain, open **DNS → Records → Add record**, choose **TXT**, use `@` as the name and paste the value into Content. Save, then select **Verify** in Google. Leave the [verification record](https://support.google.com/webmasters/answer/9008080?hl=en) in place.
3. After deployment, check that the [sitemap](https://playoutscale.com/sitemap.xml) lists the homepage and both game URLs and that [robots.txt](https://playoutscale.com/robots.txt) points to it. Submit `https://playoutscale.com/sitemap.xml` under **Sitemaps**.
4. In **URL Inspection**, check the homepage and each game URL from the table. Use **Test live URL** to check the deployed page. Select **Request indexing** once per URL. [Recrawling can take days to weeks](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).
5. After Google revisits, check the last crawl and Google's selected canonical URL for each game. In **Performance → Search results**, look at impressions, clicks and queries for each page. Watch for searches like “outscale game” and “outscale gauntlet”.

The original games remain available through their old links. Allow crawlers to read their [noindex tags](https://developers.google.com/search/docs/crawling-indexing/block-indexing). A third-party listing with stale text needs an update from its publisher.
