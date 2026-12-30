// Opponents use ordinary draws. Put the nominated duo in hand and alternate
// captain, then shuffle the remaining eight. These decks test answers,
// not the incremental effect of either hero.
const candidates={
 wing:['rush','hermes hercules tin werewolf mulan invisible hannibal aladdin robin leonidas'],
 soul:['build','hades zeus david nightingale robin werewolf mulan blackbeard ra tin'],
 grave:['build','hades buddha david nightingale robin werewolf mulan blackbeard ra tin'],
 expendable:['build','hades david nightingale tortoise robin aladdin cheshire mulan werewolf blackbeard'],
 guardgate:['rush','heimdall ra mulan robin tin werewolf invisible aladdin leonidas david'],
 newSix:['build','hercules hades athena heimdall ares hermes david mulan robin nightingale'],
 highSix:['build','zeus buddha wukong odin reaper ra david mulan robin nightingale'],
 onslaught:['rush','ares zeus blackbeard tin mulan david robin werewolf suntzu aladdin']
}
const answers={rush:'rush',melee:'stage',guard:'defense',range:'defense',battery:'fire',myth:'build',cheap:'build',counter:'rush'}
function lineup(N,shard,count,c,seed,play,decks,add){
 for(const [team,[style,deck]] of Object.entries(candidates))for(const [enemy,op] of Object.entries(answers)){
  for(let r=+shard;r<N;r+=+count){
   const d=seed(80000000+r),own=deck.split(' '),pair=own.slice(0,2)
   if(r%2)[own[1],own[0]]=[own[0],own[1]]
   for(const s of [0,1]){
    const g=play(c,d,[own,decks[enemy]],[style,op],s,'fast',[],pair)
    add(team+'/'+enemy,g,0,pair)
   }
  }
 }
}
module.exports=lineup
