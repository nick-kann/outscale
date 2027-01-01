# Pantheon captain progression and fighter reworks

**Pantheon Ascension is ready for review in the main client.** Choose Ascension before picking an opponent. The [playtest guide](board/README.md#pantheon-ascension) covers bot, pass-and-play and friend games. Beta remains the default and has its own saved deck. [Captain Lab](board/README.md#build-and-play) still has the matchup presets and simulation reports. The integrated build is approved for deployment.

[Backlog](../roadmap.md#devlog-and-backlog) · [Shared board handoff](PANTHEON-HANDOFF.md) · [Current match settings](board-design.md#match-settings)

## Review checklist

**Done in the solo lab.** All 90 fighters have playable captain upgrades. Thirteen passes of development and bot testing cover the economy, ability changes, support and trick decks. [Pass eight](playtests/guard.md) removed Spear. Keep Hook and Monster unchanged for now. A score below 50% alone is no reason to buff a deck.

### Before integration

- [x] **Review the economy and match settings.** [Six fighter slots](playtests/economy.md) are now in the lab. Keep all other settings for human testing.
- [x] **Review XP thresholds and promotion prices.** [The six-slot comparison](playtests/promotions.md) supports keeping 1/2/3 cumulative XP and 2/2/3 energy.
- [x] **Investigate Commander XP.** [Matched XP tests](playtests/classes.md) separate access to final forms from winning. Keep the three triggers for human testing.
- [x] **Test uncapped Commander XP, Monster and Mermaid.** [The follow-up](playtests/duo.md) compares four lineups each, captain swaps, delayed deployment and guaranteed XP.
- [x] **Buff Mermaid and retest.** [Checked her shield and Awakening](playtests/mermaid.md) on four teams. Check her early positioning in human games.
- [x] **Count every charge for deployed Commanders.** [Pass eleven](#eleventh-pass) removes the incentive to stagger skills for XP.
- [x] **Review unclear or underwhelming kits.** [All 90 kits and 256 targeted games](playtests/ability-review.md) flagged Wukong III, Bunyan IV and Van Helsing IV. The follow-up tested all three proposed changes.
- [x] **Run the broad balance test.** [Pass twelve](playtests/field.md) checks all 90 captains, four Common replacements, XP, 42 preset lineups, specific counters and the three promotion buffs. Keep the six-slot settings for human testing.
- [x] **Integrate Pantheon Ascension as an option alongside Beta.** Keep all 90 fighters available for this trial. Reveal the captains to both players when the match starts. Show public progression, private promotion choices and both replay perspectives. See the [implementation handoff](#implementation-handoff).
- [x] **Update combat art and animated examples.** [Review all 90 fighters](board/README.md#visual-review), including the 37 reworked base kits. Compare the examples with live outcomes, especially when several allies heal together.
- [x] **Approve Ascension for release.** Keep Beta as the default. New production friend games use the server-managed rooms.
- [ ] **Check real devices.** Verify captain selection, first-round reveal, upgrade timing and rank IV effects on a phone. Test an invitation across two devices and resume a saved Beta match.

### Main game playtests

Use the standalone lab to look up the named lineups below. Recreate them under **Ascension → Customize** for the human games. Try at least one substitution when testing how much a deck depends on a particular teammate.

- [ ] **Defend against Mulan.** [Guard and Relief scored 62.5% with Mulan leading and 50.8% with Robin](playtests/field.md#mulan-with-support). The [1 shield and Flank trials](playtests/mulan-shield.md) left team scores about the same. Keep the current 2 shield. [Attack-based Flank refresh](playtests/mulan-flank.md) cut repeat finishes from 34 to 14. Check whether the defender can deny a recharge by shielding the target and still cover another lane. Start with Pins against Stack. Save Medusa’s stone for the turn Mulan can cross diagonally with Flank again. Repeat with Hunters, an all-Common team. Record who actually crosses and whether defending Mulan exposed another lane. [Earlier bots stopped Mulan more often but still lost to her team](playtests/focus.md#can-opponents-adapt).
- [ ] **Check Commander XP.** Play Florence and Zeus. If either stalls at two XP, did the team run out of charges, did the captain go down or did the match end first? Try spending two or three charges together, then stagger them in a rematch. Can both players anticipate the next promotion?
- [ ] **Check healing, shields and energy.** Play Infirmary with Florence, then make Mulan captain without changing the other cards. Can Florence and Tin keep a moving ally alive? Note the round of each promotion, a summon you delayed to afford it and whether the rival’s next upgrade was clear. Check whether waiting for Mythics still feels too easy.
- [ ] **Test the trick decks from both sides.** Try Duel against Flankers and swap sides. Can you threaten Achilles’s heel without conceding a crossing? Try Breakaway for speed. Check whether people see how to stop Hook, Piper and the Trojan Horse. Try [ice, graves, decoys and the coffin](playtests/trick-ideas.md) with missing partners. Keep Mulan in the Odysseus core when swapping other cards.
- [ ] **Review individual kits.** Check Van Helsing’s second Bolt against healers and runners, Bunyan’s wider cleave against staggered formations and Wukong’s shield after an early split. Try both suggested decks for Leonardo, Mermaid, Holmes and Nemo. Can the rival defend Pulley? Does Mermaid sing often enough? [Leonardo’s last two promotion buffs](playtests/song.md) came after his dedicated comparison. His targeted balance retest remains optional.

### After playtesting

- [ ] **Decide what needs tuning.** Record the deck, rival, round and decision that felt unclear or had no answer. For changes, repeat the relevant matchups from both seats with the original teams and affordable replacements. [Balance studies](#balance-and-playtesting) cover different rules versions.

## Design direction

- **A player should be able to build a competitive deck around a Common.** Give starter collections several coherent strategies. Rarity can add complexity and spectacle. It grants no automatic combat advantage. Every fighter can captain a deck and reach their full form within a duel. No permanent collection levels are required.
- **Design all three forms together.** A base fighter needs a job even as one of the nine teammates. Awakening changes how that fighter plays. Ascension delivers the strongest expression of the same idea. Keep useful existing signatures where they work.
- **Class determines how the team earns XP.** The fighter determines both evolutions. There is no shared class ability. A new passive, aura, transformed attack, extra charge or timed recharge may fit an individual fighter. Preserve one charge by default. A spent signature must still leave a meaningful upgrade.
- **Give the rival an answer.** Show the captain’s future forms from round one. Describe how to disrupt the plan with movement, timing, pressure or accessible recruits. Keep powerful combinations when an opponent who understands them can respond. Crossing remains the objective.

## First fighter drafts

The first six drafts became working kits. The roster browser shows price, base stats, XP condition, all four ranks, partners and a counter. Filter by rarity or class, or check **Show reworked base abilities only** to see all 37 mechanical changes from v12. Use **Recently updated** for the Little Mermaid, Achilles, Jack Frost, the Monster, Sun Wukong, Paul Bunyan and Van Helsing. Expand **Compare with v12** on a changed card. Genie and Odysseus have wording clarifications only.

| Roster | First deck to try | Source |
|---|---|---|
| [45 Commons](commons.md) | Commons · Escort cheap runners with Leonidas. Switch to Robin for a finishing shot or Mulan to race. | [Commons](board/commons.js) |
| [24 Rares and 15 Legendaries](legends.md) | Roundtable · Form up around Arthur. Warband · Fight on the marked targets to trigger Ares. | [Rares and Legendaries](board/legends.js) |
| [6 Mythics](mythics.md) | Harvest · Trade cheap fighters to grow Reaper, then decide whether to spend his souls on Death Sentence. | [Mythics](board/mythics.js) |

**Keep the fantasy easy to read.** Start from one thing the fighter does well. Make the next form reward that same play, and give the rival an answer they can find on the board. Reaper’s additional resource buys a decision between sustained attack and a delayed strike. Most fighters can get by with a familiar action, positioning or timing.

**Make support repeatable.** [Twelve ordinary recruits](support.md) can heal or shield teammates repeatedly. Let a healer help while the team advances. Holding position can still pay more when several allies are hurt. Use the forecast to decide whether to risk a formation and the [replay measurements](playtests/captains-2.md#support-in-56-infirmary-games) to distinguish a grant from HP actually saved.

## Thirteenth pass

The solo lab uses `pantheon-captains-13` and `pantheon-bases-10`. [Mulan](commons.md#mulan--conqueror) earns Flank at IV by dealing HP damage with a basic, including on the promotion turn. A saved charge stays ready. The 2 shield at III, ally support and team XP are unchanged.

[The paired study](playtests/mulan-flank.md) found fewer finishes with a second or later Flank. The three support decks still scored 65% over 160 Hard starts. Keep healing and shielding as they are for the human test. Swap sides and check whether the defender can stop a supported runner without opening another lane.

## Twelfth pass

That pass used `pantheon-captains-12` and `pantheon-bases-10`. [The six-slot study](playtests/field.md) covers all 90 captains, four Common replacements per lineup, team XP and the three changes below. Prices and match settings stay the same.

- **Sun Wukong III** gives each surviving body 1 shield next round, including a lone Wukong. A split on the promotion turn grants the shield only once. A later split still gets 1 per body at III or 2 at IV.
- **Paul Bunyan IV** hits all enemies in the three tiles behind his basic target for 2 each. Against D4 from C4, that means E3, E4 and E5. Only the primary hit pierces shields.
- **Van Helsing IV** readies one Silver Bolt at the end of the promotion round. A banked charge stays at one. His anti-healing bonus still applies to basics.

## Eleventh pass

That pass used `pantheon-captains-11` and `pantheon-bases-10`. When a Commander starts the round on the board, each ability charge the team spends earns 1 XP. Players can coordinate skills without giving up progression. In the [earlier comparison](playtests/duo.md#one-xp-per-charge), 44 of 128 Commander starts reached IV with this rule, up from 36. The median Ascension round held at 10.

We replayed the Monster opening from both seats in this build. Spending three charges in round 3 earned all 3 XP. Spreading the charges across rounds 3–5 also worked. Both plans reached IV on round 6 because promotions still cost 2/2/3 energy and take separate turns.

## Tenth pass

That pass used `pantheon-captains-10` and `pantheon-bases-10`. Mermaid gains one shield at reveal if at least one teammate is within song range. Awakening extends that range from 2 to 3 and readies Siren Song once at the end of the turn. Her healing amounts, Encore and the Commander XP rules stay the same. [Matched games and fresh hands](playtests/mermaid.md) cover her as captain and teammate.

## Ninth pass

That pass used `pantheon-captains-9` and `pantheon-bases-9`. Both allow six fighters per side. A summon, a Trojan Horse passenger and an Anubis revival each need a slot. A pending coffin return reserves one. Wukong’s decoys take no extra slots. Live Beta stays at five.

[900 games across five promotion settings](playtests/promotions.md) put Awakening at round 9 and Ascension at round 10 for the median buyer under the current rules. Keep the promotion schedule. The [XP follow-up](playtests/classes.md) compares the three triggers with the same captains and tests a second point for two different charge spenders.

## Eighth pass

That pass used `pantheon-captains-8` and `pantheon-bases-8`. Achilles has a passive guard and no active skill. His basic deals 4 damage, rising to 5 at III. Guard the three marked rear tiles before advancing. A melee hit from one of them lands before ordinary movement. Pulls, freezes and friendly protection still matter.

**Balance by role.** A deck can score below half and still give its captain a distinctive, competitive plan. Look for repeated trouble using the trick, dependence on scarce teammates or poor performance across several plausible teams before buffing a fighter. Compare original lineups with affordable substitutions. [See the guard, pull and grave tests](playtests/guard.md).

## Seventh pass

The earlier lab used `pantheon-captains-7` and `pantheon-bases-7`. Keep v12 rooms and saves separate. Read the [matched comparisons](playtests/payoffs.md) and [playable examples](playtests/trick-ideas.md).

- **Achilles** blocks damage straight ahead from rank I, then all forward angles at III. At IV only hits from behind can hurt him. The three marked rear tiles remain lethal to a named basic. This version still included Spear and two refreshes. Control and movement effects still work.
- **Sun Wukong** can reveal with a basic worth +2 damage per surviving decoy. The enemy can still spoil the split or remove the copies before he fires.
- **Frankenstein’s Monster** can take parts from either side. Even an ordinary melee fighter supplies 3 ATK. A rival on the grave denies collection.
- **Jack Frost** gains 2 shield for laying ice and gives 2 shield to friendly riders. Both sides can still ride it.

A favorite partner being a widely available Common is acceptable. Mulan can stay a strong reason to play Odysseus. Use substitutions to spot a collection barrier, then factor in how hard the cards are to obtain. Keep the coffin as it is until there is stronger evidence that Dracula dominates.

## Sixth pass

The earlier lab used `pantheon-captains-6` and `pantheon-bases-6`. Try [Highway, Parts, Monte and Coffin](playtests/trick-ideas.md). Achilles also exposes the two rear diagonals. Target him from a marked tile with a basic to kill through shields. Melee can reach those diagonals. His front guard, vulnerable sides, Spear and promotions stay the same.

**Build around one recognizable play.** Give the fighter a memorable action, a visible warning and a counter. A few natural partners can form a core. Leave room for players to discover how they want to use it. Test whether the team can still compete and perform the trick when real collections are missing cards. Remove an important partner, then several teammates, and play the same deals with affordable replacements. Designing multiple named playstyles is optional. A balanced team score alone can hide a trick that rarely happens. Record setup opportunities, attempts and payoffs separately wherever possible. See [the two studies](playtests/collections.md).

## Fifth pass

The earlier [Achilles test](playtests/heel.md) used one vulnerable tile. The variants there remain playable as example lineups. Those tests compared specific decks and did not measure how well a partial collection could substitute teammates.

## Fourth pass

The previous rules used `pantheon-captains-4.1` and `pantheon-bases-4`. Siren Song and the option to attack during Pulley work for ordinary recruits. The [640 Hard games](playtests/song.md) predate the small captain buff to Leonardo. They repeat the earlier deals with the revised abilities and bot decisions.

- **The Little Mermaid** replaces Undertow with Siren Song. Choose Skill and tap her tile to heal every teammate within 2 for 2 before attacks. Each surviving teammate who dealt HP damage with a basic and ends within 2 heals 1 while she survives. At III, both heals reach 3. At IV, Encore readies the song on promotion and each time her own basic deals HP damage.
- **Leonardo da Vinci** lets the passenger Hold or make one legal basic from the starting tile during Pulley. The slide and 2 shield still work. Both sides can slide directly into his row. At III he still protects his row for 2 and now readies Pulley once when he awakens. At IV the linked basic also deals 1 extra damage. He retains the round-by-round refresh and the passenger’s 2 shield next round. These promotion changes have rules tests only.

## Third pass

The previous study used `pantheon-captains-3` and `pantheon-bases-3`. Keep costs, XP, promotion bonuses, income and match limits fixed. Judge a starter collection by the different plans it can run and how often a Common earns a place in a mixed deck. Compare ordinary recruits with captains separately. The [mixed deck report](playtests/mixed.md) includes individual scores, deployment, the Hard follow-up and five new presets.

| Fighter | Change to try |
|---|---|
| Bigfoot and Tooth Fairy | One treats adjacent survivors every round. The other heals a recently hurt teammate anywhere. Bigfoot also readies Safe Passage at IV. |
| Leonardo and Michael | Protect a row or wounded teammates within 2 even after a signature is spent. III increases protection. At IV Pulley recharges every round and gives the passenger another shield next turn. |
| Alexander | Order a forward step to protect teammates within 2, including stationary shooters. |
| Florence | Keep a teammate ahead within 2 for personal protection. IV makes Field Dressing available every round. Bots now prefer this formation when she leads. |
| Einstein and Mermaid | Bent Light reaches a shooter within 2. III protects ranged basics and IV restores Bent Light. Undertow can also pull a teammate on Hold. III rewards sidesteps as well as retreats. IV restores Undertow each round and boosts the rescued fighter’s shot. |
| Nemo | Change rows to bank shield at III. Open a round protected at IV to hit for 2 extra with a basic. |
| Baba Yaga and Peter Pan | Find partners within 2. Baba also heals resting allies within 2 at III. Peter can jump over enemies, and his III shield applies on jumps as well as follows. |
| Sherlock Holmes | A correct prediction deals 2 at III, 3 at IV. At IV a miss no longer locks him out. |

## Second pass

A condition should reward something the team already wants to do. If a fighter needs an opponent to cooperate, give them useful work on ordinary turns too. At IV, a spent signature should have time to matter. An immediate refresh buys one use, with a stronger condition for earning another. Keep a response window when a repeatable ability can cross the goal.

| Fighters | Change to test |
|---|---|
| Florence Nightingale, Santa Claus | Florence treats one ally while moving or attacking and a group on Hold. Santa heals his final row every round. |
| Tin Woodman, Leonidas | Tin chooses the lowest-HP neighbor. Leonidas guards the teammates above and below him even without a promotion. Both gain wider coverage. |
| Alexander, Napoleon, Tinker Bell | March within 2, sidestep under covering fire or use Tinker’s III shield on an advance. A collision is a bonus for Tinker at IV. |
| Arthur, Joan, Odysseus | Arthur can guard an advance from a fixed position. Joan shields the front line even when she stays behind. Odysseus rewards finishing a step beside an ally with a bigger reward for following. |
| Merlin, Michael | Merlin protects against the first named basic and one more. Michael shields adjacent allies at any amount of missing HP. |
| Ahab, Blackbeard, David, Earhart, Robin Hood | Ascending readies a spent signature. Keep the individual conditions for subsequent refreshes. Florence, Leonidas, Napoleon and Tinker also gain an immediate refresh. |
| Achilles, Anubis, Poseidon, Wicked Witch | Achilles wins a trade even in a crowd. Anubis also empowers neighbors of friendly graves. Poseidon punishes movement. Winged Monkeys can hit a lone enemy and still reward a crowded row. |
| Mulan | At IV, a basic that deals HP damage readies Flank for next round. Deny the hit or cover the diagonal. |

The six Mythics keep their first-pass kits. Economy, classes, timing and limits stay fixed for the comparison. That pass used `pantheon-captains-2` and `pantheon-bases-2`. The [first experiment](playtests/captains.md) remains available for comparison.

## Progression to test

These are the trial values. Each fighter has one fixed class. Award XP at round end up to 3 total. Warriors and Conquerors earn at most 1 XP per round. The captain can earn the first point in hand. Further points require a captain already on the board at round start.

| Class | Team action that earns 1 XP |
|---|---|
| Warrior | Cause actual enemy HP loss. Fully blocked hits do not count. |
| Commander | Count each team charge spent, including triggered passives and interrupted casts. Free support effects grant no XP. |
| Conqueror | Reach midfield or beyond by a step or friendly ability. Each fighter counts once. Enemy displacement, terrain and arrivals do not count. |

| Rank | Total XP needed | Energy paid for this step | Gain at this step |
|---|---:|---:|---|
| I · Captain | 0 | 0 | Printed stats and base ability. Pay the usual summon cost. |
| II · Veteran | 1 | 2 | +2 current and maximum HP |
| III · Awakened | 2 | 2 | +1 basic damage and a unique evolution |
| IV · Ascended | 3 | 3 | +2 current and maximum HP and the fighter’s full evolution |

Full investment costs 7 energy beyond recruitment and gives +4 HP and +1 basic damage before individual effects. XP thresholds are cumulative. No automatic upgrades for waiting.

Reserve one optional promotion per round on a captain already in play. Recruits, Trojan Horse passengers and promotions share the energy budget. The promotion keeps the fighter’s order and stays private until both plans lock. Stats and passive effects apply before abilities. Select orders using the rank and charges visible at planning time. New orders and restored active charges become selectable next round. A recharge never stores a second charge. Ares has an explicit timer. Ra can spend a restored passive immediately.

Anubis brings a captain back at 3 HP with their earned rank, maximum HP and a spent charge. Per-life bonuses clear. Repeated defeats of a revived fighter give Reaper no souls. Tied crossers leave without dying. XP persists on the team and a captain absent after deployment earns none. A captain in hand can gain only the first point.

The current lab uses 7×7, ten distinct cards, up to five in hand, six active per side, 3 income each round and a bank of 9. Draws, income and summoning end after round 12. Banked energy can pay for upgrades through round 20. The [economy review](playtests/economy.md) explains the extra slot.

## Why test these numbers

Exploratory Hard bot trials used [v12 at d15d0eb](https://github.com/nick-kann/outscale/commit/d15d0eb8698b5f27bd92a0fcdfbfc7a938473879), both arenas and swapped seats. All combat used ordinary captains. These observations motivate the prototype. They do not establish human balance or the effects of new abilities.

- The six Mythics cost 35 energy combined. Current income can supply 36 before overflow. Across 110 deals with a 1- or 2-cost ally in the opening hand, passing twice then recruiting only Mythics with Zeus or Buddha as captain scored 62.7% and playing a cheap ally before the same round-three captain then recruiting freely scored 63.6%. Each plan played 220 games with draws worth half. Both plans used the same six-Mythic deck with Mulan, Werewolf, David and Robin Hood. They also differed in later recruitment.
- Across 174 fresh deals per economy, the current rules lost 4.25 energy per player to overflow on average. Cutting income to 2 after round one reduced overflow to 0.38 but captain deployment fell from 75.6% to 51.4%. Test promotion spending before cutting income.
- The 348 current-income games lasted a median 15 rounds. The 512 captains present for at least one planning round had a median seven turns in play. Applying each XP trigger separately to these histories while preserving recorded summons put III around round 9 for those who could afford it. About 52–57% could reach III. Lowering IV from 4 XP to 3 raised estimated access from 11–24% to 22–31%, leaving a median 3–4 active rounds including the purchase. Most had spent their signature by then. These are timing estimates with unchanged decisions and survival.

## Balance and playtesting

- [Pass twelve](playtests/field.md) checks the earlier automatic Flank rules with the full roster, revised Mermaid, Commander XP and three promotion buffs.

- [Pass nine](playtests/promotions.md) checks XP and promotion costs with six fighter slots. The earlier studies used five unless marked otherwise.

- [Pass eight](playtests/guard.md) covers passive Achilles, two Hook decks and Monster. [Pass seven](playtests/payoffs.md) tests ice shields, decoy damage and grave access. [Pass six](playtests/collections.md) covers the wider heel and missing teammates.

- The [trick deck study](playtests/tricks.md) compares nine playable presets with the same teams unable to use their captain’s signature. In the lab, open **Try a trick deck**.
- [Fourth pass](playtests/song.md) covers Siren Song and Pulley, two alternate captains per fighter and a five-healer team.

- [Captain and Common follow-up](playtests/focus.md) covers Mulan’s shield and Flank, two decks built around each of Leonardo, Holmes, Nemo and Mermaid, and a fresh comparison for Blackbeard and Sandman. From a fighter’s card, choose a suggested deck to see the plan. Pick its second card and make them captain to try the same comparison. The simulation variants are confined to the test script.

- [Third pass](playtests/mixed.md) compares all 45 Commons in mixed lineups and tests different sources of team support.
- [Second pass results, trial commands and limits](playtests/captains-2.md) cover both maps, seat swaps, base-only comparisons, paid progression, early spending and a captain swap. Current bots can reserve a promotion and compare it with recruiting. They still use general tactics.
- Ask human players to explain the rival’s next evolution, point out a counter and name a summon they delayed. Try spending a signature early. Check that the upgrade still matters. Compare Florence and Mulan with identical teammates.
- The local page offers both opponents’ card details, manual planning, an editable suggested plan and per-round public snapshots. It has no account storage, online play, matchmaking or animated effects. The experiment leaves the deployed room protocol unchanged.

## Implementation handoff

Pass `baseTrialVersion` or `captainRulesVersion` as the fourth argument to `createMatch`. Omitting it creates v12. [Captain rules](board/captains.js) define the versions, XP, HP caps and promotion cost. [Engine](board/engine.js) validates spending and reconstructs legal orders. [Exchange](board/exchange.js) applies both purchases and computes public progress once. Keep planning on the public view. Use `sceneFor` to produce a round review.

The [roster builder](board/roster.cjs) supplies printed stats, unchanged abilities and v12 text. Trial kits supply only their overrides. Order hooks run during planning, then protection, damage changes, avoidance, emergency rescues, movement and round-end hooks run during resolution. Use the actual HP log for damage triggers and bank next-round shields separately. Check both orientations and the fast forecast when editing a kit.

Run both builds and the regression commands in [AGENTS.md](../../AGENTS.md), then run `python3 tests/captains.py` from the board directory. The standalone file is `board/dist/captains/index.html`. Keep it outside the production `dist/play` directory. The [main game checks](board/README.md#regression-and-simulation-checks) cover the roster, promotion orders, animated reveals and [both seats](board/MULTIPLAYER.md).
