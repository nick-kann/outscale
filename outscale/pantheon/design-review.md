# OUTSCALE · Pantheon design review

**Design review** · Pantheon, 1v1 first · 28 December 2026

**Evidence** · The [working concept](concept.md), the earlier *Live Battle Hosting Costs* discussion, the commercial game and its audits, published design retrospectives, independent reviews and hand-worked examples. In the [opposed paper duels](playtests/paper-duels.md), a team using only movement, basic attacks and free effects won one of seven challenges. No Pantheon prototype, human player study or automated simulation has run.

<a id="version-1"></a>
## Current direction · Version 1

**Use the [frozen rules](pantheon-1.md) for the next duel.** The original review below is retained as a record of earlier alternatives. Its $20 cumulative allowance, five visible fighters, fixed energy refresh and [paper matches](#matches) belong to that study. They provide no balance results for V1.

### Chosen in discussion

- **Unrestricted constructed deck.** Any eight different fighters regardless of rarity. Open with the captain and two random teammates, then keep two and draw one before each of rounds two to five. One arrival per round for five rounds. All cards in hand are playable immediately. No deck budget, round unlocks or deployment currency.
- **Collection.** Strong individual heroes and exceptional combinations with counterplay. Target comparable team strength across rarity mixes. [Shop Coins](concept.md#duplicates-and-shop-coins) come from duplicate Commons and Rares or direct purchase and buy packs or cosmetics. Protect Mythics. Test Legendary protection too. Prices and unlock rates remain open.
- **Priorities.** Friend duels with immediate bot access, then solo progression, then competitive matchmaking. Keep full fighter access in friend rooms and keep the daily games separate.

### Chosen for V1 · No deck budget or rarity limits

Keep the [current 90 fighters](roster.md#proposed-collection). All six confirmed Mythics can share a deck with two other fighters. Keep rarity restrictions as experiments only. The [six-Mythic trials](playtests/mythics-v1.md#opposed-trials) expanded the test pool from 12 to 17. The stack won four of ten selected games. All four wins have a zero- or one-cast replay against fixed replies. Compare those lines with the [second Mythic draft](mythics-v2.md#what-to-test-first). Preserve the original rules and logs. Test changes to signatures separately from stat adjustments and let both players adapt.

**Choose eight different fighters and name a captain.** Print each fighter's energy gain directly. Remove dollar prices from Pantheon, including the builder and ability descriptions. Keep the existing gains, skill costs, cap of 6 and round-one skill orders. David's shot uses the target's printed gain of +0 through +2, preserving exactly the same five eligible targets in the [test roster](rules-v1.md#twelve-fighters-for-the-first-table-test).

The $22 proposal limited which fighters could share a deck, even if they never fought together. Energy limits what the team can do after a player actually fields them. With the previous mapping of gain = 7 − price, the top-five cap guaranteed every possible set of five would bring at least 35 − 22 = 13 energy before overflow. That barred a player from deliberately trading skills for stronger basic attacks. The cap also protected beginners from facing stacks of fighters with powerful free effects. Test that risk directly.

**Deck count.** Enumerate all eight-card subsets of the proposed twelve, ignoring captain and order. For each subset add the five highest old prices. The results measure available choices only. They say nothing about win rates or a larger roster.

| Decks | With the $22 rule | Without it |
|---|---:|---:|
| All eight-card sets | 67 | 495 |
| Containing Wukong | 7 | 330 |
| Containing both Wukong and Hercules | 0 | 210 |

Every legal Wukong deck under the cap required David, Florence, Leonidas, Mulan and Robin Hood together. A player who pulled Hercules could never add him alongside Wukong, even with the six least expensive remaining cards. Their five highest prices would total 7 + 6 + 4 + 3 + 3 = 23. Let the player try the pair and discover which teammates help them.

### Can a team ignore energy?

The strongest case for a budget is a team with durable fighters and few skills to pay for. Try this order from the [third test deck](rules-v1.md#first-test-decks). This is an energy calculation assuming the fighters survive, targets remain legal and the draws cooperate.

| Arrival | Gain | Order | Energy left |
|---|---:|---|---:|
| Tin Woodman | +3 | His resistance is passive. | 3 |
| Hercules | +1 | Spend 3 on his extra hit. | 1 |
| Wukong | +0 | His copy protects a partner for free. | 1 |
| Werewolf | +2 | Spend 3 on Hercules again after his rest. | 0 |
| Athena | +2 | Spend 2 to shield a teammate. | 0 |

Those five bring only 8 energy but still have 40 starting HP between them, three automatic signatures and enough energy for three useful orders. The [adversarial paper duels](playtests/deck-playtests.md) try them in a different order. The stack wins without using a skill, loses to a different response from the same shuffle, then wins by spending 5 energy. Repeat with swapped pilots, varied draws and starter collections.

**Deck limits.** Keep eight distinct fighters and five deployments for the first test. Flexible rarity slots still let a player field every automatic effect and win the first script without spending energy. A [shorter deck](playtests/deck-playtests.md#when-a-mythic-takes-two-slots) makes combinations easier to draw. Charging whole reinforcements removes late decisions. Start with [changes to individual cards](playtests/deck-playtests.md#balance-on-the-cards). If several different Mythic pairs repeatedly crowd out alternatives after tuning, compare a single optional Mythic slot. Keep Rare slots unrestricted unless they independently cause trouble.

**Timing still matters.** Any noncaptain appears in the opening hand with probability 2/7 and by round five with probability 6/7. Being captain primarily guarantees timing. Check for a mandatory opening pair and track whether people pick [David over Mulan](rules-v1.md#which-fighter-should-lead) with both available. Compare [reversed openings](rules-v1.md#does-the-opener-change-the-result) to see when Wukong's extra attack is worth giving up his one chance to protect a partner.

### A full V1 paper duel

Use the [first two test decks](rules-v1.md#first-test-decks), replacing Medusa with Werewolf for this matchup. This is one constructed line of play. Neither player knows the other's draws or orders. They see captains at the start and each new formation before choosing skills. Hold positions fixed after placement to isolate the effect of the opening order.

- **A** starts with captain Wukong, Leonidas and David. Draw Robin, Tin, Athena and Florence in order.
- **B** starts with captain Tin, Werewolf and Hercules. Draw Mulan, Robin, Blackbeard and David in order.

Each column lists the front fighter first. A lone rear fighter stays in back and can be targeted. Energy is shown after orders. Skills rest for the following round. The table includes all orders, casualties and surviving HP.

| Round | Placements and orders | A after combat | B after combat | Energy A / B |
|---|---|---|---|---|
| 1 | Leonidas braces against Tin in the center. | Center Leonidas 7 | Center Tin 6 | 2 / 3 |
| 2 | Wukong joins behind Leonidas and catches one hit. Werewolf joins behind Tin. | Center Leonidas 5, Wukong 9 | Center Tin 1, Werewolf 7 | 2 / 5 |
| 3 | David and Hercules enter right front. Both use their damage skills on each other. Leonidas braces. David and Tin fall. | Center Leonidas 3, Wukong 9 | Center Werewolf 7 · Right Hercules 3 | 2 / 3 |
| 4 | Athena enters right front and shields Leonidas. Blackbeard joins behind Hercules and blasts center. | Center Leonidas 2, Wukong 7 · Right Athena 3 | Center Werewolf 2 · Right Hercules 1, Blackbeard 6 | 2 / 2 |
| 5 | Florence joins behind Athena. Heal Leonidas and brace. B puts David in front of Werewolf, shoots Wukong and uses Hercules against Athena. David, Hercules and Athena fall. | Center Leonidas 3, Wukong 4 · Right Florence 5 | Center Werewolf 2 · Right Blackbeard 6 | 1 / 1 |
| 6 | Both gain 3. Blackbeard blasts center. Werewolf and Leonidas fall together. | Center Wukong 2 · Right Florence 3 | Right Blackbeard 5 | 4 / 0 |
| 7 | Wukong and Florence hit Blackbeard for 4. He hits Florence for 2. The closing pulse takes the last HP from both Florence and Blackbeard. | Wukong 1 | No survivors | 6 / 3 |

**Replay with Wukong first.** Slide him back on round two and brace with Leonidas. Tin falls a round earlier. Leonidas cannot brace in round three, but only Werewolf hits him. By round four Werewolf is dead too. Keep the other orders. After round five A has Leonidas 5, Wukong 2 and Florence 5 against Blackbeard alone. Their combined 6 damage ends the duel in round six even as his blast kills Wukong. The two extra HP from saving the copy were worth less here than taking away an enemy attack.

**Replay round five with Tin instead of Florence.** Start from the table. A can still brace, but without the heal Leonidas falls. Blackbeard's next blast plus Werewolf's basic kills Wukong in round six as he kills Werewolf. Tin has 6 HP against Blackbeard's 4. After round seven and its pulse they have 3 and 1. Blackbeard can blast again in round eight. His basic deals 2 and his blast deals 1 through Tin's resistance. Both die. Trading the healer for the sturdier fighter turned a win into a draw under these orders.

**Watch the energy cap.** In the first line A loses 1 energy on each of David's and Florence's entries. In the Wukong replay Florence loses 3. Ask whether the player wanted Florence for the heal even with the overflow.

### Alternatives and research

Three independent Astra reviews favored giving premium plays visible conditions and specialists immediate tactical jobs. They differed on fixed energy, automatic effects and whether to guarantee a pair. Giving each fighter a printed energy gain rewards actually deploying them. The deck count above is a separate reason to test that tradeoff on its own.

| Alternative | Reason to set aside for V1 |
|---|---|
| Fixed energy with strong entry effects | Simple, but every weaker fighter needs a signature strong enough to justify its slot. |
| Guarantee a pair instead of one captain | Builds interesting partnerships but makes a rehearsed first two turns even more reliable. |
| Deploy two weaker cards at once | Two bodies supply two recurring attacks, two targets and two skill options. This also staggers the end of reinforcements. |
| Separate deployment savings or round unlocks | A second meter adds arithmetic. A schedule removes legal choices and rewards routinely picking the largest available body. |

- [GWENT’s provision retrospective](https://www.playgwent.com/en/news/41252/gwents-design-01-provision) describes cheap filler and the value of situational answers. [Its deployment examples](https://www.playgwent.com/en/news/46889/patch-notes-10-12) show how an arrival can depend on a board already in play.
- [Flesh and Blood’s sealed pool guide](https://legacy.fabtcg.com/en/articles/guide-building-sealed-pool/) describes choosing between attack power and resource production. In Pantheon the weaker body stays in the fight and brings energy for teammates.
- [Wizards’ companion change](https://magic.wizards.com/en/news/announcements/june-1-2020-banned-and-restricted-announcement) ties guaranteed access to concerns about repetitive patterns. [Marvel Snap’s balance notes](https://marvelsnap.com/november-9th-balance-updates/) explain why a widely used answer deserves attention even if its aggregate performance is average. Track which alternatives players pass up as well as who wins.

## Original review and paper trials

## 1. Executive assessment

**I would pursue Pantheon. I would fund the duel first and put the collection on hold.** The best reason to play it a second time is a particular fighter you could have saved.

In [the second paper match](#match-2), Wukong sends a copy to take a blow for Blackbeard. Blackbeard survives at 1 HP. Next round, the winning move is to send him across the board to die. He draws five damage away from Robin, fires a final broadside and leaves Robin alive to shoot past a defender. Leave Blackbeard where he is and the same orders lead to a draw.

That is the game I would try to sell a friend on. Three familiar characters become a team through two decisions the player makes. If a kill cancels every pending attack, or unused attacks spill into the next target, the player may never get to tell that story.

My recommendation for the first playable test is **two different, visible teams of five, one arrival per round, a 2×3 formation each, two shared energy and simultaneous strikes**. A rival can read your formation before choosing skills. Damage sticks. After the fifth arrival, fight to the last survivor under a visible closing clock. Target three to five minutes for a familiar duel. Give a beginner as long as they need against a bot.

Three design choices matter most.

1. **Spend the deck budget on fighters who will actually fight.** Show all five. Limit how much of the roster can arrive early. For repeat casual play, my leading candidate is two favorites plus a choice of two randomly offered trios. Put that surprise before the battle. Keep fully chosen teams as a control and as the competitive alternative.
2. **Make lethal damage a trade by default.** A doomed fighter still attacks. Restrict control to an announced part of a turn. This gives both players a reason to plan even when a casualty is certain.
3. **Make rare heroes individually superior. Aim for equally competitive teams after all costs.** I would deliberately sell access to more strategies and more adventures. I would reject a systematic advantage for the team with more purchased cards, even a small one. [The rarity analysis](#rarity) explains why one deployment per turn already makes concentrated power special.

**The shakiest part of my own proposal is shared energy.** Across the four hand-written matches there was only one split spend in 44 player turns with energy. The [isolated order test](#orders) below is as important as the full duel. If two cheap skills rarely compete with a big one, simplify to one skill per team.

The strongest early signal would be someone who just lost voluntarily playing the **same** matchup again, with no prize, and trying something different. A second game bought with a free pack answers a different question.

[Design risks](#risks) · [Formats](#formats) · [Duel rules](#rules) · [Paper matches](#matches) · [Rarity](#rarity) · [Progression](#progression) · [Player experience](#experience) · [Technology](#technology) · [Roadmap and experiments](#roadmap) · [Decisions](#decisions)

## 2. What already works

- **A team has a history.** In [Gauntlet](../gauntlet/rules.js), a fighter's prior use, rest and partner affect a later fight. Pantheon can turn that planning into something visible. A 1 HP archer protected by the same warrior for three rounds has earned the player's attention. A board reset or points for winning individual rounds would erase much of that value.
- **A favorite can be a plan.** The [roster philosophy](../README.md#roster-philosophy) asks what a player expects a character to do and what else they could have bought. Robin shooting a wounded target behind a shield wall and David threatening an expensive giant pass that test without a six-stat tutorial. Keep independent choices and allow overlap. A race to claim Wukong devalues the reason someone built a team around him.
- **The player can read a threat, then answer it.** The best part of the proposed round is the pause after deployment. It separates a bad formation read from a bad tactical decision. A player can be wrong about the arrival and still find a save.
- **OUTSCALE already has a language for surprise and explanation.** Use the foil reveal when a character joins a collection, the three-column layout for the fight and the Gauntlet fight report's cause-and-effect text after a reversal. Seeing an archer draw a bow and seeing whom the arrow hit should agree with the numbers.

<a id="risks"></a>
## 3. Where a good player could ruin it

The biggest risk is **compounding action advantage**. A surviving fighter provides another basic every round, another body to intercept damage and another way to spend energy. Its killer may also get a buff. A player can still have four rounds of input left after effectively losing. The next risk is that twelve cells, ten skills and two hidden commitments make that loss impossible to diagnose. The third is selling the apparent cure in a pack.

| Attempt to break the game | First defense and what it costs | What would make me change it |
|---|---|---|
| Put three gods in a large deck and leave the cheap cards at home | Field the entire five. Count dead recruits against the arrival limit. Sacrifice cannot buy back points. Fewer surprise bench picks. | If team selection feels solved, offer a choice of complete teams before play. Reprice the final five after any substitution. |
| Always lead with a 2, then a 6. Use the cheap card as a ticket | Test against 3→5 and 4→4. Give the 2 a reason to be saved for later. A 7 already waits until at least round three. | If 2→6 wins across counters, compare a round-three gate on 6+ or a delayed signature. Both weaken the thrill of a big arrival. |
| Kill one unit early and chain kills, energy and attacks | Simultaneous strikes, no kill energy, no bonus deployments, no spillover. A lone survivor can still trade. | If losing the first body effectively ends the duel, test a small universal defensive order for a short-handed team. Watch for deliberate sacrifices to claim it. |
| Camp two attackers in the safest column | A defender can absorb excess damage. A column blast punishes protecting a carry in a stack. One move gives the opponent time to read a pattern. | If avoiding stacks requires owning Blackbeard, the board has failed. Test a common positional answer, then compare a two-column board. |
| Dump every hit into the same victim through fallback targeting | Lock basic targets before orders and waste overkill. The defender can bait it. Some attacks will look wasted. | If players cannot predict cross-column shots, show one shared fallback arrow. If still opaque, try one manual focus order that costs energy. |
| Alternate stuns or interrupt every expensive move | Medusa can stop a basic only. Skills still land. Limit denial to one basic per team per exchange and keep only one controller in the initial pool. | Before adding a second controller, test immunity for the following round versus no second controller. Immunity adds tracking. |
| Alternate two best skills on cooldown | Recovery stops immediate repeat casts. It cannot stop an A/B/A/B script. Give big attacks visible conditions and defense real targets. | Pit a fixed rotation against adaptive play. If close, change target conditions before adding more resources. |
| Heal forever, stall for a draw, or hide behind temporary bodies | Temporary wards, one treatment, no stacking wards, a closing clock and no victory credit for copies. Late sustain loses some value. | Record consecutive no-damage rounds and drawn endings by matchup. A faster clock can also favor teams that hoard large bodies. |
| Turn every final order into a secret coin flip | Expose targets, cooldowns and conditions. Keep most choices useful against multiple replies. | Two identical 3 HP allies each face 2 damage. A hidden +1 versus a hidden shield on one ally is pure guessing if their futures are identical. Limit the shot by row, wound or a prior visible mark. |
| Farm summons for kills, sacrifice triggers or infinite revival | A copy is a temporary interception, never a recruit, casualty or source of triggers. Keep resurrection out of the first set. | If players want a real army, try one expiring token in an expedition first. Reserve a cell for the next arrival and prevent recursive triggers. |
| Learn the best opening from a guide and never adapt | Public benches expose counters as well as combinations. Changing the enemy should change good plans. | Measure first-two sequences by opposing team and skill. If everyone follows one script, change the counter or the opening, before adding random misses. |
| Reroll accounts, dodge poor offers, or keep a tiny collection to force draws | Curated starters, a free exchange, a common recruit pool, and offers held through requeue. Keep opponent identity hidden until the team is locked. | Track abandoned offers and returns. Punishing a phone disconnect to prevent a reroll can cost more players than the exploit. |
| Force a disconnect, run down every timer or use lock speed as information | Private locks, common deadlines, a deterministic fallback, reconnect and an end to repeated missed inputs. | Compare the time waiting with time deciding. A hard clock can exclude readers and players with motor impairments. Keep untimed practice and slower rooms. |

A weaker but more subtle failure is **fake variety**. The [Gauntlet distribution audit](../balance/gauntlet-distribution.md) found that Athena appeared on nine days but could fight on a sweep on only one. Equal exposure hid unequal usefulness. In Pantheon, even a 100% deployment rate tells us little when deployment is compulsory. Ask which card someone would miss if it were replaced.

<a id="formats"></a>
## 4. Three games worth comparing

These are alternatives for one audience. Splitting a small population across three public queues would make all three worse.

| Criterion | Short duel | Competitive duel | Recommended everyday duel |
|---|---|---|---|
| Team | Pick one of two loan squads of four | Build five, see all five, public lists. Later allow one pre-series substitution with the budget checked again | Choose two favorites, choose one of two offered trios. Both fives public at lock |
| Play | Two columns, one reinforcement, one skill per turn, no energy arithmetic | Three columns, one move, shared energy, public cooldowns, side changes between games | Same core combat as competitive. Plain territory first. No midgame draw |
| First minute | Fastest. Easy to read, limited ownership | Slowest if asked to build from scratch. Offer a saved team | Instant loan team on a link. Returning player has one small draft |
| Skill and agency | Timing one skill and saving a body. Few ways out of a bad matchup | Strongest preparation and opponent learning. High risk of rehearsed openings | Adapt the support cast while preserving the plan. Possible forced core pair |
| Replay and fairness | Low draw variance, repeats quickly | Strong rematches. Large collections can buy more matchup options | New team puzzles. Offers may decide too much. Give everyone the same eligible support pool |
| Phone and AI burden | Low. Target 2–3 minutes | Higher. Target 4–6 minutes per game plus preparation | Moderate. Target 3–5 minutes. Bot can use the same combat decisions |
| When to choose it | If players understand rescues but give up on ordering | If deliberate rematches and deck tuning beat the appeal of new offers | If people keep a favorite, vary the other three and still want to replay a loss |

**My sequence differs from my destination.** Start with the competitive duel's open five using two prepared teams. That isolates the fight at very low setup cost. Later compare the following acquisition formats with that same board, team size, budget and clock.

### Constructed draws versus guaranteed recruits

**Draw trial.** Build five. Show both lists. Privately draw three without replacement, choose a legal lead, draw one before rounds two and three, and deploy all five. Test one optional exchange of a single card into the remaining two after the territory reveal. If no arrival fits, expose the cheapest legal reserve to its owner and exchange it for the highest-cost card in hand, breaking ties by fixed list order. Record every repair. This is a real cost of combining draw uncertainty with arrival limits. A stronger safeguard deals two legal leads first, then a random third.

A legal team costing **2, 3, 5, 5, 5** has ten possible three-card hands. One has no legal lead, six have exactly one and three have both. Redrawing only illegal hands still forces the lead in six of nine accepted hands. Guaranteeing both leads makes the early part close to an open team. By round three the hand is already complete. That is a poor exchange of agency for two rounds of suspense. A larger deck gives the draw more room to matter, but reopens the filler problem. In an eight-card, 30-point deck of 6, 6, 6, 4, 2, 2, 2, 2, the strongest five total 24 against a uniform five's expected 18.75. A spending cap on the actual five would prevent that excess.

**Favorite trial.** Choose two distinct owned or loaned recruits. Offer two complete trios from a shared pool, excluding those two. Each must fit, have a plausible frontline and damage plan, and give at least two legal leads in the final five. Show the two plans side by side, such as “Hold the column” or “Reach the back row”. Screen viable combinations before offering a core. If only one trio fits, widen the free pool or flag the pair before selection. Match offer strength and total cost as closely as possible. Allow independent overlap, keep both trios through a canceled search and reveal the selected fives together. A supporter borrowed this way lasts for the match. A rematch can keep the exact five. Persisting a favorite as a guaranteed pick is a benefit of owning it.

**Which should win?** I prefer the favorite trial because the player knows the hero they came for will matter. If the same pair always enters first, or a weak offer reliably decides the result, move to open constructed five with optional suggested teams. Compare an identical final five in open and draw conditions first, then compare different ways of choosing that five. Otherwise attachment, opponent knowledge and draw luck are impossible to separate.

<a id="rules"></a>
## 5. A complete duel to put on paper

**What a friend needs to hear**

> “Send one fighter each round. Put someone in front to take the hit. You both see where the attacks are going, then secretly spend two energy. Everyone strikes together. After five arrivals, the last team alive wins.”

### Before combat

- A link opens a guest seat with a ready team and one sentence about its combo. No sign-up, deck editor, shop or tutorial gate. A solo player can start instantly or try a skippable rescue. A player with time can inspect both teams.
- Use **Colosseum**, with no effect. Each team contains five different recruits costing at most **20 team points**. Opponents may share recruits. Both lists, all stats, remaining reserves, ability text, cooldowns and arrival limits are public. Keep hidden ratings in the daily modes. An opponent's HP cannot be a guessing test here.
- Use three shared columns numbered **1, 2, 3** in the same left-to-right order on both screens. Each side has a front and rear cell in each. Adjacent to the center line means front. A rear fighter attacks normally and can be hit when its own front is empty. No range, speed, armor or row damage multiplier.

### The round

1. **Place together.** In round one privately choose a lead worth at most 4. Both start center front, trade basics and skip skills. Six cells would offer no meaningful target choice yet. From round two each player may slide **one survivor to any empty friendly cell**, then must put one reserve in an empty cell through round five. No swaps, retreats to hand or passing an arrival. Positions persist. After round five, allow the slide without a deployment. Lock secretly, then reveal both formations.
2. **Check arrival cost.** Total points brought in so far, including the dead, cannot exceed **4 / 8 / 12 / 16 / 20**. Spending less is fine. Show “Can arrive now” and “After this pick, up to 5 next round” on the bench. There is no payment from skill energy. A 2 can bring a 6 next, a 3 can bring a 5, a 4 can bring another 4. No 7 can enter before round three. Choosing the 2 leaves it facing the first hit.
3. **Read the arrows.** Every fighter aims down its column at the front enemy, otherwise the rear. If both cells are empty, take the nearest occupied column, then its frontmost fighter. Only a center shooter facing two occupied flanks can tie. A visible arrow favors column 1 on odd rounds and 3 on even rounds. Both seats use the same arrow. Compare with a fixed arrow if the alternating one is forgotten. Lock these targets for the exchange.
4. **Order together.** Each side receives exactly **2 energy** from round two, including rounds after deployment. Unused energy expires. Any ready fighter, even a new arrival, can cast once. Choose one 2-cost skill, up to two different 1-cost skills, or pass. Select targets from the revealed board. Show proposed effects locally, revise freely, then lock privately. Every used skill rests the whole next round and is ready the round after that, unless marked once per duel. Basics never require energy.
5. **Resolve both orders.** First apply healing up to maximum HP and mark shields, interception and suppression. Use the revealed board for eligibility, so treatment cannot invalidate a legal shot. Then total all skill damage and remaining basics on their fixed targets. A shield absorbs up to its stated amount from that total, expires and cannot stack with another shield. No redirected attack or excess damage finds a second target. A suppressed fighter still casts. Damage lands simultaneously. Remove everyone at zero or below, then apply any earned survivor bonuses. No first player or priority based on connection speed.
6. **Check the result.** Before round five an empty side still has reserves. Both sides deploy again, even after a mutual wipe. From round five, one surviving team wins immediately and a double knockout draws. If both survive round seven, each survivor then loses 1 HP, ignoring protection. Repeat for 2 HP on round eight. Check victory again after each pulse. Round nine is the last ordinary strike. If both teams still stand, draw. Display this clock from the start. No hidden HP comparison or rarity tiebreak.
7. **Offer the rematch first.** Show who survived and one checkable interaction, with the round log available. Offer “Same teams”, “Change team” and “Done”. In a live room both must agree to another game. Only afterward offer a collection visit. A shared challenge should recreate the public setup and hide orders and result until played.

**Why the full bench works.** At the start of round *r*, write *S* for the cost already deployed. Earlier limits imply *S* ≤ 4(*r* − 1). The average price left is at most (20 − *S*) / (6 − *r*), which is at most 4*r* − *S*, the amount permitted now. At least one remaining card fits. The opening also has at least two legal leads because four 5s and a 2 already cost 22. This guarantees legality, never an interesting choice. A costly 7 can still force the rest of the order. Count turns with just one legal arrival.

### Why these limits

| Mechanic | Keep, change or remove | Simpler rival and tradeoff |
|---|---|---|
| Last team standing | Keep. Points invite intentional losses to optimize a later round. A player HP bar makes a brave sacrifice feel like paying twice. | Pure elimination with no clock is simpler until two teams cannot hurt one another. Count draws before adding a tiebreak. |
| 2×3 and movement | Keep the board. Limit movement to one slide before the reveal. Separating a guard from an archer must cost something. | No movement is easier to forecast, but an early placement error can persist for five turns. Free rearrangement largely erases that history. |
| Automatic basics | Keep and preview them. A sacrifice has to absorb something specific. Let skills attack behind protection. | Manual attacks multiply taps and favor focus fire. Offer a single override only if strong players say placement fails to give them control. |
| Shared energy | Keep one big versus two small. Remove banking for now. Saving an ability through its cooldown is already a decision across turns. | One cast per team is the first simplification if second orders add waiting. Test banking one point only if leftover energy feels consistently wasted. A 3-point burst needs a fresh damage audit. |
| Action order | Replace early kills and full interrupts with simultaneous damage and suppression of a basic. This loses some execution fantasy. | Test a single clearly marked early execution later. Measure how often it erases a committed order or makes the next two rounds predictable. Never hide a speed ladder in card text. |
| Character complexity | HP, ATK, team cost, one defining action or passive. A second line must create a different decision. | A mandatory passive and active on every card doubles the reading load. Passive-only fighters help beginners, but can strand energy in a close finish. |
| Territory | Keep one visible scene. Start neutral. Add one rule only after the neutral rematch works. | A random bonus after team lock is simpler to stage but can invalidate the team a player came to try. |

**Clock budget.** Try 15 seconds for placement, 15 for orders, 4 for grouped playback. Seven rounds use at most 13 decision windows and 28 seconds of playback, or 223 seconds, excluding loading, network and setup. Nine use 17 windows and 36 seconds, or 291 seconds. Advance when both lock. Skip a window only if neither side has a choice from public information. Offer relaxed rooms and untimed bots. Time the slower player and the waiting player separately. If most time goes to waiting, cut empty confirmations before cutting the post-deployment read.

### Paper cast

These values apply only to this paper duel. The [commercial roster](../roster-v8.json) supplies identities. Do not infer duel stats from [ratings v9](../ratings-v9.json) or change Draft prices. Fenrir in the brief is currently a [Gauntlet finale](../gauntlet/rules.js). Use the existing Werewolf to test kill growth. A playable Fenrir would need its own recruit treatment. Cthulhu remains a boss.

| Code | Recruit | Points | HP / ATK | Proposed signature |
|---|---|---:|---:|---|
| F | Florence Nightingale | 2 | 5 / 1 | **1**, once per duel. Heal another wounded ally for 2 before damage. |
| D | David | 2 | 4 / 2 | **1**. Deal 2 extra damage to any enemy worth 5 or more. |
| R | Robin Hood | 3 | 5 / 2 | **2**. Deal 3 extra damage to any already wounded enemy, even behind cover. |
| L | Leonidas | 3 | 7 / 2 | **1**. Shield himself for 2 while in front. |
| M | Mulan | 3 | 6 / 2 | **1**. Deal 1 extra damage to any front enemy. |
| B | Blackbeard | 4 | 6 / 2 | **2**. Deal 2 extra damage to each enemy in one occupied column. |
| T | Tin Woodman | 4 | 9 / 3 | No orders. Durable attacker. A deliberate simplicity and stranded-energy test. |
| A | Athena | 5 | 8 / 2 | **1**. Shield any other ally for 2. |
| G | Medusa | 5 | 6 / 3 | **2**. Stop one enemy's basic. Their skill still works. |
| E | Werewolf | 5 | 8 / 3 | Passive. Once, gain 1 permanent ATK if his basic connects, its victim dies that exchange and he survives. |
| H | Hercules | 6 | 10 / 4 | **2**. Deal 2 extra damage to his basic target if it is in his column. |
| W | Sun Wukong | 7 | 9 / 4 | **1**. A copy catches the largest basic aimed at his column partner, then disappears. It cannot stop a skill or save Wukong himself. |

Extra hits are independent of the basic. Medusa can stop Hercules's 4 and still let his 2 through. Wukong's copy shares the target's cell for one exchange. Resolve suppression before interception, breaking ties between incoming hits by earlier deployment. For Werewolf, “connects” means the basic reaches its intended target and that target takes damage in the exchange. Neither a suppressed nor an intercepted hit qualifies.

**Likely outliers even on paper.** Tin has no targeting constraint on 3 recurring damage. He could displace two active 4s simply because a team only needs two casters. David can hit a 7 for 4 total on a 2-point body. Wukong can erase 4 for one energy with the right companion. Compare their best turns, ordinary turns and last-fighter turns. A cheap specialist should sometimes be the hero. If every competitive team needs the same specialist, the constraint has moved to a cheaper card.

<a id="matches"></a>
## 6. Four complete hypothetical matches

**These are hand-worked lines of play.** The choices are illustrative, including errors and deliberately rigid strategies. A legal winning line establishes a possibility. It says nothing about how often a player will find it or whether it beats optimal play.

**How to read the logs.** In each pair of rows, Sun and Moon decide simultaneously. The three groups are columns 1 through 3 as seen by both seats. `L5/R3` is Leonidas at 5 HP in front of Robin at 3. `/R3` is an unguarded rear Robin. A dot is an empty column. A star means that skill is unavailable this round after a use, and `!` means a once-only treatment is spent. The arrival is marked in the second column. Subtract the arrivals so far from the listed teams to see each public bench. The order column gives **energy spent out of 2**, with 0 for a pass. Round one has no energy. Every other active on a living fighter is ready if it has a legal target. `LR→T` means both basics aim at Tin before skills. End HP includes all damage, with × for a casualty.

**What is known when.** Before each placement, both know the last positions and end HP, prior orders, next cooldowns, cost limits, benches and any territory. Neither sees the rival's intended slide or arrival. Before ordering they see **both formation columns and both basic forecasts**, including which targets are already wounded. Cover the order and result columns to play the decision. Orders and outcomes become public together. In match four only, the current hands are private.

<a id="match-1"></a>
### Match 1 · Two beginners discover protection

Sun brings R A B F H (20). Moon brings L E M T G (20). Sun wants to save Robin. Moon hopes Werewolf can grow by picking off a recruit. Both follow obvious attack arrows and occasionally spend energy on a fighter already destined to die.

| Round | Seat + arrival | Formation before skills | Basic forecast | Secret order | End HP |
|---|---|---|---|---|---|
| 1 | Sun +R | `· R5 ·` | R→L | — | R3 |
| 1 | Moon +L | `· L7 ·` | L→R | — | L5 |
| 2 | Sun +A | `· A8/R3 ·` | AR→L | 2 R shoots L | A3 R3 |
| 2 | Moon +E | `E8 L5 ·` | EL→A | 1 L braces | E8 L× |
| 3 | Sun +B | `B6 A3/R3* ·` | BAR→E | 2 B blasts 1 | B× A3 R3 |
| 3 | Moon +M | `E8/M6 · ·` | EM→B | 1 M hits B | E× M4 |
| 4 | Sun +F | `· A3/R3 F5` | ARF→T | 2 F treats A, A shields F | A3 R3 F4 |
| 4 | Moon +T | `/M4* · T9` | M→A, T→F | 0 | M4 T4 |
| 5 | Sun +H | `· A3*/R3 H10/F4!` | AR→G, HF→T | 2 R shoots T | A× R3 H7 F4 |
| 5 | Moon +G | `G6/M4 · T4` | GM→A, T→H | 2 G stops H | G2 M4 T× |
| 6 | Sun | `· H7/R3* F4!` | HRF→M | 0 | H4 R3 F1 |
| 6 | Moon | `G2* · M4` | G→H, M→F | 1 M hits F | G2 M× |
| 7 | Sun | `· H4/R3 F1!` | HRF→G | 2 R shoots G | H1 R3 F1 |
| 7 | Moon | `G2 · ·` | G→H | 2 G stops H | G× |

**Sun wins before the pulse.** In round two the slide to the rear and Athena's arrival save Robin. Leonidas takes 4 + 3 − 2 = 5. In round three both doomed fighters still hit. Werewolf dies before a bonus can help. Round four is the first satisfying split spend. Athena starts and ends at 3, so the recap must show the +2 treatment and incoming 2 separately. Florence takes only 1.

Round five is the teachable counter. Medusa blanks 4, but Florence's 1 and Robin's 3 still finish Tin. Had Sun chosen Hercules's extra 2, Tin would live on 1. The most confusing moment is round four's center fallback. Ask a beginner to point at the next victim before coaching. Round seven is busywork once the player knows Robin's basic and Florence's hit are enough. If this repeats often, accelerate forced endings in solo and offer a mutual fast finish in friend games.

<a id="match-2"></a>
### Match 2 · Two experienced players, a rescue and a deliberate sacrifice

Sun brings L B F W R (19). Moon brings R G T M A (20). Sun is trying to exploit Wukong's cheap protection. Moon has enough raw damage to kill a helper every round. The one-point underspend is intentional. Both players can see that Wukong first fits in round four **along this line**.

| Round | Seat + arrival | Formation before skills | Basic forecast | Secret order | End HP |
|---|---|---|---|---|---|
| 1 | Sun +L | `· L7 ·` | L→R | — | L5 |
| 1 | Moon +R | `· R5 ·` | R→L | — | R3 |
| 2 | Sun +B | `B6 L5 ·` | BL→G | 2 B blasts 2 | B6 L× |
| 2 | Moon +G | `· G6 /R3` | GR→L | 2 R shoots L | G× R3 |
| 3 | Sun +F | `B6* · F5` | BF→T | 0 | B6 F× |
| 3 | Moon +T | `· · T9/R3*` | TR→F | 0 | T6 R3 |
| 4 | Sun +W | `B6/W9 · ·` | BW→M | 1 W copies for B | B1 W9 |
| 4 | Moon +M | `· M6 T6/R3` | MTR→B | 1 M hits B | M× T6 R3 |
| 5 | Sun +R | `R5/W9* · B1` | RW→A, B→T | 2 B blasts 1 | R3 W9 B× |
| 5 | Moon +A | `A8 · T6/R3` | A→R, TR→B | 1 A shields R | A× T4 R3 |
| 6 | Sun | `R3/W9 · ·` | RW→T | 2 R shoots enemy R | R× W9 |
| 6 | Moon | `· · T4/R3` | TR→R | 2 R shoots enemy R | T× R× |

**Sun wins.** The third round feels bad. Florence enters, cannot heal a full-health ally and dies. In round four Wukong's copy catches Tin's 3. The two remaining basics and Mulan's skill still hit Blackbeard for 5. On the next placement Sun slides Blackbeard to 3 and sends Robin into his old cell. Moon expects the obvious shot at a wounded Robin and guards him. Instead, the last broadside combines with 6 basics to kill Athena. Tin and Robin waste 4 damage on a man who had 1 HP.

**Replay just one placement.** Keep Blackbeard in 1 in front of Wukong, deploy Robin in 3 and keep both orders. Athena now kills Blackbeard. Tin and Robin deal exactly 5 to the new Robin. Moon still loses Athena, with Tin at 4 and Robin at 3. Round six is W9 against T4/R3. The copy needs a partner and Robin cannot snipe a healthy target. Wukong kills Tin and takes 5. In round seven W4 and R3 trade lethal hits because Robin can now add 3 to his 2. **Draw.** The rescue bought a choice. The following placement converted it into a win.

**What an expert should object to.** Sun did not know Athena would arrive in 1. Moon could have left that column open and changed the attack map. Test all credible replies from round four before calling the slide a best move. If every good answer requires guessing a single cell, try revealing the incoming character before the slide. That costs another pause.

<a id="match-3"></a>
### Match 3 · Try to break the budget with a disposable lead

Sun brings D H B R G (20), always leads with David and takes Hercules at the first opportunity. Moon brings T R A F H (20), tries to shelter Robin and delays the heavy hitter. This is an adversarial test against a recognizable defensive habit.

| Round | Seat + arrival | Formation before skills | Basic forecast | Secret order | End HP |
|---|---|---|---|---|---|
| 1 | Sun +D | `· D4 ·` | D→T | — | D1 |
| 1 | Moon +T | `· T9 ·` | T→D | — | T7 |
| 2 | Sun +H | `· H10/D1 ·` | HD→T | 2 H smashes T | H5 D× |
| 2 | Moon +R | `· T7/R5 ·` | TR→H | 2 R shoots D | T× R5 |
| 3 | Sun +B | `B6 H5* ·` | BH→A | 2 B blasts 2 | B6 H1 |
| 3 | Moon +A | `· A8/R5* ·` | AR→H | 1 A shields R | A× R5 |
| 4 | Sun +R | `B6*/R5 H1 ·` | BRH→F | 0 | B6 R5 H× |
| 4 | Moon +F | `· F5/R5 ·` | FR→H | 0 | F× R5 |
| 5 | Sun +G | `B6/R5 G6 ·` | BRG→H | 2 G stops H | B6 R5 G2 |
| 5 | Moon +H | `· H10/R5 ·` | HR→G | 2 H smashes G | H3 R5 |
| 6 | Sun | `B6/R5 G2* ·` | BR→R, G→H | 2 B blasts 1 | B4 R5 G× |
| 6 | Moon | `R5 H3* ·` | R→B, H→G | 0 | R× H× |

**Sun wins.** David's special never matters. Opening at 2 gets Sun three attacks from Hercules by the end of round four. Moon's Hercules gets his first basic suppressed and dies after his second exchange. Both paid 6. Blackbeard's totals also flatter him because Moon repeatedly offers stacks.

**Counter to try immediately.** Keep the first two rounds. On round three slide Moon's healthy Robin to 1 and put Athena in 2. Blackbeard now hits Robin and Hercules hits Athena. Even a broadside on Athena leaves her at 2. Shield Robin and he stays at 5. Hercules drops to 3 from Athena's hit and Blackbeard to 4 from Robin's. Moon keeps two actions instead of one. Replay both openings against opponents who spread. The original line gives a reason to investigate early stars. Their win rate is still unknown.

<a id="match-4"></a>
### Match 4 · An unlucky hand and a comeback on the clock

Use the draw variant. Sun's list is D R A E G (20). Sun privately draws **A E G**, all 5s. Exchange A for D under the forced repair. Sun draws A next, R last. Moon's list is T B F L W (20), with **T B W**, then F, then L. No voluntary exchange. Both see the opposing list, neither sees the other's starting hand, repair or draw order. Before the second placement Sun can pick A, E or G. Moon can pick B or F. From the third, both can deduce all unplayed cards. The last part tests whether a 7 can protect a stack indefinitely.

| Round | Seat + arrival | Formation before skills | Basic forecast | Secret order | End HP |
|---|---|---|---|---|---|
| 1 | Sun +D | `· D4 ·` | D→T | — | D1 |
| 1 | Moon +T | `· T9 ·` | T→D | — | T7 |
| 2 | Sun +E | `· E8/D1 ·` | ED→T | 0 | E1 D× |
| 2 | Moon +B | `· T7/B6 ·` | TB→E | 2 B blasts 2 | T2 B6 |
| 3 | Sun +G | `· /G6 /E1` | GE→T | 2 G stops T | G3 E1, now 4 ATK |
| 3 | Moon +F | `F5 T2/B6* ·` | FTB→G | 1 F treats T | F5 T× B6 |
| 4 | Sun +R | `· R5/G3* /E1` | RGE→L | 0 | R× G1 E1 |
| 4 | Moon +L | `F5! L7/B6 ·` | FLB→R | 2 B blasts 2 | F5 L× B6 |
| 5 | Sun +A | `· A8/G1 /E1` | AGE→W | 2 G stops W | A5 G1 E1 |
| 5 | Moon +W | `F5! W9/B6* ·` | FWB→A | 1 W copies for B | F5 W× B6 |
| 6 | Sun | `· A5/G1* /E1` | AGE→F | 1 A shields G | A2 G1 E× |
| 6 | Moon | `F5!/B6 · ·` | FB→A | 2 B blasts 3 | F× B6 |
| 7 | Sun | `· A2*/G1 ·` | AG→B | 2 G stops B | A1 G× |
| 7 | Moon | `/B6* · ·` | B→G | 0 | B× |

**Sun wins on the first pulse.** After round two, Sun has 1 HP on the field against 8. Slide Werewolf to 3 on round three and put Medusa in the vacated rear cell. Stone gaze saves her and Florence's treatment cannot beat 6 damage. The kill raises Werewolf's ATK once. At 12 points already deployed, Sun cannot bring Athena under the round-four limit of 16. Robin takes the front and dies without a shot at a wounded enemy. The blast misses Werewolf. On round five his 4 plus Medusa's 3 and Athena's 2 exactly kill Wukong. His copy has nothing to intercept. On round six Blackbeard ducks behind Florence and blasts the wolf while Athena guards Medusa. On round seven Medusa stops Blackbeard's basic, allowing 5 damage and the pulse to leave Athena standing at 1.

**What this shows.** A comeback exists against a fallible rival. Moon could instead blast the unguarded Werewolf on round four. Then Moon loses the opportunity to chip Medusa but removes a future 4 damage per round. Ask which threat players notice. Also flag orders like the round-five copy that have no possible effect. A player who just obtained Wukong deserves to know why his apparent rescue will fail.

### Rematch · What if the rival brings area damage against the summon?

Replay [match two](#match-2) with Moon's last two changed to B and M. The public team costs 19. Hold rounds one to three fixed, even though Sun might change plans after seeing the new list. Moon's fourth arrival takes its total to exactly 16.

| Round | Seat + arrival | Formation before skills | Basic forecast | Secret order | End HP |
|---|---|---|---|---|---|
| 4 | Sun +W | `B6/W9 · ·` | BW→B | 1 W copies for B | B× W7 |
| 4 | Moon +B | `· B6 T6/R3` | BTR→B | 2 B blasts 1 | B× T6 R3 |
| 5 | Sun +R | `R5/W7* · ·` | RW→M | 2 R shoots enemy R | R× W4 |
| 5 | Moon +M | `· M6 T6/R3` | MTR→R | 2 R shoots W | M× T6 R× |
| 6 | Sun | `/W4 · ·` | W→T | 0 | W1 |
| 6 | Moon | `· · T6` | T→W | 0 | T2 |
| 7 | Sun | `/W1 · ·` | W→T | 0 | W× |
| 7 | Moon | `· · T2` | T→W | 0 | T× |

**Draw before the pulse.** The copy catches Tin's 3 in round four. The remaining basics and blast deal 2 + 2 + 2 to Blackbeard. Splash also wounds Wukong, enabling the next shot. A single extra point over Mulan's hit changes three rounds. Sun could anticipate the blast and separate the pair, giving up the copy. This tests a brief summon. Test permanent swarm play separately.

<a id="orders"></a>
### The question the full matches barely tested

Across the four main lines, excluding the rematch, the two players had 44 turns with energy. **Ten were passes. Only one combined two skills.** Several passes had no useful alternative. The field reached four living fighters on one side just once, in round five of match one. These are counts of choices I scripted. They expose a weakness in the examples and possibly the game. A rule designed around combining survivors may almost disappear if a new fighter dies every round.

Try this constructed order position separately. Sun has Robin at 3 in front of Wukong at 9 in column 1, with Athena at 4 in column 2. Moon has Hercules at 5 in front of Blackbeard at 2 in column 1, and Medusa at 6 in column 2. All skills ready. The forecast is 6 into Robin, 6 into Hercules, 3 into Athena and 2 into Medusa. Neither side has seen the other's orders.

| Sun spends 2 | Moon blasts column 1 for 2 | Moon stops Wukong's basic for 2 energy |
|---|---|---|
| Wukong intercepts for Robin and Athena shields Robin | The copy catches 4. Shield cancels 2. Blast leaves Robin at 1 and Wukong at 7. Hercules falls. Blackbeard survives at 2. | Robin stays at 3 and Wukong at 9. Hercules takes only 2 and survives at 3. Blackbeard survives at 2. |
| Robin shoots Blackbeard | Robin and both enemies in column 1 die. Wukong has 7. | Robin trades with Blackbeard. Wukong has 9, Hercules has 3. |

Athena ends at 1 and Medusa at 4 in all four cases. The split saves Robin and preserves his shot next turn, but exposes him to another broadside if it went unused. The shot removes that threat at once. Ask both players what they expect the **next** exchange to look like. Change only Blackbeard's HP to 4, taking him out of range of the shot, and see if players adapt.

If this is fun in isolation but rare in full games, try one change at a time. Replace a passive with a conditional 1-cost rescue. Then try a slightly tougher frontline and check whether it makes the early lead worse. Finally compare one skill per side with no energy. Keep shared energy only if people seek out the combinations and distinguish the two choices. Apply the same skepticism to the sixth cell. A mostly empty board earns its space if it enables flanking, deliberate overkill and escape.

### Two short stress tests

- **Try the original Underworld.** On round two of match two, return the first real casualty per side to the vacated cell at 2 HP after cleanup, no immediate attack and no cooldown reset. Both L and G return. Robin sees a wounded defender but is cooling. Florence now has a patient. This is an interesting new plan, with a bad side effect if cheap fighters consume the return or a multi-kill needs a tie rule. Test a visible prechosen beneficiary versus a simpler territory.
- **Try the smallest stalemate.** Two front Leonidases at 3 HP each can both brace to take 0, exchange 2 while cooling, then both brace again. Neither can brace the following exchange. If the first brace was round five, the round-seven pulse already draws the game. A recurring heal or a second ward could extend this indefinitely without a clock. A draw here is fair. A draw after four known dead turns would be tedious.

<a id="rarity"></a>
## 7. What is a Mythic actually worth?

**My answer to “If the value is roughly equal, why want one?”** You can put 4 ATK, 9 HP and an interception into a single arrival. You can make a team that would be impossible without that particular ability. You can plan to bring that hero every time, instead of waiting for a loan or a random offer. Those are three real advantages. The rival should have an equally credible way to win the whole match.

Consider Wukong and David in an isolated basic duel. Wukong kills David in one exchange and walks away with 7 HP. Even if David uses his special, Wukong leaves with 5. If two friends open those cards, I want the one who pulled Wukong to be thrilled. Now compare spending 9 points on Wukong and David against spending 9 on Athena and Blackbeard. The latter pair can arrive by round three with a cheap opener, shield a remote ally and punish a stack. Wukong cannot cover himself and needs a partner in his column. Those teams offer different answers to the same problem.

### Why a small premium is harder to control than it sounds

- **Slots have value.** Two hypothetical 2-ATK cards and one 4-ATK card both offer 4 sustained damage. Assuming survival and legal entry from the same starting round, the single arrival deals 8 across two exchanges. The pair delivers 2 then 4, or 6. The first team also has its next arrival free for someone else. The pair can later split targets, waste an enemy shot on a cheap body and carry two abilities. Price all of those advantages.
- **HP buys entire attacks.** Against repeated hits of 4, an 8 HP attacker with 3 ATK deals 6 before falling. At 9 HP it deals 9, and a skill used on its first turn is ready again. A one-point adjustment can be a 50% increase in basic output in one matchup and do nothing in another. Stacking small advantages on heroes a player can deploy together makes a flat premium especially unreliable.
- **Timing changes the price.** Under a flat 20-point cap, the exact list 7, 6, 3, 2, 2 can put 13 points or 4 points into the first two rounds. The arrival limit reduces this gap. It also makes cheap starters valuable and can force a particular third pick. Inspect the real order of arrivals and survival, including cards that never received a useful target.
- **Breadth has value even at identical efficiency.** An owner with three answers can pick the one that fits the budget and current opponents. A new owner may need to spend 5 to do what someone else does for 2. Measure the cheapest *available* answer in each collection and the teammate displaced by buying it.

| Model | Why a pull is exciting | Retention, free play and trust | Diversity, skill and business |
|---|---|---|---|
| Comparable team value after all costs | Bigger single plays and stronger bodies. A statistical sidegrade with no new job would disappoint. | A starter win can remain credible. Collection completion needs another long-term goal. | Supports diverse price bands when each has a real role. Harder to sell a pure stat replacement. |
| Intentional small net advantage for rarity | Clearest immediate sense of getting stronger. Strong incentive to chase the next release. | A desirable short-term upgrade can make losses feel pre-purchased. New players need catch-up grants and protection from repeated bad pools. | At equal skill, rational players stack the advantage. Old purchases depreciate as the next premium arrives. High balance and trust cost. I would test it blind, never promise it. |
| Higher ceiling with visible setup | The hero enables a play no ordinary stat stick can copy. A rival can recognize and break it. | Aspirational even when balanced. Frustrating if the hero requires a second rare card or the answer is scarce. | Rewards learning, but experts may erase the setup cost. Test the strongest players, include a free partner and make the answer ubiquitous. |
| Progress by mastery, campaign recruitment and temporary solo power | Earn a signature victory, build a named squad, or make a wildly strong expedition combo. | A chosen path reduces bad-luck frustration. Players who want permanent PvP growth may care less. | Supports paid adventures. Costs real design and encounter work. Can coexist with earned packs. |

**Choose the first and third together, with the fourth for long-term growth.** Let rarity correlate with raw power and spectacle, without a hidden stat multiplier. Give each rarity at least one simple card and some inexpensive cards with a high skill ceiling. A strong player should want David for his shot even with a complete binder. Let PvE explicitly offer the unfair version of a Mythic.

A later Anubis could spend 2 **once per duel** to mark an ally before combat. If that ally dies this exchange, return them at 2 HP to their own cell after casualties, without another action, refreshed cooldown or new arrival bonus. The rival can change the attack they add. Price the opportunity to save a 7. Reject returns of copies, further returns, and stacking with Underworld. A sacrifice-gated god is an interesting expedition reward, but a 1 HP helper is almost free to sacrifice and a wiped board cannot pay. A mandatory sacrifice also breaks the guaranteed legal arrival proof. Delay it until there is a visible fallback.

<a id="progression"></a>
## 8. Collection, solo play and a business players can trust

### Separate three promises

| Situation | What the player gets |
|---|---|
| A friend sends a link | Immediate full access to all **duel-ready** fighters, independent teams and a rematch. No account requirement. A borrowed team is labeled as borrowed. |
| An account opens its first packs | A permanent playable collection and a recommended five. A Gauntlet foil still means “choose for this run”. Use different words and a persistent binder for permanent awards. |
| Regular games, once a population exists | Owned fighters plus a published free rotation for the guaranteed slots. With the two-favorite format, support trios come from the common loan pool. Preserve saved team recipes when a loan expires and show available substitutions. |
| A future ladder | I would prefer a common competitive pool. That challenges the earlier preference for ownership. If ownership is essential, start with owned teams, several complete permanent loan squads and earnable answers to every strategy. Let the fairness tests below block launch. Keep one populated queue until wait times justify another. |

The tradeoff is real. Full access in friend rooms weakens the case for selling cards to a group that only plays together. Accept that cost to make inviting someone effortless. Sell that group something it can use, such as a cooperative adventure later, if there is evidence of demand. Keep the daily puzzles and their scores independent of purchases.

### A randomized starter that can be audited

Once repeat play is proven, test a reveal of eight distinct fighters. Sample a **complete eligible bundle** before showing the first card. Reveal a standout, one of several compatible partners, then the supporting cast. Present one suggested team and one sentence about what to try. Let the player exchange their centerpiece package once after trying it, with the replacement previewed and the whole collection rechecked. Make keeping the original an equally easy option.

Two candidate bundles show the level of checking needed. They are examples of legal choices, with no claim of equal strength.

| Opening | Owned eight | Suggested five | Other legal fives |
|---|---|---|---|
| Wukong and Blackbeard | W B L R F D M T | L B F W R = 19. Keep Blackbeard alive for a second broadside. | D T W M B = 20 with the hero. T B L R M = 17 without him. |
| Hercules and Athena | H A R D F L B T | D H B A R = 20. Let Athena cover the heavy hitter on his recovery turn. | L R A H F = 19 with the hero. T B A L R = 19 without him. |

Require the hero and partner to fit together, two genuine leads, reliable damage, a defender, an answer to a protected back row, an answer to expensive threats, and several real substitutions without rotation. Check every legal five and its arrival orders, then compare whole bundles against each other. The first bundle’s 17-point fallback deserves scrutiny. A legal deck can still be a trap. Reject bundles that only work with expert timing or one precise order. If the acceptable pool becomes too small, guarantee the same small counter set to everyone and randomize the centerpiece and partner. Publish the guarantees. Do not advertise these as independent random draws.

### What brings people back

1. **Right now** the loser tries the same setup, then changes one recruit. A solo player can replay a single lost position with both previous orders visible. This is practice, with no rewards for repeating a solved turn.
2. **Over a few sessions** teach one matchup through a free chapter. First survive a telegraphed gaze. Then beat Medusa with a second caster. Recruit her and face a bruiser whose basic she can stop, but whose skill still lands. Give a player who owns her a choice of another recruit. Mastery records a real save, a lethal shot past a guard or a win with a recruit in three different teams. Avoid objectives that pay players to throw public matches.
3. **Over weeks** try a branching expedition with injuries between battles, a choice of camp treatment or recruitment, and temporary relics such as a second decoy. Healing and attrition need their own economy here. Reset upgrades at run end. Add permanent PvE talents or alternate loadouts only if a second run needs them. Keep all power changes out of ordinary multiplayer.
4. **After collection completion** offer fresh tactical puzzles, mastery milestones, group challenges and new expeditions. Do not continue issuing unusable duplicates or require upkeep of an existing team.

### What I would sell

This original comparison predates the [current Shop Coin proposal](concept.md#duplicates-and-shop-coins). The new direction allows duplicate Commons and Rares in regular packs.

**Earn surprise, buy certainty.** Keep the account opening random. Give earned packs duplicate protection across the usable pool, a visible route to a chosen character and an alternate choice when a theme is exhausted. Sell named recruits or known-content teams with credit for cards already owned. Sell additional solo regions after a free one demonstrates demand. Neither requires alternative portraits to carry the business.

For a sizing test only, grant a new identity every third qualifying completion, alternating a surprise and a free pick of any missing fighter. Losses and meaningful solo completions count. A favorite is guaranteed by game six even with bad luck. Starting at eight, a static cast of 12, 24 or 90 runs out after **12, 48 or 246 games** respectively, before other grants. At four minutes a game the small set is gone in 48 minutes. With twelve fighters I would postpone the store. Slowing the earn rate risks making the game feel like work. The 90 existing portraits do not imply 90 tested kits.

| Option | Recommendation | Failure to watch |
|---|---|---|
| Earnable packs | Start here after rematch testing. Preview the remaining pool and guaranteed pick. No duplicates or copy upgrades. | Surrender farming and repetitive tasks. Reward normal completion, cap abuse without imposing an energy gate on play. |
| Direct recruits and known teams | First character product to test. Show real prices, contents, free unlock path and how to try them. | The most popular purchase may be the only practical counter. Make that counter freely accessible immediately. |
| Purchasable random packs | Defer. If revisited, compare to a named team at the same spend. Show exact current pool, per-item odds, real cost, protection, hard maximum spend for a desired unlock and what happens when complete. | Chasing losses, youth exposure, bad-luck tails and refunds. No layered currencies, expiring pity or pressure after defeat. Require audience, market and platform review first. |
| Optional rewarded ads | Defer. If tested, place a capped bonus in the collection screen with an equivalent play route. No player waits on another person's ad. | Added tracking, page weight, latency and pressure on non-viewers. Disable the experiment if unpaid return or privacy suffers. |
| Paid chapters or expedition paths | Preferred content sale if players replay the free chapter. Include a clear preview. Any competitive reward also has a practical free route. | Production costs recur. Estimate writing, art, encounter tuning, QA and support per chapter before committing. |
| Pass | Consider only after repeat play supports it. Use durable choice rewards and flexible tasks. | A calendar can turn a voluntary return into a chore. Avoid expiring power or paid access to the best strategy. |

Do a small, clearly labeled interest test before taking payment. Compare demand for a specific team and a named adventure. Show the actual planned price to separate interest from willingness to pay. Estimate break-even buyers as production and support cost divided by net proceeds per purchase, including refunds and fees. Intent is weaker evidence than purchases. A fair economy can still be unprofitable. Riot [reported subsidizing Legends of Runeterra and refocusing on PvE](https://www.riotgames.com/en/news/2024-rioter-update). That report does not tell us generosity caused its shortfall.

[Hearthstone's 17.0 changes](https://hearthstone.blizzard.com/en-us/news/23357896/ashes-of-outland-patch-17-0-march-26) illustrate duplicate protection within rarities. Singleton teams justify going further. The [FTC's discussion of the Genshin Impact settlement](https://www.ftc.gov/business-guidance/blog/2025/01/level-tips-businesses-ftcs-settlement-genshin-impact-developer-hoyoverse) is a concrete warning about obscuring real costs and odds, especially for younger audiences. These are product guardrails. Get market-specific advice before any paid random rewards, ads or youth-facing accounts.

<a id="experience"></a>
## 9. What a player sees and learns

### A thirty-second rescue

Start a **skippable solo exercise** on a real-looking position. Robin has 2 HP. Tin has a 3-damage arrow pointing at him. Athena is in the next column, ready. Tap Robin to see “Takes 3. Falls.” Tap Athena and Robin to see “Blocks 2. Robin survives on 1.” Leave a second 1-cost order available if Mulan is present. The bot promises no skill this turn. On the next attempt let it choose. Explain why it chose the threat it did after the reveal.

Use that same lesson in a friend room as an optional hint, without stopping the rival. Pick the team, touch a highlighted arrival, then touch a cell. Keep “Undo” and the lock distinct. Let a new player do something useful before reading the other nine cards.

### One screen through the exchange

- Preserve the [printed faces and price tags](../previews/phone-shop.webp), hard shadows, cream lettering and restrained charcoal background. Put **team points** on offers and inspections. Use a different symbol and the word “energy” on skills. Avoid reusing the daily dollar tag for either a paid price or a combat resource.
- On the battlefield, keep the same cells under the player's finger as the state changes. Use a cropped face with HP, ATK and a ready cost or “R4”. Show names, full kit and eligible targets on tap, focus or inspection. Reserve art and text space before network loads. A phone gets one bottom tray that switches from bench to skills. A desktop may keep a history rail. Neither gains extra tactical information.
- A paper layout at **320 × 568** allows a 48 px header, four 68 px rows, a 24 px divider, a 76 px tray, a 48 px lock area and 24 px for gaps. That totals 492 px, leaving 76 for browser constraints and safe areas. Verify that space budget on real devices. Try 320, 390, landscape, tablet and desktop with zoom and long names. Keep tap alternatives to dragging, keyboard operation, text summaries, high contrast, reduced motion and an untimed option.
- Show only the selected fighter's outgoing line and incoming sources. Label the projection **“If neither team uses a skill”**. A queued order changes the projection privately. Put a small warning beside a vulnerable target when an enemy skill could alter it. Never promise survival based on a hidden decision.
- Use the [bitmap cast](../art/README.md#playback-sprites) at familiar teammate scale for movement. Group the reveal into intent, interception, simultaneous hit, then the aftermath. Wukong's copy visibly takes the swing. Robin's [feathered arrow](../previews/arrow.webp) crosses a defender. Floating totals land together. Leave a readable sentence such as “The copy caught 3. The broadside still hit both fighters.” Expand to exact sources, shields and cooldowns. Keep the existing mute preference. A reduced-motion view shows equivalent still states and the same next deadline.
- [Current playback](../harbor-playback.js) budgets 2.16 seconds of action and 1.2 seconds of hold for a verdict. Repeating that for ten individual attacks would consume 33.6 seconds in one exchange. Reuse art, sounds and effect motifs. Reserve a full verdict for the end. The recap must remain readable after the animation or when a sprite fails to load.

### One territory, one visible decision

Use **Colosseum** for onboarding and all baseline comparisons. The first challenger should be **Bifröst**. On round four only, each side may slide a second, different survivor before deployment. Enable this once, on a printed round, so an injured pair can rotate together. It favors a full board and may help the leader. Measure that explicitly. In match four, Sun could move both wounded survivors to different flanks and let Robin take center. Compare the resulting attention and outcome against the single move.

For casual play, show a shared territory before choosing a support package or finalizing a lineup. Permit one budget-checked change for a constructed player, or the draw exchange in the draw trial. Keep the arena through rematches unless both choose a change. A random reveal after team lock rewards blind luck. Unlimited territory dodges encourage shopping for easy opponents.

| Candidate | Decision worth testing | Where it breaks |
|---|---|---|
| Underworld | Who should get a second chance? Mark one beneficiary up front, return once at 2 HP. | Early sacrifices, opaque simultaneous deaths and doubled revival. Keep it separate from Anubis. |
| Valhalla | Spend a fighter now to empower one survivor next exchange. | Automatic death bonuses can reward feeding or punish an opponent for playing well. Keep in solo until a sacrifice has a clear cost. |
| Fruit Mountain | Protect an extra ally with a longer-lived clone. | Both players see the same rule, but only a summoner benefits. Offer a common summon to both or restrict it to expeditions. |
| Sherwood Forest | Commit to a rear attacker or bring a way to reach one. | A flat rear damage boost makes stacking mandatory. Try one announced round of cover for both sides instead. |

Delay hostile displacement. If Loki is added, first try a **public warning one turn before** moving a specific fighter to an indicated open cell. If the cell fills or the fighter dies, it fails visibly. Moving after players have trusted the arrows can wreck the most valuable promise on the screen.

### What the research and independent reviews changed

| Reference | Lesson applied here |
|---|---|
| [Into the Breach, Subset Games](https://subsetgames.com/itb.html) | Telegraphing enemy attacks lets a small board support precise responses. In PvP, show the guaranteed default and distinguish it from an opponent's optional order. |
| [Magic, Lenticular Design](https://magic.wizards.com/en/news/making-magic/lenticular-design-2014-03-31) | Reading one rule, tracking the board and deciding what is best are different difficulties. “Shield 2” is legible even when deciding whom to protect takes practice. |
| [Magic, the London mulligan](https://magic.wizards.com/en/news/announcements/london-mulligan-2019-06-03) | Fixing dead hands can also make combo starts more reliable. Track both legal starts and repeated openings. |
| [Teamfight Tactics, Fates retrospective](https://teamfighttactics.leagueoflegends.com/en-gb/news/dev/dev-teamfight-tactics-fates-learnings/) and [Inkborn Fables](https://teamfighttactics.leagueoflegends.com/en-au/news/dev/dev-tft-inkborn-fables-learnings/) | Overpowering the top cost can displace synergy. Shared random encounters can delight some players and frustrate planners. Test expensive stacks and territory effects independently. |
| [Pokémon VGC tournament handbook, team lists](https://www.pokemon.com/static-assets/content-assets/cms2/pdf/play-pokemon/rules/play-pokemon-vgc-tournament-handbook-en.pdf#page=6) | Open team information is compatible with a competitive format. Keep timing and targets secret. Test whether published threats help newcomers recover. |
| [Mega Crit, Slay the Spire balance talk](https://www.gdcvault.com/play/1025731) | Combine game data with community feedback. A solved encounter or balanced win matrix cannot say which loss felt worth replaying. |

Three independent assessments covered competitive exploits, mobile and collection experience, and engineering and AI. They agreed on a visible-team control and separate placement and skill reveals. They differed on **how much structure to add**. The player review favored a simple opening restriction. The competitive review favored a running ceiling. I chose the ceiling because it gives saving points a tactical payoff and bounds every early round. If players cannot explain it after two games, test “no 6 or 7 until round three” with a required pair of cheaper leads. Compare that rule's predictability and its exposure to a 5→5 opening.

The competitive review allowed a swap. I chose one empty-cell slide because it leaves a real cost to packing a column. The architecture review favored a short seven-round clock. I would allow up to nine but record how often the last two rounds contain a decision. If almost none do, shorten it. These are competing hypotheses from the reviewers. They still need playtesting.

<a id="technology"></a>
## 10. Feasibility and architecture

**Solo play fits the static site. A trusted live room needs a small service.** The existing [deployment workflow](../../.github/workflows/pages.yml) publishes selected static files on Cloudflare Pages. The earlier chat's zero-dollar hosting estimate is plausible for a small pilot, conditional on usage. It should not be a budget guarantee.

### What to borrow and where to draw boundaries

| Existing OUTSCALE piece | Useful precedent | Boundary for Pantheon |
|---|---|---|
| [Team Draft rules](../harbor.js), [shop](../shop.js) and [Relics audit](../balance/relics-v5.md) | Version checks, budget validation, stable IDs, saved choices and independent scoring checks | Daily phase weights, 15/45 ceilings, ordered shop codes and hidden 1–7 ratings stay in Draft. No conversion formula for ATK. |
| [Legends rules](../gauntlet/rules.js) and [UI](../gauntlet/ui.js) | A sequence of validated actions reconstructs a run. Ability effects explain the outcome. | The existing solver knows the board and optimizes one player's route. Its state omits wounds, cells, opposing hands and simultaneous responses. It cannot decide a duel. |
| [Roster](../roster-v8.json), [stories](../gauntlet/stories.json), [responsive art](../images.js), [motion](../card-motion.js) and [sound](../sounds.js) | Identity, recorded sources, portraits, sprites, cues and mute handling | Give duel cards independent costs and rules. Even Gauntlet adjusts Anubis and Ra in its catalog. Check licensing and art clearance before sale. |
| [Routes](../routes.test.mjs), [scripts](../../package.json) and [publishing](../../.github/workflows/pages.yml) | Existing compatibility checks and a static file allowlist | Give the mode a separate path such as `/pantheon`, independent saves and versioned replays. Later add deliberate syntax, test and packaging coverage. Current tests glob top-level `outscale/*.test.mjs`. Keep labs, private room code, credentials and review notes outside the public bundle. |

### One simulation, several clients

Keep combat independent of rendering, network time, accounts and bots. Its inputs are a frozen rules and content version, initial teams and territory, any recorded draws, and legal orders from each seat. Its outputs are a new state, per-seat observations and a causal log. Use integer HP, explicit timing and fixed numeric cell and seat ordering. Give each instance an identity separate from the character ID, including an opponent's matching recruit and any later return. Use fresh snapshots for each simultaneous wave. A cosmetic delay or order of arrival must never choose who attacks first.

Start with a short list of effects such as damage, shield, treatment, interception and suppression. Each ability specifies when, whom, how much, how long and how often. Keep exceptional effects as reviewed, deterministic rules when necessary. A new character should normally combine existing effects. A genuinely new verb needs interaction tests, a preview and an explanation. Bound repeats, refuse trigger loops, and never evaluate arbitrary downloaded instructions. Version the rules with the card set. Keep old match records on their recorded version or clearly label them unavailable. A shareable replay must not include a room credential or a currently private order.

### Bots and live opponents

- **Local bot.** A [browser Web Worker](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers) can evaluate actions off the UI thread. Give it a seat's observation and public history only. Commit without seeing the player's pending input. Preserve a separate bot seed and record actual choices. At the same observation and seed, changing a hidden hand or queued order must never change the bot's answer.
- **Difficulty by behavior.** A teacher announces a plan, a guardian prioritizes surviving allies, a hunter threatens wounded targets. A stronger bot evaluates alternative replies, mixes close choices and adapts to observed habits. Never give it extra stats. A friendly rival should sometimes be baited. Track repeated patterns a player can exploit.
- **Constrain the search.** Four ready 1-cost fighters each with four targets already have 1 + 16 + 6 × 16 = 113 unordered plans including pass. That is 12,769 paired plans before movement. Start with a diverse shortlist such as eight plans against eight plausible responses, score win, surviving attacks, endangered allies and next-round threats, then pursue important branches. Use a fixed work budget, profile low-end phones and compare small endgames against complete search. Do not evaluate a bot as though it knows which simultaneous reply was chosen.
- **Live service.** Prefer a separate Worker routing a room to one SQLite-backed Durable Object with two authenticated seats. A [Pages project cannot itself deploy that object](https://developers.cloudflare.com/pages/functions/bindings/#durable-objects). A room invite admits a guest. A separate private credential resumes a seat. Never trust a client-supplied win, clock, owned collection or reward. A peer-hosted friend prototype could reduce service work at the price of trusting a player with hidden orders, recovery and outcomes.
- **Locks and recovery.** Send decisions, never animation frames. Validate room, seat, version, phase and action. Persist a lock before acknowledging it. Repeating a lock returns the same acknowledgment. Reject conflicting or stale actions. Reveal only when both are fixed or the deadline expires. Persist resolution once, then broadcast redacted state. Reconnect to the current phase with a recap. Use an absolute deadline checked on every input and a single [alarm](https://developers.cloudflare.com/durable-objects/api/alarms/) per room, safe to repeat. [Hibernatable WebSockets](https://developers.cloudflare.com/durable-objects/best-practices/websockets/) can keep clients connected while memory is discarded.
- **Missing input.** For one missed placement keep the formation and deploy the cheapest legal reserve to the first open front cell, then rear, center before 1 before 3, ties by frozen list order. Missed skills pass. Try a forfeit after two consecutive missed decisions, cancel an empty room, and allow mutual pause in private matches. Test phone sleep and poor connections. Let solo practice continue during service outages. Never silently replace a human opponent with a bot.

**Illustrative cost check.** The [Cloudflare Durable Objects price sheet](https://developers.cloudflare.com/durable-objects/platform/pricing/) lists free daily allowances of 13,000 GB-s of duration, 100,000 requests and 100,000 SQLite rows written. At roughly 0.125 GB per active object, 1,000 four-minute matches kept continuously active would consume about **30,000 GB-s**. Hibernation eligibility during player thinking time can therefore matter more than the combat math. At 13 shared decision windows, two persisted locks and one scheduled alarm per window would be about **39,000 row writes** for those matches under a one-row-per-lock assumption. Setup, resolution, indexes, retries, deletion, Worker traffic and accounts add work. Measure all limits with realistic waits and reconnects before quoting capacity. Define a room cap, expire abandoned rooms and keep a solo fallback.

Defer cross-device ownership until accounts are justified. A later server ledger must award each entitlement once, support restoration and refunds, and separate free local practice from trusted progression. An editable browser save cannot be proof of a paid unlock. Never retrofit ownership checks onto the two daily games.

### Three and four players

An inexpensive **social test** is four friends playing three rotating paired rounds with fresh squads each duel and standings. Three players can rotate a bye or play a disclosed bot exhibition. Test wait time, bye order and uneven opposition. This is a tournament.

For **actual free-for-all**, test one persistent team per player in a ring. Everyone deploys and orders at once. Each team attacks only its outgoing neighbor and defends against its incoming neighbor. Reverse direction on a published schedule. Give each player exactly one attacker and one defender relationship, with no free selection of a victim. Rejoin the ring after simultaneous eliminations and switch to a normal duel at two. Start with three players. Show incoming and outgoing opponents in separate views with pinned threats. Record whether choosing whom to shield while hurting someone else is understandable. Four players need a changing seating schedule because reversing alone never connects opposite seats. Watch for kingmaking, deliberate feeding, early elimination waits and territory effects that scale with deaths. Keep this out of the first room protocol's gameplay assumptions. Support seat identities and target relationships without paying for a four-board interface yet.

<a id="roadmap"></a>
## 11. MVP and experiments, in order

### The smallest investment that can change the decision

| Priority | Proposed work after approval | Exit test or reason to stop |
|---|---|---|
| 0 · Table test | Two people, paper cards and a neutral facilitator. Start with the two teams in match two. Play the same teams again, swap seats, then try the blast rematch. No accounts, random hands, territory modifiers or prizes. | If the loser cannot identify a different choice, replay the same position with visible enemy orders. That separates confusing feedback from a lack of decisions. |
| 1 · Local duel | Two preset teams, honest bot, untimed solo, the skippable rescue, arrows, simultaneous resolution, accessible recap and one-tap rematch. Add enough of the twelve paper kits to test the other logs. No deck editor yet. | The player can predict a hit, explain a death and choose a different line. If the rescue is engaging only against a human, bring the friend-room test forward. |
| 2 · Minimum **live** product | One private guest link, two seats, prebuilt or editable public fives, all test fighters loaned, ordinary arena, timed and relaxed rooms, reconnect, rematch, local bot fallback. | Friends finish on phones without facilitation. Lost connections recover without exposing an order or duplicating an exchange. Losing players voluntarily replay. |
| 3 · Repeat play | Compare open five, draws and favorites. Test a second territory separately. Add bot personalities, a short free learning chapter and a single-position practice challenge. | More return play and distinct plans without a material rise in forced openings, confusion or waits. Choose one public format. |
| 4 · Collection pilot | Screen starter bundles, test mock openings and a guaranteed recruit path, then optional accounts and durable free unlocks. Do the release and rights review. | Players can switch strategies, obtain counters and compete with a starter. Verify that the free chapter and duels each earn repeat visits without rewards. |
| 5 · Later investment | One priced adventure or fixed team if demand supports it. Matchmaking when players overlap. Expeditions, three-seat tests and only much later ranked. | Each addition has to justify its population, maintenance and fairness cost. A queue that rarely fills should stay a friend link plus instant solo. |

**A proposed first session.** Use the [growth study's](../growth.md#two-weeks-to-decide-what-to-build) scale as a starting point. Invite six newcomers and six existing players. First pair by experience. Give them the one-sentence goal and the two ready teams. No coaching during the first exchange. At one midgame freeze, ask both in private to identify the incoming attack, who might die and what the opponent could spend. After the first result do not suggest a rematch. Leave the buttons available and record who initiates, accepts, changes a decision, quits or asks for help. Only then request a controlled seat swap. Follow up separately with experienced competitive pairs to look for solved play.

Use these provisional criteria to decide whether to run a second test. Twelve participants can expose a confusing rule, but cannot establish a reliable retention rate.

- At least five of six newcomers place without intervention and at least four can predict the basic target in an empty-column case. Otherwise change the forecast or movement rule.
- At least eight of twelve can name a choice that changed an outcome. Verify their explanation against the log. Record unsolicited mentions of saving a particular fighter.
- At least half the first-game losers with a chance to replay initiate a no-reward rematch. Report the raw denominator and draws. If only winners want to continue, investigate helpless turns and whether better information would change them.
- Look for a three-to-five-minute median after learning. Report the slowest games, idle time per window, timeout rate, input errors and repeated zero-choice rounds. Do not force a five-minute target by making the clock inaccessible.

Then repeat with independent friend groups, without a facilitator. Distinguish replaying immediately, initiating a duel on another day, bringing a new friend who finishes, and returning for solo play. Record next-day and seven-day follow-up from a consenting cohort or host tally. [Current analytics](../analytics.js) uses a daily cookieless identity and deduplicates most events per page. It cannot establish cross-day player retention and would miss same-page repeats without a new design. Keep private room IDs, chat contents, team codes and unrevealed plans out of analytics. Treat solver output, observed behavior and self-report as separate evidence.

### Later automated balance work

| Order | Experiment | Comparison and decision |
|---|---|---|
| 1 | Rules and replay checks | Independently reproduce the paper logs and tiny boards. Check every legal order for a few two-on-two endings, mirrored seats, simultaneous deaths, spend, cooldowns, target ties, overkill, empty boards, ability failure, packet repeats and the last round. Any divergence blocks balance claims. |
| 2 | Composition and arrival screen | Twelve cards give 792 unordered fives before the cap. Enumerate legal teams and deployment orders. Record choices by round, deployment cost by round, forced final slots and reachable combinations. Compare unrestricted arrivals, the running ceiling and a round-three gate. |
| 3 | Exploit opponents | Cross greedy damage, turtle, 2→6 rush, all mids, stack, spread, kill farming, alternating signatures, scripted protection and adaptive bots. Give each side equal work, then different work. Swap seats and mirror flanks. Train on one set of teams, retest on unseen teams and human-devised counters. |
| 4 | Tactical value | At sampled decisions replay every legal alternative against the same opposing order, then against multiple credible replies and an opponent that adapts later. Count distinct consequences, saves that buy another action, harmful overkill, wasted energy, control denied, lead reversals, consecutive futile turns and the earliest unavoidable outcome on small solved boards. A hindsight win against one answer may be a bad live decision. |
| 5 | Format and territory | Hold final teams and opposing policy fixed for open versus draw, enumerate opening hands, then compare favorite offers with constructed lists at similar cost. Pair identical matches with and without Bifröst. Measure repairs, turn-one choice, repeated pairs, reroll rate, matchup flips and whether plans actually change. Reject rules that mostly change winners by roster rather than decisions. |
| 6 | Rarity and collection | Cross starter, freely earned at fixed game counts and complete access. First compare identical kits with rarity labels hidden or visible to humans. Separately test team-balanced kits, a small one-stat advantage on selected rarities and setup-dependent high ceilings. Vary one stat at a time. Compare effects by matchup, role and skill, including top play. |
| 7 | Starter and economy | Enumerate each curated bundle's owned-only teams, simulate the real bundle distribution and sample the weakest tails deliberately. Track worst starter pairings, time to first usable counter and favorite, median and slowest acquisition paths, exhaustion, exchanges, offers abandoned and gaps with and without paying or watching ads. Test starter and chapter comprehension on humans before adopting any drop rate. |

**How to interpret a win rate.** Score wins as 1, draws as half and losses as 0 for match comparisons. Always show draws separately. Run games in paired blocks with the same setup, swapped pilots and sides, and matched random offers where applicable. Sample across archetypes, then weight separately by likely play frequency. Treat repeated games on one lineup as related. Report uncertainty across independent pairs or groups, including the worst matchups. Millions of copies of the same bot mistake provide very little evidence.

For the **fairness decision**, isolate four questions.

1. **Equal skill.** Give equally strong pilots different inventories, let each optimize its own team, then swap access. Does one collection consistently beat the other? A persistent advantage above a provisional 55% match score for full access warrants blocking paid acceleration and finding the missing counter. This is a warning threshold, never a target or a rarity bonus.
2. **Skill beats ownership.** Calibrate the strong and novice pilots using identical access first. Then give the strong pilot a random starter and the novice a full set. Require the starter pilot to keep a clear winning record across bundles, with the uncertainty interval above even and no routinely hopeless starter. Repeat with people after the bot comparison. If the starting skill gap was weak, the test is inconclusive.
3. **Is a card ever chosen for its job?** Replace one card with the best affordable alternative, re-optimize the team and replay favorable and hostile opponents. Record deployment timing, damage prevented, extra allied strikes earned, accessible counters and which plans disappear. If a common is chosen only to unlock a round-two god, or a new card displaces an older one in every credible use, redesign the pair.
4. **Did the game earn a return?** Randomize the order of formats across groups. Compare voluntary rematches and later returns with reward prompts absent, then repeat with the proposed progression. Record the losing player’s decision separately from the group’s. If packs raise openings but lower completed duels or fairness ratings, stop the pack experiment.

**Do not tune everything together.** Resolve an unreadable targeting rule before changing HP. Fix a dominant arrival sequence before adding draw variance. Check a territory against a stable duel before assessing starter fairness. Preserve a versioned record of setup, hypotheses, measurements, failures and the reason for each change.

<a id="decisions"></a>
## 12. Decisions after review

The [Version 1 decision record](#version-1) supersedes the original format and progression recommendations. The three choices were an eight-card constructed deck with a guaranteed captain, individual power and combination potential balanced at team level, and social play before solo progression and competitive matchmaking. The [V1 playtest sheet](rules-v1.md) allows every fighter immediately. Test energy gains and fighter abilities without a deck budget first.

**My vote is to test the [two opening orders](rules-v1.md#does-the-opener-change-the-result) with two people before building a collection.** Watch whether the player can explain when to save the copy, then let both players move and change orders freely. See whether the loser wants another try.
