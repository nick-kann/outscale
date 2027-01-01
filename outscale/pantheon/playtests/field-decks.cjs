// Each captain has a preset shell and one or more signature partners.
// The second copy keeps that core and fills four gaps with similar-cost Commons.
const assert=require('node:assert/strict')
const c=require('../board/core.cjs')
const fill=require('./collection-fill.cjs')
const sets=Object.assign({},...['captain','mixed','collection','trick','formation','focus'].map(k=>require('../board/'+k+'-decks.json')))
// Mermaid's frontline list from the focused study makes an even field.
sets.Chorus='mermaid leonidas tin athena werewolf robin beowulf billy medusa david'.split(' ')
const builds={
 ahab:'Fishhook hook piper',aladdin:'Flankers mulan peter',alexander:'March mowgli robin',
 alice:'Trojan david mulan',beowulf:'Hunters hook robin',bigfoot:'Infirmary nightingale tin',
 billy:'Raiders blackbeard robin',blackbeard:'Broadside hook piper',bunyan:'Broadside ahab hook',
 david:'Archers billy robin',earhart:'Archers robin apollo',einstein:'Archers robin tin',
 frost:'Highway peter aladdin',gingerbread:'Flankers aladdin mulan',hannibal:'Breakaway gingerbread aladdin',
 helsing:'Hunters david robin',hook:'Keelhaul ahab piper',horseman:'Manhunt robin billy',
 houdini:'Flankers gingerbread mulan',invisible:'Vanish cheshire aladdin',leonardo:'Workshop robin tin',
 leonidas:'Commons mulan robin',lupin:'Mirrors aladdin david',mermaid:'Crossfire robin earhart',
 monster:'Parts thor robin',mowgli:'March alexander mulan',mulan:'Stack robin leonidas',
 mummy:'Keelhaul hook piper',musashi:'Mirrors piper billy',napoleon:'Undercurrent cheshire hermes',
 nemo:'Periscope athena napoleon',nightingale:'Infirmary tin leonidas',pigs:'Commons mulan tinker',
 piper:'Tripwire tesla frost',puss:'Hunters david robin',robin:'Archers david earhart',
 sandman:'Raiders mulan billy',shere:'Broadside hook piper',spartacus:'March bigfoot robin',
 tin:'Phalanx leonidas nightingale',tinker:'Breakaway aladdin peter',toothfairy:'Infirmary tin robin',
 tortoise:'Commons tin leonidas',wolf:'Broadside hook ahab',zorro:'Raiders mulan billy',
 achilles:'Duel hook piper',arthur:'Roundtable mulan robin',baba:'Shellgame mulan tin',
 cerberus:'Broadside piper hook',cheshire:'Vanish invisible aladdin',cyclops:'Archers tin tinker',
 dracula:'Coffin leonidas nightingale',genghis:'Roundtable mulan aladdin',gilgamesh:'Raiders aladdin mulan',
 holmes:'Manhunt odin billy',jekyll:'Workshop nightingale robin',joan:'Roundtable mulan aladdin',
 medusa:'Pins robin hook',midas:'Mirrors leonidas billy',minotaur:'Broadside piper hook',
 odysseus:'Trojan mulan peter',pegasus:'Phalanx tin hermes',perseus:'Mirrors aladdin nightingale',
 peter:'Highway frost aladdin',snowqueen:'Icebox frost tesla',suntzu:'Fishhook hook piper',
 tesla:'Tripwire piper frost',werewolf:'Guard david mulan',witch:'Broadside piper hook',
 anubis:'Harvest david werewolf',apollo:'Archers mulan tin',ares:'Warband werewolf mulan',
 athena:'Roundtable robin tin',genie:'Guard mulan werewolf',hades:'Harvest cheshire david',
 heimdall:'Breakaway gingerbread aladdin',hercules:'Broadside hook piper',hermes:'Flankers aladdin mulan',
 loki:'Fishhook hook piper',merlin:'Periscope mulan robin',michael:'Guard jekyll mulan',
 poseidon:'Fishhook hook piper',santa:'Infirmary tin leonidas',thor:'Broadside hook piper',
 buddha:'Roundtable arthur leonidas',odin:'Manhunt hook holmes',ra:'Workshop aladdin robin',
 reaper:'Harvest david werewolf',wukong:'Monte athena tinker',zeus:'Vanguard mulan robin'
}
assert.deepEqual(Object.keys(builds).sort(),Object.keys(c.fighterKits).sort())
const decks={}
for(const [n,[id,spec]] of Object.entries(builds).entries()){
 const [preset,...core]=spec.split(' ')
 const full=[...new Set([id,...core,...sets[preset]])].slice(0,10)
 // Vary the gaps per list. Keep the first two partners in both draws.
 const gaps=[0,1,2,3].map(i=>3+(n+2*i)%7)
 const sub=fill(full,gaps,631119+419*n)
 c.createMatch([full,sub],1,'valley',c.captainRulesVersion)
 decks[id]=[full,sub]
}
module.exports={decks,sets}
