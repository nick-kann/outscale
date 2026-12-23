# OUTSCALE roster review • Proposal 5

**Historical assessment.** The [proposal 6 decisions](roster-v6.md) supersede the recommendations below. The later pass added a specialist test for $2 cards and replaced generic creature slots with specific characters.

**Keep 40, rework 29, test 3 replacements.** Start with the eight clear keeps in the playable shop and test the other ten before paying for more portraits. These are recommendations for [proposal 5](roster.json). All three Kraken challenges retain their original recruits, prices and ratings.

The best test is whether someone can explain **why they would spend this card now, what they would lose later, and when a rival would be better**. Dracula can fly out to a boat, fight on deck or endure the final hold. The Gingerbread Man has one obvious job, but at $2 he leaves $12 for a $7 and a $5. A shop full of obvious picks loses the first decision. A shop full of all-rounders loses the second.

## What to test first

1. **Holmes versus Tesla.** Both look smart. Show a broken beacon and a decoy signal. Ask who should fix the beacon and who should spot the trick. Then show the weighted stats. If both jobs simply reward Intelligence, knowing the difference buys nothing. Keep Holmes if prediction carries into a trap and Tesla if the coil suggests credible force. If neither distinction transfers, try Van Helsing in one slot before keeping two interchangeable investigators.
2. **Robin Hood versus Mulan.** Ask who should take a precise shot and who should fight through a moving blockade. Then ask who should lay an ambush. If Robin gets only the shot, compare him directly with Billy the Kid before retaining both. Do players see the outlaw’s planning and the gunslinger’s reflexes?
3. **Anubis versus Wukong.** Ask what each could do for a sinking fleet. Check whether players can explain why they would pay $7 for Anubis before mentioning judgment of the dead. If the only answer requires a specially written tomb mission, reopen the slot. With Wukong, check whether players already know about his mobility and resilience.
4. **Houdini versus Alice.** A flooded hold gives both a case. Swap the lock for a collapsed hatch. Does Alice’s size change reverse the pick? If the key portrait hides the clue, test a tiny Alice beside a huge lock. Keep Houdini as a focused bargain if players can explain what the saved dollar buys.

## Evidence and limits

**Player feedback.** One player preferred Team Draft, questioned Holmes and Tesla, and described characters as too easy to reduce to one trait. That raises two separate risks. The obvious trait can give away a pick, while every secondary rating feels like a guess. Mixing eras or fictional worlds is fine. Ask what a character can do against the threat.

