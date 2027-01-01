// A rules choice lasts for this visit. Each format keeps its own saved ten.
const ascensionDeckKey='outscale.board-duel.deck.ascension.v1'
const menuDecks=[savedDeck,readSavedDeck(ascensionDeckKey)]
let selectedAscension=false
const ascensionSelected=()=>selectedAscension
function setAscensionSelected(enabled){
 if(selectedAscension===enabled)return
 selectedAscension=enabled
 document.title=(enabled?'Pantheon Ascension':'Pantheon Beta')+' · OUTSCALE'
 savedDeck=menuDecks[+enabled]
 personal=savedDeck?.slice()||null
 deck=(savedDeck||starter).slice()
 deckPick=0
}
function savePersonalDeck(){
 savedDeck=menuDecks[+selectedAscension]=personal.slice()
 try{localStorage.setItem(selectedAscension?ascensionDeckKey:storeKey,JSON.stringify(personal))}catch{}
}

let crownURL
function captainCrown(){
 if(!crownURL){
  const icon=document.createElement('canvas')
  elementGlyph(icon,[
   '......###......',
   '.##..#gwg#..##.',
   '#wg#..#y#..#gw#',
   '#gy#.#gyc#.#yc#',
   '.#gy#gwwyg#yc#.',
   '.#gyyyyyyygyc#.',
   '.#ycgc#s#cgyc#.',
   '..#ccc#t#ccc#..',
   '..#gwwwgggyy#..',
   '..#yyccccccb#..',
   '...#########...'
  ])
  crownURL=icon.toDataURL()
 }
 return crownURL
}
const crownIcon=()=>'<img class="menuCrown" src="'+captainCrown()+'" alt="">'
function showRuleChoices(){
 $('rulesChoice')?.remove()
 $('lobbyTitle').hidden=menuStep==='home'
 if(menuStep!=='home')return
 $('lobbyTitle').insertAdjacentHTML('afterend','<div id="rulesChoice" role="group" aria-label="Game rules">'+
  '<button data-rules="beta" aria-pressed="'+!ascensionSelected()+'">Beta</button>'+
  '<button data-rules="ascension" aria-pressed="'+ascensionSelected()+'">'+crownIcon()+'Ascension</button></div>')
 for(const b of $('rulesChoice').children)b.onclick=()=>{
  const enabled=b.dataset.rules==='ascension'
  if(enabled===ascensionSelected())return
  setAscensionSelected(enabled)
  frontDoor()
  $('rulesChoice').children[+enabled].focus({preventScroll:true})
 }
}

const ascensionSkill=id=>fighterKits[baseId(id)].title||cards[id][5]
const ascensionText=id=>fighterKits[baseId(id)].base||cards[id][6]
const captainEarn=id=>({
 Warrior:'Gain 1 XP each round your team damages enemy HP.',
 Commander:'Gain 1 XP per charge your team spends.',
 Conqueror:'Gain 1 XP per round when your team moves a fighter to midfield or beyond for the first time.'
})[fighterKits[baseId(id)].class]
function captainRankText(id,rank){
 const kit=fighterKits[baseId(id)]
 if(rank===4)return '+2 current and maximum HP. '+kit.ascend
 if(rank===3)return '+1 basic damage. '+kit.awaken
 if(rank===2)return '+2 current and maximum HP.'
 return ascensionText(id)
}
function showCaptainCard(id,rank=0,appoint){
 id=baseId(id)
 const previous=$('captainCard')
 if(previous){previous.close();previous.remove()}
 const [name,cost,hp,atk,rng]=cards[id],kit=fighterKits[id]
 const dialog=document.createElement('dialog')
 dialog.id='captainCard'
 dialog.setAttribute('aria-labelledby','captainName')
 const forms=[ascensionSkill(id),'Veteran','Awakening','Ascension']
 dialog.innerHTML='<div class="captainBio"><img src="'+assets[id]+'" alt=""><div>'+
  '<small data-rarity="'+rarity[id]+'">'+rarity[id]+' · '+kit.class+'</small>'+
  '<h2 id="captainName">'+name+'</h2><span>'+cost+' energy · '+hp+' HP · '+atk+' ATK · Range '+rng+'</span></div></div>'+
  '<div class="rankList" tabindex="0">'+
  '<p class="earn">'+crownIcon()+'<b>As captain</b> · '+captainEarn(id)+' Only the first XP can be earned in hand.</p>'+
  forms.map((title,i)=>'<section data-rank="'+(i+1)+'"'+(rank===i+1?' aria-current="true"':'')+'>'+
    '<strong>'+['I','II','III','IV'][i]+'</strong><div><h3>'+title+
    (i?'<small>'+i+' XP · '+(i===3?3:2)+' energy</small>':'')+'</h3>'+
    '<p>'+captainRankText(id,i+1)+'</p>'+
    (i===0?'<canvas width="288" height="164" class="rankExample" aria-hidden="true"></canvas>':'')+
    '</div></section>').join('')+
  '<p><b>Strategy</b> · '+kit.plan+'</p><p><b>Counter</b> · '+kit.counter+'</p></div>'+
  '<div class="rankActions"><button autofocus>Close</button>'+(appoint?'<button>'+crownIcon()+'Make captain</button>':'')+'</div>'
 document.body.append(dialog)
 dialog.onkeydown=e=>e.stopPropagation()
 const stop=abilityDemo.preview(dialog.querySelector('.rankExample'),id)
 dialog.onclose=()=>{stop();dialog.remove()}
 dialog.querySelector('[autofocus]').onclick=()=>dialog.close()
 if(appoint)dialog.querySelector('.rankActions button:last-child').onclick=()=>{dialog.close();appoint(id)}
 dialog.showModal()
 return dialog
}

function bindCaptainCards(list,buttons,appoint){
 buttons.forEach((b,i)=>{
  const id=list[i]
  b.removeAttribute('aria-controls')
  b.removeAttribute('aria-expanded')
  b.setAttribute('aria-haspopup','dialog')
  b.setAttribute('aria-label',heroName(id)+(i?'':', captain')+' · View ranks')
  if(!i){
   b.classList.add('captainSlot')
   b.insertAdjacentHTML('beforeend',crownIcon())
  }
  b.onclick=()=>showCaptainCard(id,i?0:1,i?appoint:null)
 })
}
function captainLineup(appoint){
 const row=document.createElement('div')
 row.id='draftLineup'
 row.setAttribute('role','group')
 row.setAttribute('aria-label','Your deck. First fighter is the captain.')
 row.innerHTML=draft.map(id=>'<button><img src="'+assets[id]+'" alt=""></button>').join('')+
  Array.from({length:10-draft.length},(_,i)=>'<span>'+(!draft.length&&!i?crownIcon():'')+'</span>').join('')
 $('grid').before(row)
 bindCaptainCards(draft,row.querySelectorAll('button'),appoint)
}
