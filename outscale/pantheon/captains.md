# Pantheon captain progression and fighter reworks

**Design handoff · unimplemented.** Start by drafting fighters on paper. [Shared board v12](board/RULES.md) still guarantees the captain in hand with printed stats. Keep live card text in [board abilities](board-abilities.md) and [collection ideas](collection-ideas.md) unchanged during design. The [roster builder](board/roster.cjs) compiles both into the game.

[Backlog](../roadmap.md#devlog-and-backlog) · [Shared board handoff](PANTHEON-HANDOFF.md) · [Current match settings](board-design.md#match-settings)

## Design direction

- **A player should be able to build a competitive deck around a Common.** Give starter collections several coherent strategies. Rarity can add complexity and spectacle. It grants no automatic combat advantage. Every fighter can captain a deck and reach their full form within a duel. No permanent collection levels are required.
- **Design all three forms together.** A base fighter needs a job even as one of the nine teammates. Awakening changes how that fighter plays. Ascension delivers the strongest expression of the same idea. Keep useful existing signatures where they work.
- **Class determines how the team earns XP.** The fighter determines both evolutions. There is no shared class ability. A new passive, aura, transformed attack, extra charge or timed recharge may fit an individual fighter. Preserve one charge by default. A spent signature must still leave a meaningful upgrade.
- **Give the rival an answer.** Show the captain’s future forms from round one. Describe how to disrupt the plan with movement, timing, pressure or accessible recruits. Keep powerful combinations when an opponent who understands them can respond. Crossing remains the objective.

## First fighter drafts

**Write one draft per fighter**, starting with contrasting examples across all four tiers. Use the [working rarity list](board/rarities.json) and [stable IDs](../roster-v8.json). Cover all six Mythics, all 15 Legendaries and a representative set of Commons and Rares before expanding to all 90. Include at least one playable starter strategy without high-rarity dependencies.

For each draft record the fighter ID and fantasy, current and proposed base ability, partners and deck plan, XP class, Level III change, Level IV change, and an opponent’s response. Specify timing, caps, charge use and what happens if the original ability has already fired. Include a board position that tests the intended play and one that defeats it. Mark untested ideas clearly.

These examples are **sketches for review**. No fighter assignment or ability value is final.

| Fighter | Base plan | III · Awakened | IV · Ascended |
|---|---|---|---|
| Robin Hood · Common | Cheap allies wound enemies for Thread the Needle. | Basics against wounded targets ignore intervening fighters. | A basic knockout restores a spent signature. Test repeated finishes and cover. |
| Leonidas · Common | Escort a formation with Shield Wall. | Adjacent allies start each round with 1 shield. | Save an adjacent ally from a lethal hit once. Resolve priority with Ra. |
| King Arthur · Rare | Build around Round Table and formation size. | Draft a reason to advance together. | Test whether splitting the formation still gives the rival an opening. |
| Ares · Legendary | Encourage allies to fight around God of War. | Ally damage earns up to 2 shield for next round. | Test an immediate recharge and a three-round cooldown against the time left in play. |
| Zeus · Mythic | Punish clustered teams with Chain Lightning. | A basic hit arcs for 1 to a neighboring enemy. | Restore the signature and allow a fourth target. Check spacing as a defense. |

**Grim Reaper · Mythic.** Explore Soul Harvest as the base passive. While fielded, gain +1 basic damage per other fighter defeated on either side, up to +3. Try healing 1 per death at III. Define simultaneous defeats, rescues, repeat deaths after revival and the attack cap. Tied crossers leave play without dying. **Level IV is open. Do not reuse the current short-range Last Hour as the final reward.** A map-wide effect is one idea to explore. Decide its targets, warning and counterplay before adopting anything.

## Progression to test

The following numbers are starting values. Assign one fixed class per fighter. Award at most 1 XP at round end, even if several allies qualify. The captain can earn the first point in hand. Further points require a captain already on the board at round start.

| Class | Team action that earns 1 XP |
|---|---|
| Warrior | Cause actual enemy HP loss. Fully blocked hits do not count. |
| Commander | Spend a signature charge. Test passive triggers and interrupted casts explicitly. |
| Conqueror | Move a fighter to midfield or beyond for its first time. Count each fighter once per duel. Define forced movement and special arrivals. |

| Rank | Total XP needed | Energy paid for this step | Gain at this step |
|---|---:|---:|---|
| I · Captain | 0 | 0 | Printed stats and base ability. Pay the usual summon cost. |
| II · Veteran | 1 | 2 | +2 current and maximum HP |
| III · Awakened | 2 | 2 | +1 basic damage and a unique evolution |
| IV · Ascended | 3 | 3 | +2 current and maximum HP and the fighter’s full evolution |

Full investment costs 7 energy beyond recruitment and gives +4 HP and +1 basic damage before individual effects. XP thresholds are cumulative. No automatic upgrades for waiting.

Try one optional promotion per planning round on an already fielded captain. Share the energy budget with recruits. Keep the fighter’s order. Reserve privately, allow edits until lock and reveal both purchases together before abilities. Show public XP, rank and remaining charges on both cards and in replay. Decide how same-round targeting, death, revival and recharges work before coding. A revival must never apply an earned HP bonus twice.

Keep 7×7, ten distinct cards, five in hand, five active per side, 3 income each round and a bank of 9. Draws, income and summoning end after round 12. Allow spending banked energy on upgrades through round 20. Keep the existing match length.

## Why test these numbers

Exploratory Hard bot trials used [v12 at d15d0eb](https://github.com/nick-kann/outscale/commit/d15d0eb8698b5f27bd92a0fcdfbfc7a938473879), both arenas and swapped seats. All combat used ordinary captains. These observations motivate the prototype. They do not establish human balance or the effects of new abilities.

- The six Mythics cost 35 energy combined. Current income can supply 36 before overflow. Across 110 deals with a 1- or 2-cost ally in the opening hand, passing twice then recruiting only Mythics with Zeus or Buddha as captain scored 62.7% and playing a cheap ally before the same round-three captain then recruiting freely scored 63.6%. Each plan played 220 games with draws worth half. Both plans used the same six-Mythic deck with Mulan, Werewolf, David and Robin Hood. They also differed in later recruitment.
- Across 174 fresh deals per economy, the current rules lost 4.25 energy per player to overflow on average. Cutting income to 2 after round one reduced overflow to 0.38 but captain deployment fell from 75.6% to 51.4%. Test promotion spending before cutting income.
- The 348 current-income games lasted a median 15 rounds. The 512 captains present for at least one planning round had a median seven turns in play. Applying each XP trigger separately to these histories while preserving recorded summons put III around round 9 for those who could afford it. About 52–57% could reach III. Lowering IV from 4 XP to 3 raised estimated access from 11–24% to 22–31%, leaving a median 3–4 active rounds including the purchase. Most had spent their signature by then. These are timing estimates with unchanged decisions and survival.

## Balance and playtesting

1. Compare v12, reworked bases alone, and the same bases with paid captain progression. Give bots explicit upgrade choices. Test free upgrades or lower income separately. Keep seeds, rosters, versions and results under [playtests](playtests/).
2. Swap seats and use both maps. Compare starter decks, heavy Mythic teams, early pressure, ranged stacks, melee and defense. Report Hard and Expert separately. Track score, draws, match length, energy overflow, full slots, captain entry, rank timing, turns left and actual use of each evolution. Check whether one class or rarity consistently dominates after opponents adapt.
3. With people, check whether both players can predict the upgrade, explain the counter and name a summon they delayed to afford it. Check phone readability, both viewpoints, pauses and reduced motion.
4. Implement under a new rules version. Preserve old cards, rooms, saves and replays. Keep legal orders, the resolver, bot forecasts, private views, client and room worker in sync. Follow the [build and regression checks](board/README.md#regression-and-simulation-checks) and [repository checks](../../AGENTS.md#checks). Record decisions and measured results in the handoff and roadmap as work lands.
