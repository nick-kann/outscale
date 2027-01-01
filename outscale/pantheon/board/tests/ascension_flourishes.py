"""Isolate the promotion layer from the sprites and check both captains on a phone."""
from playwright.sync_api import sync_playwright
from preview import base, launch

review = """day=>{
 clearMenu()
 arena(day)
 const ids=Object.keys(fighters), seen=new Map()
 const deck=id=>[id,...ids.filter(key=>key!==id).slice(0,9)]
 // The weather layer contains the hand-painted flourishes behind the
 // fighters. Comparing that layer avoids counting different pose sheets
 // or nameplates as different promotions.
 const plate=makeCanvas(152,124), brush=plate.getContext('2d')
 for(let i=0;i<ids.length;i+=2){
  const pair=ids.slice(i,i+2)
  const s=createMatch(pair.map(deck),21,day?'valley':'strand',captainRulesVersion)
  s.round=5
  for(const [seat,type] of pair.entries()){
   const id=uid(type,seat),u=s.board[id]=spawn(id,seat?26:22,!!seat)
   u.rank=3
   u.hp=maxHearts(u)
   Object.assign(s.teams[seat],{rank:3,xp:3,played:[type],energy:9})
  }
  const result=resolveRound(s,pair.map(()=>({orders:{},promote:true})))
  state=s;start=s.board;mode='film';paused=true
  scene=seats.playback(result.scene,0);nextState=result.next
  film=buildFilm(scene)
  beat=film.findIndex(b=>b.type==='promotion')
  elapsed=0;sections();paintBeat()
  if(!$('weather').offsetWidth)throw Error('Hidden promotion layer')
  function sample(t){
   elapsed=t*film[beat].duration
   animateBeat(stamp)
   return pair.map((type,seat)=>{
    const hero=$('u-'+uid(type,seat))
    const x=round(parseFloat(hero.style.left)),y=round(parseFloat(hero.style.top))
    brush.clearRect(0,0,152,124)
    brush.drawImage(weather.canvas,76-x,106-y)
    return plate.toDataURL()
   })
  }
  const peak=sample(.62), late=sample(.79), again=sample(.62)
  for(const [seat,id] of pair.entries()){
   if(peak[seat]!==again[seat])throw Error('Unstable replay for '+id)
   if(peak[seat]===late[seat])throw Error('Static promotion for '+id)
   if(seen.has(peak[seat]))throw Error('Identical promotions for '+id+' and '+seen.get(peak[seat]))
   seen.set(peak[seat],id)
  }
 }
 return seen.size
}"""

with sync_playwright() as pw:
    browser = launch(pw)
    for day in [False, True]:
        page = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True)
        page.goto(base + 'play/')
        page.wait_for_function("document.querySelectorAll('#hit button').length===49")
        total = page.evaluate(review, day)
        print('Distinct, repeatable promotions on', 'Laurel Falls' if day else 'Ashen Strand', total)
        page.close()
    browser.close()