**Predictions.** I reviewed the names and the first 18 unframed portraits at 120 × 160, then compared the initial reads with the [mission examples](stats.md#roster-review), [v7 jobs](balance/encounters-v7.json) and [ratings](ratings-v7.json). The remaining 54 are name-only predictions. I had already read the proposal and seen some ratings. This is a design review, not a blind player study. Rival comparisons describe choices to test, including hypothetical missions. The scorer gives no automatic advantage for water, weapons, stealth or story-specific powers.

**Measured Kraken results.** I enumerated the $14 assignments with [harbor-3](harbor.js), keeping the better opening for each assignment, breaking opening ties in favor of evacuation. Among the [82 assignments clearing every phase](balance/combat.md#kraken-results), I counted the first contributor in each phase as its lead. These are counts of possible lineups, not player picks.

| Lead | Opening | Tentacles | Final hold |
| --- | ---: | ---: | ---: |
| Dracula | 4 | 17 | 8 |
| Mulan | 0 | 41 | 10 |
| Houdini | 48 | 0 | 0 |
| Frankenstein’s Monster | 25 | 0 | 0 |
| Santa Claus | 5 | 0 | 0 |
| Headless Horseman | 0 | 21 | 0 |
| Hercules | 0 | 3 | 0 |
| King Arthur | 0 | 0 | 53 |
| Medusa | 0 | 0 | 11 |

Only Dracula and Mulan lead more than one phase across those clears. Holmes and Tesla each appear seven times, always as backups. Both score 10.1 alone on evacuation and 7.0 on tentacles. Holmes leads Tesla 9.0 to 6.0 on the final hold. Their clearest difference comes where neither leads a clear.

No $7 recruit appears in a clear, even though Wukong alone earns 12.0 or more in every job. The budget leaves just $7 for the other two phases. Keep his character concept and revisit shop constraints after selection. Anubis also merits a wider check because he came within a point of best on [zero of 28 validation appearances](balance/combat.md#calendar-benchmarks).

## Recruit decisions

**Keep** means retain the concept, including a few deliberate bargains. **Rework** means test the stated uncertainty in recognition, equipment, mission or perceived abilities before committing the slot. **Replace** means give the [challenger](#replacement-trials) priority in a comparison. No one earns a new strength just to make the numbers work.

### Playable Kraken shop

| Recruit | Likely first impression | Decision | Choice and closest alternative |
| --- | --- | --- | --- |
| Sherlock Holmes $3 | Lens and pipe suggest spotting clues and predicting a trap. | Rework | Let him trace a missing boat or anticipate a decoy. Tesla wins when the beacon needs power. Today the evacuation hides that distinction. |
| Medusa $5 | Snake hair suggests a petrifying stare, possibly venom. | Rework | Freeze a pursuer or guard a retreat. Pick Arthur against blind attackers. Test whether players count stopping a charge as Defense without a hint. |
| Santa Claus $5 | Sack and beard suggest instant deliveries by sleigh. | Rework | Race a warning ahead or navigate a scattered rescue. Pegasus carries a heavier passenger. Can players infer route planning from a delivery run? |
| Dracula $5 | Fangs and bats suggest biting, flight and surviving wounds. | Keep | Fly out to survivors, attack on deck or survive as bait. Horseman wins a straight chase. Dracula buys flexibility. |
| Hercules $6 | Lion skin and broad shoulders suggest lifting and wrestling. | Keep | Brace a hull or tear a monster loose. Achilles wins a precise duel. Raw force has an obvious use outside battle. |
| Sun Wukong $7 | Staff and grin suggest reach and trickery. Cloud travel depends on familiarity. | Keep | Reach boats, fight with the staff or survive the final hold. Zeus offers greater raw force. Check how widely players know the immortality story. |
| Zeus $7 | Lightning in hand suggests ranged strikes and storm control. | Keep | Break a blockade or strike a moving target. Wukong is easier to trust in a prolonged melee. Test whether players distinguish fast lightning from fast travel. |
| Anubis $7 | Jackal and eclipse suggest death magic or guarding tombs. Exact powers unclear. | Rework | Try guarding a tomb versus judging a false spirit. Hades can command a blockade. A jackal face alone gives little reason to pick Anubis for investigation. |
| Harry Houdini $2 | Cuffs in water suggest escape and underwater rescue. | Keep | Cheap specialist. Free a trapped crew quickly. Holmes is better for a slow investigation. Saving $1 can turn Mulan into Arthur for the hold. |
| Puss in Boots $2 | Boots and grin suggest a nimble bluff. Some may expect swordplay. | Rework | Bluff past guards or sneak a message through. Piper diverts a crowd. Check whether players expect a duelist and would feel misled by weak Combat. |
| Alice $2 | Key suggests secret doors. Size changes need story recall. | Rework | Shrink through bars or grow to lift debris. Houdini takes the lock. Test a visible size contrast in the art since the key alone suggests lock picking. |
| Robin Hood $3 | Drawn bow suggests precise shots from cover. | Rework | Shoot a moving target or lay an ambush. Mulan takes a running fight. Keep only if players volunteer the outlaw’s ambush skills beyond archery. |
| Mulan $3 | Plumed armor suggests a mounted fighter or officer. Identity uncertain. | Keep | Fight through a blockade or lead a feint. Robin takes a precision shot. Compare with names visible since the armor could signal many warriors. |
| Blackbeard $3 | Hat and ship suggest piracy, boarding and cannon fire. | Rework | Break a wall with cannon fire or lead a boarding raid. Hook takes a duel. Show the guns so players know what comes with the captain. |
| Nikola Tesla $3 | Coil suggests electricity, repairs and a possible lightning attack. | Rework | Restore a beacon or blast a barrier. Holmes reads a trap. Check whether the coil implies portable force and whether players expect that force to work on a heavy gate. |
| King Arthur $4 | Crown and sword suggest command and dueling. Scabbard protection is obscure. | Keep | Duel a champion or lead a defensive stand. The Monster can lift more. Armor and leadership should explain the hold without scabbard lore. |
| Frankenstein’s Monster $4 | Large, gaunt figure suggests strength and endurance. Could read as a haunted traveler. | Rework | Brace the fleet or wrench a hatch open. Arthur wins a duel. Test a clearer view of the creature’s size and grip before changing the recruit. |
| Headless Horseman $5 | Empty collar and pumpkin suggest supernatural pursuit and terror. | Keep | Intercept a rider or fight through guards. Dracula lasts longer as bait. Make sure the mount is understood when judging travel speed. |

### Recruits 19–27

| Recruit | Likely first impression | Decision | Choice and closest alternative |
| --- | --- | --- | --- |
| Pied Piper $2 | Music lures a crowd or controls rats. | Keep | Cheap specialist. Lead a swarm away while Puss bluffs a single guard. Taking Piper over Odysseus saves $1 for a stronger fighter. |
| The Little Mermaid $2 | Swimming and a singing voice. | Rework | Dive to a wreck or guide boats through reefs. Gingerbread wins a footrace. Check whether players can predict her value on land without assuming a magical voice. |
| Joan of Arc $3 | Armored leader who rallies troops. | Keep | Rally a broken line or fight at its head. Mulan reaches a distant flank faster. The banner and armor should convey both jobs. |
| Leonardo da Vinci $3 | Flying machines, sketches and invention. | Rework | Design a rescue lift or reinforce a wall. Tesla supplies a burst of force. Test whether players expect structural protection from an inventor with flight sketches. |
| Achilles $5 | Elite fighter with one vulnerable spot. | Keep | Fight a champion or absorb repeated blows. Beowulf can shift heavier debris. The vulnerable heel provides a memorable limit. |
| Peter Pan $4 | Flight and mischievous swordplay. | Keep | Fly a warning out or duel on deck. Pegasus can carry more. A light fighter gives players a reason to delay using flight. |
| Invisible Man $4 | Sneaking and surprise attacks. | Rework | Scout a route or spring an ambush. Zorro fights openly. Stealth explains surprise better than it explains scientific genius. Test without the scientist backstory. |
| Poseidon $7 | Waves, trident and control of the sea. | Keep | Turn a wave aside or smash a fleet. Thor takes a close fight. Check what players expect away from water. |
| Merlin $6 | Spells, foresight and counsel. | Keep | Decode an enchantment or anticipate an ambush. Loki takes a fast infiltration. Watch for players expecting unlimited destructive magic. |

### Recruits 28–36

| Recruit | Likely first impression | Decision | Choice and closest alternative |
| --- | --- | --- | --- |
| Rapunzel $2 | Hair as a rope or ladder. | Rework | Her hair can give trapped people a way down a tower. That is one narrow rescue trick. Compare with Houdini on a locked exit. Flag for removal if she needs a tower written into every job. |
| Zorro $3 | Swordsmanship, disguise and acrobatics. | Keep | Race to disarm a sentry or duel on deck. Robin can cover an escape from afar. Check if the mask and blade communicate agility. |
| Odysseus $3 | Trojan horse trickery and seafaring. | Keep | Trick guards or fight through them. Sun Tzu takes a pure battle plan. Test recognition of the Trojan horse connection. |
| Amelia Earhart $3 | Piloting and navigation. | Rework | Search the sea or race a warning across mountains. Tesla handles a repair. Show the plane and test whether navigation is legible alongside speed. |
| Captain Nemo $5 | Submarine captain or, if unfamiliar, a fish. | Rework | Find a missing fleet or intercept an underwater attack. Tesla handles stationary machinery for less. Show the Nautilus and test recognition outside sea missions. |
| King Midas $4 | Touch turns objects to gold. | Rework | Jam gears or harden a barrier. The Wolf breaks through instead. Test whether players expect gold to strengthen a wall or just make it heavier. |
| Big Bad Wolf $4 | Blowing houses down and impersonating a relative. | Keep | Blow a gate down or deceive a sentry. The Monster can withstand retaliation. Two familiar stories give genuinely different options. |
| Thor $7 | Hammer blows, lightning and strength. | Keep | Breach armor or shield a retreat under fire. Zeus offers quicker ranged strikes. The hammer explains both force and practiced fighting. |
| Ra $7 | Sunlight and scorching heat. | Rework | Reveal an ambush or burn through a barrier. Zeus delivers more obvious force. Light revealing something may fail to explain high Intelligence or travel speed. |

### Recruits 37–45

| Recruit | Likely first impression | Decision | Choice and closest alternative |
| --- | --- | --- | --- |
| Gingerbread Man $2 | Running away very fast. | Keep | Cheap specialist. Deliver a warning on foot. Earhart navigates better. The $1 saved buys a $5 fighter alongside a $7 anchor at $14. |
| Three Little Pigs $2 | Building shelters of different strengths. | Keep | Cheap specialist. Shelter civilians from a blast. Joan leads a mobile defense. Saving $1 leaves room for a $7 anchor and $5 attacker. |
| Albert Einstein $3 | Genius and physics. Practical abilities unclear. | Replace | Calculate a trajectory or interpret a signal. Both reward the same obvious trait. Holmes adds a reason to anticipate a decoy. Test Van Helsing. |
| Napoleon Bonaparte $3 | Army command and artillery. | Keep | Position guns to cover a retreat or lure an enemy into a flank attack. Blackbeard brings his own firepower. Give Napoleon credit for directing crews only when the mission supplies them. |
| Werewolf $4 | Speed, claws and transformation. | Keep | Catch a fleeing target or survive a close struggle. Zorro wins on technique. Chase speed and toughness are both easy to picture. |
| Bigfoot $4 | Strength and hiding in the woods. | Rework | Size suggests moving wreckage. Being hard to find gives no reliable basis for stealth missions. Compare with the Monster on bracing a hull. Resolve the identity question below. |
| Cyclops (Polyphemus) $5 | Giant strength, rock throwing and one eye. | Keep | Hurl a rock at a ship or brace a gate. Minotaur reaches the breach faster. Poor depth judgment is a plausible concern for precision shots. |
| Grim Reaper $7 | Scythe and a fatal touch. | Rework | Intercept a fleeing soul or cut through a defender. Michael protects others. Find out whether players can rank the Reaper’s speed or expect instant victory. |
| Archangel Michael $7 | Wings, sword and divine protection. | Keep | Fly a rescue or defend a route with a sword. Reaper pursues a fleeing enemy. Wings, armor and blade can carry the comparison even if the name is unfamiliar. |

### Recruits 46–54

| Recruit | Likely first impression | Decision | Choice and closest alternative |
| --- | --- | --- | --- |
| Florence Nightingale $2 | Nursing and care for the wounded. | Keep | Triage casualties and organize care during an evacuation. Houdini gets trapped sailors out first. A $2 medic leaves $12 for the other jobs. Rotate her out if missions never involve treating people. |
| The Sandman $2 | Putting people to sleep, possibly shaping dreams. | Rework | Put guards to sleep or halt a charge quietly. Piper moves crowds. Both applications depend on sleep, so test whether timing suggests Tactics and how players judge a failed spell. |
| Sun Tzu $3 | Strategy and deception. | Rework | Predict a feint or design a counterattack. Odysseus fights in person. Keep one recognizable planner if players can separate reading an opponent from general cleverness. |
| Genghis Khan $3 | Mounted conquest and massed riders. | Rework | Outflank a convoy or fight from horseback. Mulan holds ground better. Test whether players picture a mounted archer or assume an entire army. |
| The Snow Queen $5 | Freezing water and raising ice walls. | Keep | Freeze a crossing or raise a shield. Midas needs contact. Ice can solve distinct problems without extra rules. |
| Pegasus $4 | Fast flight with a rider. | Keep | Scout ahead or carry a stranded rider out. Peter fights better. The visible difference between messenger and mount helps players compare carrying power. |
| Cerberus $5 | Three heads guarding a gate. | Keep | Guard multiple entrances or chase an intruder. Horseman catches a runner faster. Three heads make divided attention easy to infer. |
| Odin $7 | Wisdom, ravens and a spear. Tactical skill may be less obvious. | Keep | Send ravens to investigate or command a defense. Athena takes a duel. Check recognition of the ravens before relying on scouting. |
| Hades $7 | Underworld ruler commanding the dead. | Rework | Block a breach with the dead or outmaneuver escapees. Odin scouts better. Check whether players actually expect a master tactician from the underworld theme. |

### Recruits 55–63

| Recruit | Likely first impression | Decision | Choice and closest alternative |
| --- | --- | --- | --- |
| Dorothy $2 | Finding a way home, possibly magical shoes. | Replace | Getting home with magical shoes gives little basis for ranking travel speed or transporting others. Gingerbread is a clearer runner. Test Tinker Bell. |
| Miyamoto Musashi $3 | Sword dueling if recognized. Otherwise few clues. | Keep | Win a duel or parry attacks while others escape. Choose Robin for a target across the harbor. Swordsmanship earns a place at $3 without assuming genius or superhuman speed. |
| Billy the Kid $3 | Quick draw and gunfire. | Keep | Intercept an ambush or shoot a moving target. Robin sets the trap instead. Quick reactions and precision overlap, but the cheap price leaves room for a tougher ally. |
| Cleopatra $3 | Royal influence and diplomacy. | Replace | Negotiating passage is valuable against people. Against a sea monster it offers little basis for predicting a second contribution. Odysseus can also fight. Test Leonidas. |
| Cheshire Cat $4 | Disappearing, misdirection and riddles. | Keep | Slip through a checkpoint or distract guards with a false lead. Invisible Man is more credible in a fight. Check whether vanishing implies fast movement. |
| Minotaur $5 | Charging, horns and a maze. | Keep | Break a barricade or take a hit while guarding a passage. Cyclops has a ranged option. A charge suggests power without precise swordsmanship. |
| The Mummy $5 | Curses and an undead body. | Rework | Endure an assault or curse pursuers. Cerberus chases better. Ask what a curse accomplishes before expecting players to infer Intelligence or Tactics. |
| Loki $6 | Disguise, illusions and betrayal. | Keep | Impersonate an officer or anticipate a double cross. Merlin handles a slower puzzle. Compare whether a quick escape justifies spending Loki early. |
| Buddha $7 | Wisdom and calm. Combat abilities unclear. | Keep | Use the Journey to the West portrayal. Test recognizing a deception versus containing a rampaging opponent. Odin can lead a counterattack. Check whether players know the Wukong feat before relying on it to explain a premium defense. |

### Recruits 64–72

| Recruit | Likely first impression | Decision | Choice and closest alternative |
| --- | --- | --- | --- |
| Mowgli $2 | Animal friends and jungle survival. | Rework | Track lost travelers or enlist animals to distract guards. Puss handles a verbal bluff. Check whether players infer useful wilderness skills away from the jungle. |
| Hannibal Barca $3 | Elephants and difficult crossings if recognized. | Rework | Plan a mountain crossing or ambush a column. Genghis fits a fast pursuit. If players need to assume elephants to justify raw force, the card overpromises. |
| Captain Hook $3 | Pirate captain with a hook and a sword. | Keep | Duel on deck or direct a boarding party. Blackbeard supplies heavier fire. Check whether players see enough leadership to consider him for a feint. |
| Arsène Lupin $3 | Disguise and theft if recognized. | Rework | Impersonate a guest to divert guards or steal a key to free captives. Houdini gets out of restraints for less. Check name recognition before investing in the portrait. |
| Tin Woodman $4 | Axe work and a metal body vulnerable to rust. | Keep | Chop through wreckage or absorb blows. The Monster lifts more. Metal armor and an axe suggest distinct contributions without deep lore. |
| Wicked Witch of the West $5 | Broom flight, curses and flying monkeys. | Keep | Fly a warning or send minions into an ambush. Snow Queen protects a position better. Avoid requiring knowledge of the Golden Cap. |
| Beowulf $5 | Monster wrestling and dragon fighting if recognized. | Rework | Grapple a monster or fight a champion. Achilles absorbs more punishment. Test whether the name alone carries the strength feat before committing art. |
| Athena $6 | Battle plans, spear and shield. | Keep | Plan an ambush or hold a line in person. Loki slips past guards faster. Spear and shield distinguish the strategist from a pure planner. |
| Phoenix $6 | Fire, flight and rebirth. | Keep | Fly through a rescue or endure repeated attacks. Pegasus carries more obvious passenger weight. Check whether rebirth suggests resilience or a literal extra turn. |

## Replacement trials

Only three challengers clear the first pass. Each keeps the outgoing price, preserving **32 cheap, 24 mid and 16 premium** recruits and the **8/6/4** shop. Cthulhu remains boss-only. These trials change no challenge data.

| Outgoing | Trial recruit | What the team gains | Limit to test |
| --- | --- | --- | --- |
| Dorothy | Tinker Bell $2 | Fly a warning over a collapsed bridge or slip between bars to reach a latch. | She cannot carry a sailor like Pegasus. If the jobs only measure speed, compare her with Gingerbread before keeping both. |
| Albert Einstein | Van Helsing $3 | Identify the cause of a supernatural attack or confront a vampire with a stake. | Check whether players know the hunter. Expertise against vampires alone tells us little about fighting the Kraken. |
| Cleopatra | Leonidas $3 | Fight a boarding party or organize a shield wall to protect evacuees. | Mulan can cover a moving flank. Compare with Joan of Arc too. Drop the swap if both feel identical. |

**Named characters only.** Use a specific individual or a familiar title tied to a particular story. Polyphemus is a way to draft a Cyclops. A generic class of creature leaves players guessing which version they bought. Revisit Bigfoot, Werewolf, The Mummy and Phoenix before locking the cast. Identify a recognizable individual with the relevant abilities or reopen the slot. Keep proposal 5 intact while testing.

**Why stop at three?** Nightingale brings a concrete service even if it is narrow. Rapunzel remains a weak fit, but exchanging a rope trick for a climb solves little. Keep Musashi, Napoleon and Buddha in the proposal. Test whether players can describe their limits and compare them with rivals without being coached.

## Playtest and decision

Use the [phone playtest](README.md#next-playtest) for the playable shop. For proposed swaps, alternate which candidate appears first and give both the same teammates, rival, two jobs and budget. Record the first ability volunteered, any second use offered without coaching, which rival wins each job, and what the player expects to sacrifice. Ask what they think the recruit is bad at before revealing stats.

If the name works but the picture fails, change the portrait. If players agree on the ability but the weights erase it, revisit the mission. If players can only guess at a second use, keep the card only when its price creates a concrete tradeoff. Check the final set for repeated roles, then settle the roster before assigning new ratings or making the remaining art.
