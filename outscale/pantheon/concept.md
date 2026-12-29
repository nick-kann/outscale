# OUTSCALE · Pantheon

**Current gameplay proposal.** In the [board redesign](board-design.md), players build an army and try to get a fighter across the board. Rush, wait for allies or intercept a threat and counterattack. Phone and desktop share the same game. See the [equal deck comparisons](playtests/board-and-decks.md#deck-size).

The broader [friend and solo plans](#playing-alone-and-with-friends) and [collection goals](#collection-packs-and-progression) still apply. Build suggested decks around exactly ten different fighters. The [board ability draft](board-abilities.md) explores how a single charge can change a crossing.

## Original duel concept

The formation rules, card counts and worked duels below describe the first version. See the [live beta handoff](README.md), [frozen V1 rules](pantheon-1.md) and [original design review](design-review.md#version-1).

Pantheon is a tactical card game where players build a fighting team over the course of a live battle. Each of the first five rounds brings a new character into the fight. The survivors keep their wounds, positions, and abilities. By the end, the archer you played on the first turn might be the only reason you can still win.

The characters come from mythology, folklore, and public-domain legends. Sun Wukong can send clones past two guards at once. Medusa can stop a charging Fenrir. Anubis might bring back the very fighter your opponent spent two rounds trying to kill.

**Design goal.** A friend who opens a link on their phone should be able to play a first duel with very little explanation. An experienced player should have room to outplay an opponent through deck construction, positioning, timing, and predicting how they’ll spend energy. Solo players should have a deeper RPG experience to come back to between matches.

## Direction for the prototype

The [V1 checklist](v1-checklist.md) separates the local practice build, the proposed guest release and the later collection launch.

- **Decided.** Last team standing, a 2×3 formation per side, one deployment per round while reinforcements last, automatic basic attacks, and manual abilities paid for from a shared team energy pool.
- **Decided.** Characters can differ substantially in strength. Players choose independently and may share characters.
- **Chosen format.** [Version 1](#building-a-team) uses unrestricted decks of eight different fighters. Start with a guaranteed captain and two random teammates. Deploy one card per round for five rounds, drawing a new card before rounds two through five. No deck budget, rarity limits or deployment currency.
- **Product priorities.** Start with friend duels and immediate bot play, then solo progression, then competitive matchmaking. Collecting characters is central to monetization. Keep the daily challenges independent of ownership.
- **Roster.** Keep the [existing 90 fighters](roster.md#proposed-collection). Use the [17 frozen duel cards](pantheon-1.md#cards) for the first playable pool. The remaining rarity choices, pack odds and prices can wait.
- **For playtesting.** Any fighter in hand can join immediately. Stronger fighters generally bring less energy. Save up to 6 between rounds. Test whether raw power and free abilities can overwhelm teams built around skills.

## What a match feels like

The opening is a small duel. You decide whom to expose early and whom to save until they have someone to protect or a particular enemy to counter. The board gradually fills with injured fighters, exposed targets, and combinations that neither side had at the start.

Each round gives you three questions to answer.

- **Who joins the fight?** A fresh defender might buy your injured team another turn. A healer could save two veterans. A finisher might remove the threat entirely.
- **Where do they belong?** A warrior who blocks an attack on the left leaves someone exposed on the right. Moving a character can change who gets hit, who benefits from an ally, and which enemy becomes reachable.
- **How should you spend your team’s energy?** You might be able to protect a teammate, interrupt an enemy, or finish a wounded target. You probably can’t do all three.

Once both players commit, combat plays out automatically. Attacks connect, shields break, characters fall, and survivors carry the consequences into the next round.

## How a round could work

1. **Draw and deploy.** Use the three-card opening hand in round one. Before each of rounds two through five, keep your two unplayed cards and draw one. Choose a reinforcement privately. After round one you may also slide one survivor before placing the newcomer. Reveal both formations together.
2. **Read the battlefield.** Add each arrival’s printed energy to its team. Preview basic attacks, arrival effects, vulnerable allies and ready enemy abilities.
3. **Spend team energy.** Starting on round one, privately order up to two skills from different fighters or save the energy. Allow changes until lock.
4. **Watch the exchange.** Resolve treatment, protection and suppression, then apply skill damage and basics simultaneously. A fighter taking lethal damage still gets its hit.
5. **Regroup.** Damage and unused energy persist. Skills recover after sitting out one round. After the fifth arrival, both teams gain 3 energy at the start of each remaining round.

The match should be easy to follow on a phone. Tapping a fighter could show its expected target and what its skill would change. During combat, a short animation or label should explain surprises such as a redirected attack or a resurrection. Players should be able to tell why a plan failed.

## The battlefield

Each player has six positions in a 2×3 formation. A frontline and backline span three columns. Players can protect specific teammates, leave openings, and change attack paths without moving pieces across a large map.

For this decision exercise, start from a constructed midgame position.

| Formation | Left | Center | Right |
|---|---|---|---|
| Rival backline | Tin Woodman | — | — |
| Rival frontline | Hercules | Blackbeard | — |
| Your frontline | Leonidas | Robin Hood | — |
| Your backline | Florence Nightingale | — | — |

Basics hit the frontmost fighter in the same column, falling back to the nearest occupied column. Robin can shoot a wounded rival behind a defender. A future Loki could disrupt a formation.

### One decision on this board

Leonidas has 1 HP. Hercules and Tin Woodman are about to hit him for 5. Blackbeard has 5 HP. You had no energy left, but Florence just joined and brought 5. All your skills are ready.

- **Spend 4 on Robin’s shot.** His basic and shot deal exactly 5 to Blackbeard. Leonidas falls. You keep 1 energy.
- **Spend 3 on treatment and 2 on a shield.** Florence heals Leonidas to 4 and his brace absorbs 2 of the 5. He survives on 1 if the rival adds no damage. Blackbeard survives too.

If the rival team has 4 energy, Blackbeard can blast the left column, spoiling the rescue, or hit Robin instead. Even a lethal shot from Robin would not cancel a committed blast.

Now imagine the same situation in a territory where the first fallen ally returns to life. You might let Leonidas fall and spend your energy elsewhere. One visible rule changes the decision without adding another command.

## Character identity

Use the [ability design guide](abilities.md) before drafting more fighters or tuning numbers. Give each fighter one memorable decision and the rival a way to answer it. A Mythic should make a player picture a play unique to that character. Keep the first paper cards as the comparison set. The [second Mythic draft](mythics-v2.md#card-text) proposes new abilities for Odin, Ra, Buddha and Zeus. The Reaper keeps his finish. Wukong now uses [Monkey Army](mythics-v2.md#monkey-army), leaving the rescue to Ra.

Show **HP, ATK, energy gained and the signature** on each card in the builder and in combat. Start with one manual skill, passive or arrival effect per fighter. Keep the central idea of each card easy to explain.

A strong character should feel strong. A rare hero might hit harder, bring less energy and need a teammate to protect or a wound to exploit. A physically weaker specialist should still have matchups where they’re the most valuable card in hand.

| Character | What makes them worth bringing |
|---|---|
| Robin Hood | Rewards careful protection. Can pick off an exposed or wounded target behind a defender. |
| Athena | Concentrates her defense on one threatened teammate. |
| Sun Wukong | Spends 3 energy to strike the rearmost enemy in each other column for 2 damage while retaining his basic attack. |
| Werewolf | Grows more dangerous after a kill, giving both players a reason to watch low-health fighters. |
| Medusa | Stops one basic attack. The rival’s skill still works. |
| Anubis, future trial | Turns casualties into opportunities and can bring back a fallen ally. |
| Loki, future trial | Disrupts positioning, separating defenders from the allies they were protecting. |

These roles create different team strategies. A player could build around keeping one archer alive, flooding the board with summons, punishing clustered formations, or deliberately sacrificing allies. A new character is exciting when it changes what an existing team can do.

### Rarity and the value of a new character

The [current proposal](roster.md#proposed-collection) has 45 Commons, 24 Rares, 15 Legendaries and 6 Mythics. The six confirmed Mythics are **Sun Wukong, Odin, Buddha, Grim Reaper, Zeus and Ra**. **Santa Claus** is confirmed Legendary. After five cuts, [18 candidates remain for 14 Legendary spots](roster.md#legendary-shortlist). Four further cuts are proposed. Any eight different fighters can share a deck. Keep pack odds identical when comparing the labels. Separately test how many days of play it takes to earn a new Mythic.

**Chosen direction.** Rare heroes can be individually stronger and enable powerful combinations with visible setup and counterplay. Aim for comparable team strength after accounting for deployment timing, energy gained and skill costs. Avoid a built-in competitive bonus for owning more rare cards. A Mythic can win a duel against a Common and still be a poor choice if the team needs energy to rescue an ally.

A skilled player with a starter collection should be able to beat a substantially less skilled player with a full collection consistently. Players who own everything should still choose specialists for what they do in battle. A Common that counters summons should sometimes earn its place over a second Legendary.

Test equal-skill matchups separately from matches with a skill gap. Compare starter, freely earned and full collections under the same rules. Track which cards actually enter play, which counters new players can obtain, and how often a better decision could change a loss. If paid packs accelerate access to a competitive advantage, make that tradeoff explicit.

### Would you play the card you just pulled?

The captain gives a new favorite immediate value. A player can guarantee the card in their very next opening hand and still choose when to use it. Wukong can slide to the center and use his clones to threaten both flanks. Hercules can knock out a fresh 5 HP enemy in his column in one exchange with his skill. The question for Hercules is whether players enjoy setting up that hit enough to build around him.

**Proposed pack test.** Use a mock collection of the seven Commons and Athena from the [provisional rarity study](playtests/deck-playtests.md#what-the-deck-restrictions-change). Let players learn that team, then give them [Wukong or Zeus](mythics-v2.md#card-text). Alternate which hero comes first. Leave their current deck intact and offer no bonus for using the new card.

1. **At the reveal**, ask what they want to try. Observe whether they change their deck, choose the hero as captain or keep playing their existing team.
2. **After the first fight**, ask which play they remember and whom they would pair with the hero next. Track voluntary reuse in a later session, including after a loss.
3. **Give them the other Mythic.** Can they see a reason to use both, switch between teams or revisit an older partner? Compare unrestricted decks with a separate group allowed one Mythic. Watch whether that limit makes the second pull feel redundant.

Record why players equip a card. “I want to try that rescue again” and “I can’t win without it” can produce the same pick rate. Check the latter against match results. This exercise tests interest in playing and collecting the cards. Willingness to pay remains an open question.

## One shared territory per match

Start V1 in the neutral Colosseum. Later, test locations that introduce a single rule for both teams. There are no separate territories to capture. The objective stays focused on the fight.

A territory could be randomly selected and revealed before players finalize their opening hands. Keeping it visible for the entire match lets both sides plan around it. A redraw or a small reserve of alternate characters could help players adapt.

| Possible territory | How it could change the fight |
|---|---|
| Underworld | Each side’s first fallen character returns with a little health. Decide who should get that second chance. |
| Bifröst | Extra movement lets players rotate injured defenders or spring a surprise flank. |
| Fruit Mountain | Summons survive longer, making a temporary clone a credible defender. |
| Valhalla | A fallen ally briefly strengthens the survivors. An early sacrifice might set up a comeback. |
| Sherwood Forest | Backline attacks are stronger, increasing the value of protection and disruption. |
| Colosseum | Ordinary combat. A useful baseline for learning the game and testing balance. |

The best territories give both players a new decision. A bonus that practically awards the match to whoever brought the right mythology would be a poor fit.

## Building a team

Both players make their own roster choices. They can both bring the same character, and neither player loses access because the other deployed that hero first. Different collections, team plans, and draws should produce variety naturally.

**Version 1 · Constructed deck.** Choose any eight different fighters from your available collection and name one captain. That completes the deck. Skip dollar prices, team totals and rarity limits. The [design review](design-review.md#version-1) explains how the former budget constrained the first twelve fighters. The [deck playtests](playtests/deck-playtests.md) compare one Mythic, flexible rarity slots, smaller teams and a cost in lost reinforcements.

Start with the captain and two random teammates. Deploy one card from hand each round for five rounds. Keep unplayed cards and draw one new card at the start of rounds two through five. Seven cards are seen, five enter play and the survivors fight to the finish. The captain guarantees a card in hand with its usual stats. Deploying it is optional.

**First test.** All three cards are playable from the start. Each fighter brings the energy printed on the card when deployed. Florence brings 5, Tin Woodman brings 3 and Wukong brings none. Save up to 6. Unplayed cards contribute nothing. See the [two opening orders and Florence’s rescue](rules-v1.md#does-the-opener-change-the-result).

## How a match ends

**Last team standing wins.** A player who loses every deployed fighter early can still bring in their remaining reinforcements. Once deployment ends, surviving teams keep fighting until only one remains. A late rescue or a well-timed interruption can decide the entire match.

Watch for early leads that become impossible to overcome, defensive stalemates and simultaneous knockouts. V1 tests a closing clock with unavoidable damage after rounds seven and eight. A double wipe after reinforcements run out or two teams still standing after round nine means a draw.

## Playing alone and with friends

Live 1v1 is the starting point. Someone visiting an empty lobby should also be able to start a satisfying match against a bot immediately. Different opponents could have recognizable habits, such as guarding a fragile attacker or saving a stun for the player’s strongest ability.

| Mode | Character access |
|---|---|
| Regular matchmaking | Owned characters plus a rotating selection anyone can use for free. |
| Private friend lobbies | Full roster for everyone. A friend should be able to join by link and compete immediately. |
| Ranked, much later | Collection ownership matters. Avoid universal access. Decide whether the free rotation applies when ranked is closer. |

A future three- or four-player free-for-all could use rotating opponents or a shared battle. Preserve the same core decisions and make targeting understandable. Start with 1v1 and solo play.

### Solo progression

A mythology campaign could teach mechanics through opponents. Fight through a region, learn how its characters work, and recruit them by overcoming their signature strategies. Defeating Medusa could unlock her card and give you a chance to use the very trick that made the encounter difficult.

A longer expedition mode could offer branching fights, new recruits, healing, and temporary upgrades. A relic might duplicate your first summon or let you preview an enemy deployment. These runs are a good place for wild combinations that would be difficult to balance in competitive play.

## Collection, packs, and progression

Pantheon could give players something to keep building after finishing the daily Gauntlet and Draft. A shared account could reward play across all three modes while keeping the daily challenges accessible regardless of collection size.

### Starting a new account

**The first collection comes from a randomized pack opening.** The player should get to discover their team before learning the details of deck construction. A new friend should be able to open a very different team and still have a fair shot.

**Proposed approach for testing.** Randomize the identities of the cards while giving every starter opening comparable opportunities. Treat the complete set of starter packs as one collection when checking it.

1. **Draw a standout hero.** Give each player a surprising centerpiece from a comparable range of rarity and individual strength. The player gets the excitement of discovering who they pulled.
2. **Include a useful partner.** If the centerpiece is Fenrir, include someone who can soften up a target. If it’s Wukong, include a defender like Leonidas who can hold the center and bank energy for Monkey Army. Randomly choose among several suitable partners.
3. **Complete a playable roster.** Include frontline durability, reliable damage, useful support or disruption and teammates who can power the featured skills. Avoid duplicates in the initial opening. Leave room for unexpected combinations.
4. **Check the whole collection before revealing it.** Confirm it contains at least eight distinct fighters, including the standout hero, with useful choices left over. Replace picks that leave a gap. Never depend on the free rotation to complete a starter deck.
5. **Recommend a first deck.** Offer a ready-to-play lineup, explain one combo in plain language, and let the player edit it. When they open a new fighter, offer [“Build around this fighter”](playtests/deck-playtests.md#what-marvel-snap-suggests) using their collection. An optional choice of a free recruit after the first few matches could help them shape their team.

For example, one friend might pull Fenrir and Robin Hood and win by setting up kills. Another might open Wukong and Athena and protect Wukong while his clones attack both flanks. Both openings should be exciting for the team they make possible.

Role coverage alone cannot guarantee balance. Simulate many starter collections against each other across several territories and check actual beginner matches. Look for collections that consistently struggle, combinations that dominate, and hands that leave players with no useful choice. Adjust the starter pool and pairing rules before finalizing pack sizes or odds.

### Duplicates and Shop Coins

**Current direction.** Keep the starter opening free of duplicates. In regular packs, duplicate Commons and Rares automatically convert into Shop Coins. Show the amount gained at reveal. Players can also buy Shop Coins with money and spend the same balance on character packs or cosmetics such as card backs, profile frames and victory effects. Coins have no use during a duel. Extra copies never raise stats.

**First test.** Assume one fighter per regular pack and a price of 100 Shop Coins. These values are proposals. Legendary protection is still open.

| Rarity | Result when rolled |
|---|---|
| Common | Unlock a new fighter or receive 5 Shop Coins for a duplicate. |
| Rare | Unlock a new fighter or receive 15 Shop Coins for a duplicate. |
| Legendary | Recommend a new Legendary until all 15 are owned. |
| Mythic | Always unlock a missing Mythic until all six are owned. |

Draw the tier first. Choose uniformly from the whole tier for Commons and Rares, or from the missing fighters for a protected tier. Protection changes which fighter appears within a tier. It leaves the chance of rolling that tier unchanged. If a protected tier is complete, show a fixed cosmetic reward or coin grant before purchase instead of rolling another copy. Set that reward before testing sales. Once the full collection is complete, retire character pack purchases for that player.

**Why protect Legendaries?** After collecting 10 of 15, two thirds of unprotected Legendary pulls would repeat. Commons already slow completion. Starting with none, 45 independent Common pulls from 45 equally likely cards yield about 29 different fighters and 16 repeats on average. At 5 coins each, 20 duplicate Commons fund a pack. Keep a way to earn a missing favorite through play so the last Common does not become the hardest card to get.

Use the same odds and guarantee progress for the same pack regardless of how the player obtained it. Show the odds, eligible rewards, repeat payouts and the price in coins with its real-money equivalent before purchase. Track how often an entire opening yields only coins and whether players still enjoy collecting late in the season. Real-money pricing, pack odds and guarantee timing remain open.

### Long-term progression

**Launch with collection-based progression.** Unlock more characters and team strategies. A newly acquired character has the same base combat stats as a longtime player’s copy. No permanent stat leveling or duplicate upgrades at launch.

- Let players earn randomized character packs through battles, daily modes, quests, and campaign milestones. A player might pull Anubis and revisit a summoning team because they can now revive its fragile summoner.
- Offer themed packs for a particular mythology or playstyle and a reliable path toward a favorite character through campaigns, direct unlocks, or useful credit from duplicates.
- Let mastery track achievements such as finishing two enemies with one Monkey Army or saving an ally from a lethal hit.
- Keep permanent PvE-only upgrades and unlockable alternative abilities open for later. Temporary expedition upgrades can be explored independently.

## Monetization direction

The main paid value should come from collecting characters, trying new teams, and getting more game to play. The artwork is AI-generated and helps give the cards personality. Selling alternate pictures has little appeal as the foundation of the business.

| Option | How it could work |
|---|---|
| Shop Coins | Buy more coins to supplement duplicate rewards. Spend coins on packs or choose a specific cosmetic at a visible price. |
| Optional rewarded ads | After a match or in the collection screen, choose to watch an ad for a bonus pack or progress toward one. A player can always skip it and keep playing. |
| Direct recruitment | Pick a particular character or buy a themed starter team with known contents. This gives players an alternative to chasing one card through random pulls. |
| Adventure expansions | Sell additional solo regions, encounters, or expedition paths if players enjoy the campaign. |
| Progression pass | If repeat play supports it, offer a track of packs, choice rewards, and extra challenges alongside free rewards. |

The main tradeoff is collection value versus competitive fairness. Access to more characters can be a real advantage even when every card has the same stats for everyone. Test starter teams against established collections. Check whether the free rotation fills common gaps and whether newer players can earn practical counters through play.

Use the [duplicate and Shop Coin rules](#duplicates-and-shop-coins) when testing pack size and frequency. The [earned-pack example](roster.md#how-often-should-a-mythic-appear) illustrates the difference between the number of Mythics in the collection and the chance of finding one. Pack odds remain open.

## What to test first

**Paper results.** In the [Astra duels](playtests/paper-duels.md), the side that never spent energy won once in seven challenges. Two attackers on 1 HP dealt lethal damage before falling. The opponent could reverse that line with the same draw. Keep V1 unchanged for the first human session. See whether players discover the [round-four defense](playtests/paper-duels.md#a-defense-using-the-same-draw) unaided. Then try allowing the stronger lineup to spend on just one turn.

**Six-Mythic follow-up.** In [ten Sol duels judged by Astra](playtests/mythics-v1.md#opposed-trials), six-Mythic decks won four times. Replays against fixed responses reproduced all four wins with one paid skill or less. Try the sixth-round decisions from A and F with people. Check whether they discover a better slide, and whether the player facing it adapts on a rematch.

For the current [two-person session](playtests/table-session.md), use the [three presets](playtests/table-session.md#optional-rematch-presets) and the neutral Colosseum. The following exercises use the original cards. Leave the clock off. The worked examples give the facilitator a reference. Let players make their choices before showing them the outcomes.

1. **Try both opening orders.** Give one player Leonidas and Wukong together. Against Tin Woodman followed by Werewolf, [reverse the first two arrivals](rules-v1.md#wukong-first-can-take-away-an-enemy-attack-next-round). Ask what each opening gained and cost.
2. **Play a full duel and swap sides.** Use the [same opening hands and draws](playtests/deck-playtests.md#duel-one--win-without-pressing-a-skill). Have the team with Tin and Wukong pass on skills while the other player looks for a counter. Replay with both players free to spend. Record the first decision that changed who survived.
3. **Shuffle and let both players choose freely.** Try both mixed decks against the team with the strongest basic attacks. Record which captain each player chose, whether they spent energy, and whether the loser asks for a rematch. If one fighter dominates across different draws, tune that fighter and repeat before adding more rules.

The most useful questions after a match are simple.

- Can each player explain which decision changed the outcome?
- Which fighter did they guarantee, and did they always deploy that fighter at the first opportunity?
- Did anyone care enough about a wounded character to change their plan?
- Could the player who fell behind see a believable comeback?
- Did the territory influence the choices without deciding the winner at the start?
- Did spending energy on several abilities feel as useful as saving it for one big move?
- Could a new player open packs, understand one combo, and start playing without a deck-building tutorial?
- Which character would each player want to try next, and why?

If someone immediately wants a rematch because they know where they should have placed Athena, the core idea is working.
