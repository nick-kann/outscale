# OUTSCALE · Pantheon · Duel rules

**Version `pantheon-1` · Frozen for the first local duel.** This sheet defines the Colosseum, all 17 fighters and the order of play. The same rules apply to both seats. The numbers match the Full cards used in the [six preset duels](playtests/presets-v1.md). The [original playtest sheet](rules-v1.md) and [first Mythics](playtests/mythics-v1.md) preserve earlier games, including Stone Copy.

> Pick eight. Deploy five. Each round, place in secret, read the revealed attacks and spend energy or pass. Everyone strikes together. After the fifth deployment, win by leaving only your team standing.

[Deal](#deal) · [Cards](#cards) · [Round](#round) · [Damage](#damage) · [Knockouts](#knockouts) · [End of round](#end-of-round) · [Referee checks](#referee-checks) · [Odin review](playtests/odin-v1.md)

## Deal

- Use the neutral Colosseum. No terrain effects, clock or first player. Each side picks eight distinct cards and one of those eight as captain. No price, energy requirement, rarity restriction or captain bonus. The same fighter can appear on opposite sides. The [three presets](playtests/table-session.md#optional-rematch-presets) use these rules.
- Lock decks, then reveal both captains together. Independently shuffle each side’s seven other cards uniformly without replacement. Start with the captain and the first two shuffled cards. The captain may stay in hand. No mulligan.
- Start with empty boards and 0 energy. Deploy one card each round through R5. Keep the two unused cards and draw one before each of R2–5. After R5 there are five deployments, two cards left in hand and one undrawn. There are no more draws or deployments.
- Each side owns six cells. Both players use the same left and right, including for arrows and lightning. LF, CF and RF are left, center and right front. LR, CR and RR are the corresponding rear cells. One fighter per cell. A column partner is the ally in the other cell of that column.

## Cards

Use the [roster IDs](../roster-v8.json) for identity. HP is starting and maximum health. ATK is basic damage. Gain is energy on deployment. A number in the cost column buys **one** skill activation. Passive and arrival effects use no order or energy. A skill leaves the basic intact unless a separate effect stops it.

| Fighter | ID | Gain | HP | ATK | Cost | Signature and legal choice |
|---|---|---|---|---|---|---|
| David | `david` | +5 | 5 | 2 | 2 | Deal 3 to one enemy with printed gain +0, +1 or +2, even in the rear. |
| Florence Nightingale | `nightingale` | +5 | 5 | 1 | 3 | Once per duel, heal one other wounded ally for 3. |
| Leonidas | `leonidas` | +4 | 7 | 2 | 2 | While in a front cell, shield himself for 2. |
| Mulan | `mulan` | +4 | 6 | 2 | 2 | Deal 2 to one enemy in a front cell. |
| Robin Hood | `robin` | +4 | 5 | 2 | 4 | Deal 3 to one wounded enemy in either row. |
| Blackbeard | `blackbeard` | +3 | 6 | 2 | 4 | Choose one occupied enemy column. Deal 2 to each enemy there. |
| Tin Woodman | `tin` | +3 | 8 | 2 | Passive | Reduce the total skill damage he takes by 1 per exchange. Apply this to Last Hour first. |
| Athena | `athena` | +2 | 8 | 2 | 2 | Shield one other ally for 3. |
| Medusa | `medusa` | +2 | 6 | 3 | 3 | Suppress one enemy’s basic for this exchange. Their skill still works. |
| Werewolf | `werewolf` | +2 | 7 | 2 | Passive | Once per duel, gain 1 permanent ATK if he survives and his basic hits a fighter who falls in the exchange. |
| Hercules | `hercules` | +1 | 8 | 3 | 3 | Deal 2 more as skill damage to his locked basic target. Requires that target in his own column. |
| Odin | `odin` | +1 | 8 | 2 | 2 | **Gungnir.** Mark any enemy cell, even an empty one. Next round deal 4 to its occupant. Available R1–8. |
| Ra | `ra` | +1 | 7 | 2 | Arrival | **Sunrise.** Mark his wounded column partner on entry. If they fall this exchange and Ra has at least 4 HP after damage, spend 3 of his HP to return them on 3. |
| Buddha | `buddha` | +0 | 8 | 2 | 4 | **Five Elements Mountain.** Seal one other fighter on either side. They deal and take no basic or skill damage this exchange. |
| Zeus | `zeus` | +0 | 7 | 2 | 4 | **Chain Lightning.** Choose an enemy and left or right. Deal 3, then 2 and 1 along that row. Stop at the first gap or edge. |
| Grim Reaper | `reaper` | +0 | 7 | 3 | 3 | **Last Hour.** Deal 3 through shields to an enemy on 3 HP or less. |
| Sun Wukong | `wukong` | +0 | 8 | 3 | 3 | **Monkey Army.** Deal 2 to the rearmost enemy in each occupied column other than his own. Requires at least one such column. |

## Round

### 1. Prepare and place

In R1 both players choose privately and must deploy at CF. From R2 on, each player may slide **one** survivor to **any** empty friendly cell, then must deploy if this is R2–5. The newcomer can take the vacated cell. No swaps or second slide. The newcomer cannot slide on arrival. From R6 on, just slide or hold. Wounds and positions persist.

Each player can change their own plan until lock. Validate the full plan privately against that seat’s hand and board. Reveal both placements together only after both lock. An illegal plan stays unlocked for correction. Neither player can react to an unrevealed slide.

### 2. Gain energy and preview

In R1–5, add each arrival’s printed gain to that team’s single pool when placements are revealed. From R6 through R9, give each side 3 at round start before slides instead. **Cap at 6 immediately.** Show overflow lost. Carry the balance forward. Defeat, revival and movement never change the pool.

Every fighter, including a new arrival or an isolated rear fighter, makes one basic. Lock its target on the revealed board.

1. Use the enemy column directly opposite. If empty, use the nearest occupied enemy column. On a tie from center, choose left on odd rounds and right on even rounds.
2. Hit the front fighter there if present, otherwise the rear. An isolated rear fighter still counts as rear for skills. With no opponent there is no basic target.
3. Only on Ra’s deployment, mark his partner if the partner has less than maximum HP now. Spend this arrival opportunity even if there is no eligible partner. For each spear due now, lock the occupant of its marked cell. Empty means a miss.

Show both sides all positions, current and maximum HP, ATK, basic arrows and totals, energy, resting and spent skills, arrival marks and incoming spears. Show which targets a ready skill could affect. The owner alone sees their planned targets and paths.

### 3. Order and reveal

Starting in R1, privately choose zero, one or two paid skills from **different** active friendly fighters. Every caster must be ready, every target legal on the revealed board and the combined cost affordable. A new arrival can act immediately. No lifetime team limit. If a seat has no legal order it passes automatically. If neither can act, skip the window.

- Check wounds, HP thresholds, printed gains, positions and paths now. A wounded fighter has at least 1 HP and less than maximum HP. A missing or ineligible target makes the order illegal. Reject the entire invalid plan privately before lock without charging or revealing anything.
- Zeus may start on a lone enemy. His sweep never turns or skips a cell. Determine Wukong’s columns after the slide. A lone front fighter is the rearmost in that column. If all enemies share Wukong’s column, disable Monkey Army. Clone hits can defeat fighters. Clones occupy no cells and their disappearance never triggers a defeat or return.
- Reveal both locked plans together. Pay in full. Each used skill rests for the next round and returns the round after that. Florence stays spent. A cooldown never stops a basic. Canceled damage, overkill and a later miss give no refund, substitute target or extra action.

## Damage

Use one snapshot of the revealed formations. Resolve each step for both teams before starting the next.

1. **Commit marks and seals.** Place new ravens now, visible through the next placement. Both seals apply even if two Buddhas seal each other. Sealed fighters keep occupying their cells. Healing, shielding, suppression, marks and arrivals still work.
2. **Heal and protect.** Heal up to maximum HP. Healing cannot invalidate a locked shot or execution. Apply the largest shield per fighter. Shields last only this exchange. Suppress the selected basics.
3. **Collect hits.** Count every unsuppressed basic and every committed damaging skill, including hits from fighters about to fall. Cancel basic and skill damage to or from a sealed fighter. Medusa can stop Wukong’s staff or Hercules’s basic while the paid damage still lands. Seals, shields, resistance and deaths leave a locked lightning path intact.
4. **Land old spears.** Count a due spear as skill damage from the marked space. A sealed occupant takes none. Sealing Odin on either turn cannot cancel the delayed strike. A spear ordered by a dying Odin remains if his team survives. Resolve each mark just once.
5. **Total per recipient.** Separate basics, ordinary skill damage and Last Hour. For Tin, subtract 1 from combined skill damage, first from Last Hour if present. Reduce basics plus remaining ordinary skill damage by the largest shield, to a minimum of zero. Add remaining Last Hour damage after shielding. Damage never heals or spills to another fighter.
6. **Apply all totals simultaneously** to the healed HP. Remove every fighter at zero or below together. No attack priority by seat, lock time, row or arrival order.

## Knockouts

1. **Werewolf.** A living Werewolf earns his bonus if his basic connected with an opponent removed in this wave. It can be a shared kill. A shield absorbing damage does not cancel contact. Suppression or a seal preventing the basic does. Increase ATK from 2 to 3 for future rounds only. A fallen Werewolf cannot earn a new bonus by returning.
2. **Sunrise.** A surviving Ra must pay if his marked partner fell and he has at least 4 HP. Deduct 3 directly, ignoring shields. Return the same fighter to the vacated cell at exactly 3 HP regardless of overkill. Preserve earlier bonuses, cooldowns, spent skills and deployment order. No new gain, arrival, attack or chain of returns. The original defeat still counts for Werewolf.
3. Clear shields, seals, suppression and unused suns. If a team has no survivors, erase its pending spear even if it can deploy next round. A defeated target never transfers a hit to its replacement.

## End of round

| After knockouts and returns | Result |
|---|---|
| R1–4 | Continue to the next arrival even after a single or double wipe. |
| R5–9 | One team left wins immediately. No fighters left means a draw. Never wait for a mark. Ended matches discard pending marks. |
| Both teams survive R5 or R6 | Continue. |
| Both teams survive R7 or R8 | All survivors simultaneously lose 1 HP in R7 or 2 in R8. Remove casualties, clear marks belonging to wiped teams and check for a winner or double wipe again. Continue if both still stand. |
| Both teams survive R9 | Draw. No pulse in R9 and no tenth round. |

Closing damage ignores protection, grants no kill bonus and never triggers a return. Offer a same-deck rematch with the same captains, fresh shuffles, full HP, ready abilities, empty pools and no marks.

## Match record

Identify a fighter by seat and roster ID. For a private replay retain the version, seats, captain and shuffled order per side, and both legal plans at each placement and order window. Resolve the same inputs identically. A public record contains only revealed play and its consequences. A player or bot sees only its own current hand, its own choices and the public history. Keep future draws, hands, discarded plans and pending orders out of public replays.

A later change to stats, effects, legality, timing or the deal requires a new Pantheon version. Keep historical logs with their original rules. This version is independent of the daily games, their saves and their calendars.

## Referee checks

These are expected results for hand review and future engine tests. Assume sufficient energy and no other effects unless specified.

| Situation | Expected ruling |
|---|---|
| Start with 2, deploy Florence, heal for 3 energy | Gain 5, lose 1 to the cap, end on 3 energy. Florence cannot heal again. |
| Center attacker, empty opposing center, lone rear left and front right | Left on R3, right on R4 for both seats. Mulan can select only the front right. |
| Robin sees Wukong on 6 of 8 in R5 | The shot is legal. After shooting, Robin rests in R6 and is ready in R7. See [game 6](playtests/presets-v1.md#referee-corrections). |
| Robin and the Reaper both try to hit a fighter on 2 | Each is legal alone. The pair costs 7. Reject the pair without spending energy or starting either cooldown. |
| David and the Reaper target Wukong on 2. Florence heals him and Athena shields him | Each team spends 5. HP rises to 5. Shield absorbs David’s 3. Last Hour deals 3. Wukong survives on 2. |
| Tin on 3 with a 3 shield faces Last Hour, a 2-point clone and a 2-point basic | Last Hour drops to 2. The shield absorbs 3 of the other 4. Tin takes 3 and falls. |
| Wukong faces only his column, then slides to an empty flank next round | No legal cast in the first position. After the slide a clone can hit the rearmost enemy in the original column. |
| Zeus sweeps across three targets, with the middle target sealed | They take 3, 0 and 1. With an empty middle instead, only the first takes damage. |
| Odin marks an empty cell in R8 and falls with a teammate alive through the pulse | A fresh occupant after the R9 slide takes 4 unless protected. No R9 mark. |
| Ra arrives behind a wounded ally who falls. Ra takes 3 or 4 | From 7 HP, taking 3 leaves 4. He pays 3 and ends on 1 with the ally on 3. Taking 4 leaves 3 and no return. |
| Werewolf’s basic hits the fighter Ra revives | If Werewolf survives, he keeps 3 ATK. See [game 2](playtests/presets-v1.md#game-2--hold-the-line-vs-six-mythics). |
| A pair of Buddhas seal each other | Both orders take effect. Neither basic deals damage. Both teams pay 4 and both skills rest next round. |
| An R4 spear is ordered and the caster’s whole side falls | Erase the mark. The R5 arrival cannot restore it. |
| Both last fighters fall to each other’s basics | In R4 both deploy again. In R5 the duel draws. |
| A lone 1 HP winner remains after R7 attacks | Win before the pulse. If each side had one fighter on 1, the pulse would draw the duel. |
| R8 ends with survivors on 3 and 2 before the pulse | The pulse leaves one winner on 1. At 3 each both enter R9 on 1. If both survive that exchange, draw. |
