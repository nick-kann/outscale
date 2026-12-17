# Power Matchup archive

Power Matchup is on the backlog. The original game remains playable locally at `/archive/power-matchup.html` after starting `npm run dev`. Its [HTML](../../archive/power-matchup.html), [UI module](../../app.js), and existing tests are retained. The Pages build publishes Superscadle's daily draft.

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

