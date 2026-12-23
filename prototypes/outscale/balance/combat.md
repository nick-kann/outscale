# OUTSCALE · Combat balance history

**Harbor-3** pairs [ratings v7](../ratings-v7.json) with [v7 encounters](encounters-v7.json). The $14 Kraken draft keeps the roster, prices, scoring curve, backups and phase caps. The version of a saved challenge determines its rules. [Harbor-2](../shop.html?v=harbor-2) retains Skill. [Harbor-1](../shop.html?v=harbor-1) also retains Support.

## Design decision

An expert lock picker and a swordsman could both score highly in Skill. The old label gave players little guidance when choosing between them. Combat asks how well a recruit can fight with a weapon or bare hands. Power measures force and Tactics measures how well someone outmaneuvers an opponent. Musashi has Combat 7 and Power 2. Cyclops has Combat 4 and Power 6.

I reviewed all 72 recruits. For 57, Combat differs numerically from the previous Skill rating. Thirteen cards also have adjustments outside Combat. No card has an equal or cheaper alternative that matches or beats all six ratings.

- Houdini solves restraints under time pressure. His escape expertise counts toward Intelligence and Speed. Tesla’s electrical equipment supplies Power, and da Vinci’s structures contribute Defense.
- The Piper leads pursuers away, the Sandman chooses when to put a watch to sleep, and Cleopatra times her negotiations. Einstein has some foresight but remains strongest in Intelligence.
- The Little Mermaid and Pegasus carry people to safety. Rapunzel secures a rescue line and coordinates the climb. Billy the Kid draws quickly. Both Michael and the Reaper can reach distant threats quickly.
- Fortifying the fleet requires Defense, Power and Intelligence. Severing the tentacles needs equal parts Power, Speed and Combat. Among the other benchmarks, restoring a beacon and making a remedy no longer use the fighting stat. Skirmishes and encounters with guards give trained fighters a role.

## Kraken results

The exhaustive comparison checks 109,620 legal assignments at both openings. There are 50,586 assignments covering all three phases. Each assignment counts once even when both openings clear. A clear requires at least 12/15 in all three phases.

| Measure | Skill v6 | Combat v7 |
| --- | ---: | ---: |
| Best evacuation / fortification | 38.6 / 37.5 | 39.6 / 38.6 |
| Assignments clearing all phases | 2 | 82 |
| Distinct recruits in those assignments | 4 | 15 |
| Highest scoring assignments | 1 | 1 |
| Assignments within one point | 10 | 10 |
| Recruits required within one point | 1 | 0 |

The new draft gives players more ways to clear while keeping a unique best score. Check whether players find a clear too easy. The simulation cannot answer that question.

## Calendar benchmarks

