# How OUTSCALE could spread

**Start with a dare people can argue about before they know the rules.** You have $14. The Kraken is coming. Are you really spending half your money on Thor?

The best first audience is a group chat where someone already starts arguments like that. A mythology fan can defend a character, a puzzle player can hunt for a cheaper solution, and both can play the same shop. Team Draft gives them a verdict. Gauntlet gives people who enjoyed the first argument a harder one.

**First test.** Give one person in each of six existing friend groups the [Hydra challenge](https://playoutscale.com/?v=tides-1&day=2026-12-25&team=0jc-g-f) on or after December 25. Ask them to play. Watch what they do afterward, without asking them to share. On the next day, see who starts the conversation.

## Where the current game loses the story

I played both sides of a challenge in two isolated Chrome sessions at 390 × 844. These are observations from the local build, with clipboard capture simulated. The effect on real players still needs testing.

| Moment | What I saw | First experiment |
| --- | --- | --- |
| Open a friend's link | I saw the date, Team Draft, the boss, confirmation of the challenge and both opening options. No recruit was visible. | Test whether a more compact opening choice helps newcomers find the first row of the price-sorted shop. |
| Pick a favorite | Tapping another portrait spends more money in the same phase. The first backup earns one eighth of its usual contribution. A newcomer could easily expect two equal contributions. | After the first pick, offer **Pick for phase 2** beside **Add backup · ⅛ value**. Keep both optional. Show a short familiar talent on demand for unfamiliar recruits, without hinting at ratings. |
| Finish | The same three green squares represented both 38.1 and 41.7. My 38.1 was labeled top 2% of possible three-phase lineups. | Ask what players think the rank measures. It counts possible lineups. |
| Compare | After lock-in, the recipient could compare scores and picks side by side and share their own result back. | Watch whether friends exchange a second link and compare their choices without prompting. |

### Sharing decisions

**Keep Copy results and the existing spoiler-free message.** [Team Draft](shop.js) and [Gauntlet](gauntlet/ui.js) already share the challenge link, allow a reply with the recipient’s own result and compare completed games. Keep the current comparisons without adding a victory margin or a challenge prompt.

On supported mobile browsers, the [share icon](results-share.js) beside **Copy results** opens the device’s [native share sheet](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/share). Both buttons use the exact same text, including the link. Canceling does nothing. Desktop and browsers without native sharing keep the original copy control.

Keep the promotional prompts below separate from in-game results. A future [link preview](https://ogp.me/) could show commercial boss artwork and the $14 premise while keeping picks hidden.

### Two result features worth prototyping

- **What saved the mission?** Remove one recruit at a time in the scorer after lock. If a backup changed a partial into a clear, highlight exactly what they did. If the player fell short, let them inspect one affordable substitution that would have saved a phase, if one exists. Keep that hint behind a spoiler control and the original score final.
- **A shareable battle poster.** Give the boss the top half. Put three outcome stamps, points, unspent dollars and a short challenge in the bottom half. A failed finale should look just as good as a win. Use the existing woodblock art and avoid showing the player's recruits. Try a hand-made example in a chat before building export.

## What the shops can promise

The strongest repeatable series is **Keep the change**. Post a spending limit for a shop where a clear is possible. This is an optional dare. The game still gives everyone $14 and scores normally.

| Question | Verified Tides dates | Editorial use |
| --- | ---: | --- |
| Can a team clear all three with $1 or more left? | 440 / 504 | A regular budget dare |
| With at least $2 left? | 237 / 504 | Harder follow-up |
| Without buying any $6 or $7 card? | 488 / 504 | Challenge a friend who always buys a god |
| With every card $3 or cheaper? | 82 / 504 | A special cheap-team edition |
| Can one $2 recruit clear a phase alone while the team clears all three? | 7 / 504 | Rare feature. Verify the date first |
| Does every clear require the same specific recruit somewhere on the team? | 130 / 504 | Ask who is indispensable, then reveal why after reset |

**The $7 risk.** Of 493 shops offering at least one $7 recruit, 229 have no three-clear solution that uses one. A $7 card can still score highly. On the [first Kraken shop](https://playoutscale.com/?v=tides-1&day=2026-12-23), Thor scores 14.0/15 fortifying the fleet, yet the remaining $7 cannot cover both later jobs well enough. That's an interesting budget lesson if the player understands what happened. If it feels arbitrary, it could undermine the whole pitch.

Add one question to the [first-pick playtest](README.md#next-playtest). After results, ask “What did that $7 buy you, and what did it cost you elsewhere?” Compare the first Kraken shop with the [January 24 Kraken](https://playoutscale.com/?v=tides-1&day=2027-01-24), where both Zeus and Thor have clear routes. If newcomers repeatedly feel tricked, first test a post-lock explanation of the trade. Only then consider screening a **future** version for more viable premium openings. Preserve the published calendar.

**Method.** I used the [frozen shops](balance/tides-v1.json), [dated prices and missions](harbor-tides.js), [v8 ratings](ratings-v8.json) and [game scorer](harbor.js). For each opening, list the groups scoring at least 12 in each phase. A group can cost at most $10 because the other two phases need at least $2 each. Combine three non-overlapping groups costing at most $14. Count a date once if any combination meets the condition. A separate enumeration checked all 31,679,262 full assignments across the cycle, treating the two openings as alternatives. It matched all 75,641 clears when counting openings separately and matched the built-in solver's maximum every day. These counts describe possible teams. Player success and willingness to share remain unknown.

## Four ways to get people talking

### 1. Give viewers a decision before the link

**Example short for the [Hydra shop](https://playoutscale.com/?v=tides-1&day=2026-12-25).** Use a vertical crop with the game's actual portraits, large prices and captions. Hold the choice long enough for a viewer to answer.

| Time | Picture | Copy |
| --- | --- | --- |
| 0–3 s | Hydra facing Santa and the Gingerbread Man | “These two cost $7. I’m keeping them.” |
| 3–7 s | Cross out $1 of the remaining $7. Show the two empty jobs. | “I want a dollar left. Who gets my last $6?” |
| 7–12 s | Freeze on four real $3 options, including Robin Hood, Hannibal, Captain Hook and Amelia Earhart | “One blinds the brood. One finishes the Hydra. Pick two.” |
| 12–16 s | Cut to the opening pixel battle, then three green squares | “38.1. Your turn.” |

On the next day, explain the surprising part of the old draft. Santa earned 11.0 and the Gingerbread Man added 1.2, enough to cross 12. That tiny rescue teaches the backup rule. Keep the rest of the answer behind an explicit spoiler. Use a dated link so late viewers see the right puzzle. A future date can be played and locked early, so schedule public posts for the corresponding New York day or use a past board.

### 2. Let two creators disagree

Pair a mythology storyteller with a puzzle or strategy creator. Each privately drafts on the same link, predicts the other's mistake and sends back a result. Alternate who gets to pick the next challenge. [Kenny Haller's puzzle competitions](https://www.youtube.com/channel/UCBfUrCE9TFejLTfQ7OPirpg) and [Mythical Madness's pantheon matchups](https://www.youtube.com/watch?v=jdVLtLzl7KE) illustrate the formats. These are audience examples, with no partnership implied.

> I made a daily game where you spend $14 on legends. On this Kraken board you can win with Zeus or Thor, but either one eats half your budget. Pick a side, give your audience the same shop, then see who beat you. [Try the board](https://playoutscale.com/?v=tides-1&day=2027-01-24)

Give small creators the actual link, two portraits and one clean result screenshot. Try three people in each niche before making a dedicated creator tool. For YouTube Shorts, put the site address on screen and use a channel profile link. [YouTube says links in Shorts descriptions and comments are not clickable](https://support.google.com/youtube/answer/13748639?hl=en).

### 3. Play a best-of-three in a group chat

Start with a human keeping score. One person posts today’s draft. A friend plays, replies with their own link, and hosts tomorrow. A higher total takes the day, with ties shared. Finish after three dates and name the funniest successful pick. If groups run a second series unprompted, test an invite-only weekly board. Hide every lineup until the viewer locks. Skip public rankings and account creation for this experiment.

For a cooperative twist, try **Pass the budget** in a voice chat. One host drives the normal draft. Three friends each own one phase and must negotiate their share of $14 before drafting. A great sign would be the second player protesting what the first one spent. Try it manually before building saved relay links or a separate cooperative mode.

### 4. Give Gauntlet a series of its own

**“Would you take 15 points if it cost you the run?”** On [January 3](https://playoutscale.com/outscale/gauntlet/?day=2027-01-03&v=legends-1), pause before Dracula. Let the audience vote between two winning pairs. Then reveal how that choice changes the finale.

<details>
<summary>Recording setup and outcome · spoilers</summary>

Use Hannibal Barca and Zorro against Captain Hook. Recruit King Arthur and send him with Hannibal against the Minotaur. Recruit Loki. Zorro and Loki now take 15 against Dracula, but none of the 63 legal continuations wins all five. Arthur and Loki take 13, preserving one sweep in 63 continuations. I checked every remaining choice from each of these two positions with [the game's replay function](gauntlet/rules.js). The [calendar audit](balance/gauntlet.md) identifies nine boards where a sweep requires passing up immediate points.

</details>

## Why try these bets

| Evidence | Application |
| --- | --- |
| [Josh Wardle described](https://techcrunch.com/2022/01/12/josh-wardle-interview-wordle/) family chat play, the common daily puzzle and the player's invention of the emoji grid. | Keep one shared daily shop. Watch which details players type themselves before automating posts. |
| [Immaculate Grid's creator](https://www.actionnetwork.com/mlb/the-story-behind-immaculate-grid-the-game-thats-captivated-baseball-fans) described the path from friends to Reddit and a specialist baseball account. | Find the people who already debate hypothetical teams. Start with one recognizable choice. |
| [Minute Cryptic's founder](https://www.linkedin.com/posts/angas-tiernan_belated-update-at-the-start-of-this-year-activity-7320681553083170817-CZQU) started with short daily explanations. He reported roughly 300,000 followers and 60,000 daily solvers within months. | Make each clip a satisfying miniature puzzle. Those audience figures are self-reported and are not a conversion rate. |
| [Backboard](https://apps.apple.com/us/app/backboard-build-your-team/id6817522761) already offers a priced roster, sealed picks and friend comparisons. | Emphasize OUTSCALE's unusual cast, story missions and visible proof of why a team worked. A budget alone is familiar territory. |
| [Discord's Wordle activity](https://support-apps.discord.com/hc/en-us/articles/31598005086359-Wordle-FAQ) recaps yesterday's scores and tracks the group streak. [Duolingo's team](https://blog.duolingo.com/product-lessons-friend-streak/) started with a local prototype. | Test whether friends bring one another back before building group infrastructure. |
| [Aral and Walker's randomized experiment](https://aisel.aisnet.org/icis2010_submissions/44/) found more adoption per personalized message, while easier broadcasts reached more people overall. | Test personal challenges and public clips separately. This older social-network experiment establishes a tradeoff in its own setting, with no promised lift for OUTSCALE. |

## Two weeks to decide what to build

| Window | Action | Decision |
| --- | --- | --- |
| Days 1–3 | Watch six newcomers and six returning players on phones. Record the time to their first pick, whether they accidentally stack a phase, what they believe the dots mean, and what they think the copied link does. | If they miss the shop or misunderstand assignments, prototype the condensed opening first. |
| Days 4–7 | Try six independent friend groups with the same shop and score. Watch whether players copy or use the share icon. Track actual replies and who initiates the next day. | Use these as qualitative sessions. If fewer than two groups continue without prompting, interview the recipients before building a league. |
| Days 8–14 | Publish three character dilemmas, two budget challenges and two Gauntlet decisions on owned channels. Approach the two creator niches separately. Test listing Team Draft in [Daily Games Atlas](https://dailygamesatlas.com/submit/) and [Daily Game Hub](https://dailygamehub.com/suggest) once round length is confirmed. | Keep the format that brings in finishers who come back. Repeat with fresh boards before committing to a production schedule. |

Suggested directory copy — “Spend $14 on gods, monsters and folk heroes. Assign them to three missions, watch the battle and challenge a friend to beat your score.” Link [playoutscale.com](https://playoutscale.com/), free daily round, New York midnight reset. Avoid [r/dailygames](https://www.reddit.com/r/dailygames/comments/1y1zzgv/what_is_this_subreddit_read_before_posting/), which explicitly excludes external web games.

**Main measure — new players who finish a friend's draft per 100 original finishers.** Count every eligible original finisher, including those who never share. Count each new referred player once within seven days, excluding the sender. Separate creator and directory traffic. A second measure is the fraction of referred finishers who complete another day's draft within seven days. Let the full return window elapse.

For the pilot, a host can tally distinct participants, lock-ins, replies and return days by hand. If the pilot works, add opt-in measurement with separate anonymous invitation IDs, first pick, lock, comparison viewed and return on a different date. A team code identifies picks and can repeat across people. It cannot identify the sender. A share-sheet open or copy is only intent. Device-local counts will miss some cross-device returns. Avoid collecting chat contents or contacts.

**Read the failures.** Views without visits point to the pitch or the link. Visits without picks point to the opening. Picks without locks warrant watching a draft. Locks without replies warrant testing the invitation. Replies without a second day warrant testing the group ritual. The pilot thresholds are planning choices and have yet to be validated.

Defer paid traffic, global rankings, an expanded roster and infrastructure for user-made puzzles. Keep sharing and accepting a challenge free. Keep the original superhero game out of commercial promotion and use the [existing release review](art/README.md#source-checks) before a paid campaign.