The [screened audit](six_screen.py) uses the [existing gates](README.md#what-we-tested), including both routes, the 8/6/4 mix and up to 576 attempts per date. I tuned on 2027 and reserved January 1 through April 30, 2034 for validation. The matched rows keep v6 shops, encounters and budgets fixed while applying Combat ratings and jobs. The regenerated versions select shops independently from the same date streams. These are offline simulations of 12 encounters. Only the fixed Kraken shop is playable.

| Dates | Rules | Green optima | All checks | Best / close recruits | Forced picks | Premium days |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| 2027 | Skill | 365 | 365 | 72 / 72 | 186 | 251 |
| 2027 | Combat on Skill shops | 280 | 79 | 72 / 72 | 143 | 289 |
| 2027 | Combat regenerated | 365 | 365 | 72 / 72 | 198 | 243 |
| 2034 | Skill | 120 | 119 | 66 / 72 | 67 | 87 |
| 2034 | Combat on Skill shops | 97 | 28 | 68 / 72 | 43 | 96 |
| 2034 | Combat regenerated | 120 | 120 | 60 / 71 | 71 | 77 |

Close means within one point of best. A forced pick occurs in every close assignment on a date. Premium days allow at least one close assignment using a $6–$7 card. Combat increased forced picks and reduced premium opportunities across regenerated dates. Anubis came close on 6/84 appearances in training and 0/28 in validation. Revisit his mission opportunities before expanding the shop.

Run from the repository root. The original scorer check compares 725,760 exhaustive calls with the Python solver over five fixtures. The prototype tests independently verify the playable solver on all three versions.

```sh
node --test prototypes/outscale/harbor.test.mjs
cd prototypes/outscale/balance
node verify-original.mjs v7
python3 -B six_screen.py --combat --output /tmp/combat-training.json
python3 -B six_screen.py --combat --suite combat-holdout --output /tmp/combat-holdout.json
```

## Ratings

The last two columns show best and close lineups as a count of days out of each recruit’s appearances in the 2027 regenerated Combat sample.

| Recruit | Cost | Power | Speed | Defense | Combat | Intelligence | Tactics | Best | Close |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Alice | $2 | 4 | 4 | 3 | 1 | 2 | 2 | 2/69 | 37/69 |
| Dorothy | $2 | 1 | 5 | 1 | 1 | 3 | 2 | 1/96 | 33/96 |
| Florence Nightingale | $2 | 1 | 1 | 1 | 1 | 5 | 3 | 1/84 | 25/84 |
| Gingerbread Man | $2 | 1 | 6 | 1 | 1 | 2 | 2 | 2/94 | 25/94 |
| Harry Houdini | $2 | 1 | 3 | 2 | 1 | 5 | 2 | 1/81 | 35/81 |
| Mowgli | $2 | 1 | 3 | 2 | 3 | 2 | 4 | 3/83 | 31/83 |
| Pied Piper | $2 | 1 | 3 | 1 | 1 | 3 | 6 | 3/80 | 32/80 |
| Puss in Boots | $2 | 1 | 3 | 1 | 2 | 2 | 5 | 2/78 | 39/78 |
| Rapunzel | $2 | 1 | 2 | 3 | 1 | 3 | 3 | 1/96 | 26/96 |
| The Little Mermaid | $2 | 2 | 5 | 2 | 1 | 2 | 2 | 1/81 | 32/81 |
| The Sandman | $2 | 1 | 2 | 1 | 1 | 4 | 4 | 2/72 | 26/72 |
| Three Little Pigs | $2 | 1 | 1 | 6 | 1 | 3 | 2 | 1/70 | 23/70 |
| Albert Einstein | $3 | 1 | 1 | 1 | 1 | 7 | 4 | 6/110 | 24/110 |
| Amelia Earhart | $3 | 1 | 5 | 2 | 1 | 4 | 2 | 31/105 | 41/105 |
| Arsène Lupin | $3 | 1 | 3 | 2 | 3 | 5 | 4 | 19/91 | 52/91 |
| Billy the Kid | $3 | 2 | 5 | 1 | 6 | 2 | 3 | 21/93 | 43/93 |
| Blackbeard | $3 | 5 | 2 | 2 | 4 | 2 | 4 | 28/107 | 45/107 |
| Captain Hook | $3 | 3 | 2 | 2 | 6 | 3 | 4 | 3/89 | 20/89 |
| Cleopatra | $3 | 1 | 2 | 1 | 1 | 5 | 5 | 20/112 | 46/112 |
| Genghis Khan | $3 | 3 | 4 | 2 | 5 | 2 | 6 | 39/82 | 64/82 |
| Hannibal Barca | $3 | 4 | 2 | 3 | 4 | 4 | 6 | 52/91 | 86/91 |
| Joan of Arc | $3 | 2 | 2 | 5 | 5 | 2 | 5 | 26/91 | 42/91 |
| Leonardo da Vinci | $3 | 2 | 1 | 4 | 1 | 6 | 2 | 1/96 | 16/96 |
| Miyamoto Musashi | $3 | 2 | 3 | 2 | 7 | 3 | 4 | 3/100 | 42/100 |
| Mulan | $3 | 3 | 4 | 3 | 5 | 3 | 5 | 35/76 | 70/76 |
| Napoleon Bonaparte | $3 | 3 | 2 | 2 | 4 | 4 | 7 | 25/73 | 58/73 |
| Nikola Tesla | $3 | 4 | 2 | 1 | 1 | 6 | 2 | 13/123 | 24/123 |
| Odysseus | $3 | 2 | 2 | 2 | 5 | 4 | 6 | 18/85 | 49/85 |
| Robin Hood | $3 | 2 | 3 | 2 | 6 | 3 | 5 | 14/105 | 49/105 |
| Sherlock Holmes | $3 | 2 | 2 | 2 | 3 | 6 | 4 | 8/103 | 50/103 |
| Sun Tzu | $3 | 1 | 1 | 2 | 3 | 5 | 7 | 35/101 | 53/101 |
| Zorro | $3 | 2 | 4 | 2 | 6 | 3 | 4 | 32/103 | 56/103 |
| Big Bad Wolf | $4 | 6 | 3 | 2 | 3 | 2 | 4 | 7/93 | 29/93 |
| Bigfoot | $4 | 5 | 3 | 4 | 3 | 2 | 3 | 11/77 | 41/77 |
| Cheshire Cat | $4 | 1 | 5 | 2 | 1 | 4 | 5 | 29/99 | 62/99 |
| Frankenstein’s Monster | $4 | 5 | 3 | 5 | 3 | 3 | 2 | 51/103 | 68/103 |
| Invisible Man | $4 | 2 | 3 | 2 | 3 | 5 | 5 | 12/84 | 33/84 |
| King Arthur | $4 | 3 | 2 | 5 | 6 | 3 | 4 | 11/88 | 36/88 |
| King Midas | $4 | 4 | 1 | 5 | 1 | 3 | 3 | 5/74 | 26/74 |
| Pegasus | $4 | 4 | 6 | 3 | 2 | 2 | 2 | 6/96 | 22/96 |
| Peter Pan | $4 | 3 | 5 | 2 | 5 | 3 | 4 | 18/93 | 44/93 |
| Tin Woodman | $4 | 4 | 2 | 5 | 5 | 2 | 2 | 3/78 | 22/78 |
| Werewolf | $4 | 4 | 5 | 5 | 4 | 2 | 3 | 58/78 | 73/78 |
| Achilles | $5 | 4 | 4 | 7 | 7 | 2 | 4 | 35/96 | 79/96 |
| Beowulf | $5 | 5 | 4 | 4 | 6 | 2 | 4 | 35/93 | 69/93 |
| Captain Nemo | $5 | 4 | 4 | 4 | 4 | 6 | 3 | 32/100 | 50/100 |
| Cerberus | $5 | 4 | 4 | 6 | 4 | 2 | 5 | 36/93 | 74/93 |
| Cyclops (Polyphemus) | $5 | 6 | 2 | 4 | 4 | 2 | 2 | 3/91 | 23/91 |
| Dracula | $5 | 4 | 5 | 4 | 4 | 4 | 4 | 19/84 | 56/84 |
| Headless Horseman | $5 | 4 | 6 | 4 | 5 | 2 | 3 | 36/95 | 72/95 |
| Medusa | $5 | 3 | 3 | 6 | 3 | 3 | 4 | 2/77 | 15/77 |
| Minotaur | $5 | 6 | 4 | 5 | 3 | 2 | 2 | 29/89 | 48/89 |
| Santa Claus | $5 | 3 | 7 | 2 | 1 | 5 | 3 | 19/104 | 36/104 |
| The Mummy | $5 | 3 | 2 | 6 | 4 | 4 | 4 | 37/115 | 60/115 |
| The Snow Queen | $5 | 4 | 3 | 5 | 4 | 4 | 3 | 4/92 | 38/92 |
| Wicked Witch of the West | $5 | 5 | 4 | 3 | 4 | 4 | 5 | 29/98 | 56/98 |
| Athena | $6 | 4 | 3 | 5 | 6 | 4 | 7 | 26/96 | 36/96 |
| Hercules | $6 | 7 | 4 | 6 | 5 | 2 | 3 | 49/112 | 73/112 |
| Loki | $6 | 3 | 5 | 3 | 5 | 5 | 7 | 16/108 | 33/108 |
| Merlin | $6 | 3 | 3 | 4 | 4 | 6 | 6 | 9/83 | 23/83 |
| Phoenix | $6 | 5 | 6 | 7 | 3 | 2 | 2 | 21/90 | 38/90 |
| Anubis | $7 | 5 | 3 | 6 | 4 | 6 | 3 | 2/84 | 6/84 |
| Archangel Michael | $7 | 6 | 6 | 7 | 6 | 3 | 5 | 1/91 | 20/91 |
| Buddha | $7 | 4 | 3 | 7 | 2 | 6 | 4 | 6/84 | 10/84 |
| Grim Reaper | $7 | 6 | 7 | 5 | 6 | 3 | 5 | 2/84 | 18/84 |
| Hades | $7 | 5 | 3 | 6 | 4 | 5 | 7 | 10/96 | 23/96 |
| Odin | $7 | 5 | 4 | 5 | 5 | 6 | 7 | 3/87 | 19/87 |
| Poseidon | $7 | 7 | 5 | 6 | 5 | 3 | 5 | 4/89 | 25/89 |
| Ra | $7 | 6 | 6 | 5 | 4 | 5 | 4 | 2/90 | 9/90 |
| Sun Wukong | $7 | 6 | 7 | 7 | 6 | 3 | 4 | 11/97 | 31/97 |
| Thor | $7 | 7 | 5 | 7 | 6 | 3 | 3 | 7/83 | 18/83 |
| Zeus | $7 | 7 | 6 | 5 | 4 | 3 | 4 | 2/86 | 13/86 |
