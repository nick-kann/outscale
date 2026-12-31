// A short, non-interactive example on the same stage as fighter signatures.
// No orders, live fighter state or playback clocks are touched by the reader.
const eventDemo=(()=>{
 const c=$('eventDemo').getContext('2d'),caption=$('eventCaption')
 const {tile,bitmap,health}=exampleStage(c)
 const blue='#83eaff',red='#ff996e',gold='#ffdf89'
 c.setTransform(2,0,0,2,0,0)
 c.imageSmoothingEnabled=false
 function actor(id,x,foe,walkTime){
  const y=59,hp=fighters[id][2]
  pix(c,x-12,y-1,'#160f1fc9',24,3)
  const step=walkTime!=null&&playEdition&&fighterMotion.cel(id,'walk',walkTime)
  if(step&&step.image.naturalWidth){
   c.save()
   c.translate(x,y);c.scale(36/64,36/64);c.translate(-56,-96)
   step.paint(c)
   c.restore()
  }else bitmap(battleArt.still(id),x,y,foe,36)
  health(x,y,hp,hp,foe)
 }
 function blocked(t){
  const x=round(41+16*sat(t*2.6)),y=39
  line(c,x-14,y,x,y,gold,2)
  for(const d of [-1,1]){
   line(c,x-4,y+d*3,x,y,'#fff4cf',2)
   line(c,x-15,y+d*2,x-12,y,red,2)
  }
  if(t>=.38)cross(64,y+1)
 }
 function cross(x,y){
  for(const d of [-1,1])line(c,x-8,y-6*d-2,x+4,y+6*d-2,'#321721',5)
  for(const d of [-1,1])line(c,x-7,y-6*d-1,x+5,y+6*d-1,'#ff7061',3)
 }
 function storm(t,still){
  // A blocked shot, a legal step, then the same denial at point-blank range.
  const p=sat((t-1.42)/.87),x=round(24+48*p)
  tile(24,59,22,p===0?blue:null)
  tile(72,59,22,p===1?blue:t>1.22?'#86ffbf':null)
  tile(120,59,22,red)
  arenaArt.ash(c,t+1,144,72)
  actor('robin',x,false,p>0&&p<1?p*870:null)
  actor('tin',120,true)
  if(t<1.22){
   blocked(t)
   return 'Basic shots are blocked'
  }
  if(t<2.65||still){
   const tip=still?65:round(39+26*sat((t-1.22)/.65))
   line(c,30,9,tip,9,'#86ffbf',2)
   for(const d of [-1,1])line(c,tip,9,tip-5,9+d*4,'#86ffbf',2)
   if(!still)return 'You can still move'
  }
  cross(96,40)
  return 'No basic attacks, even up close'
 }
 function example(t,still){
  if(map==='strand')return storm(t,still)
  const age=t-.45
  const p=sat((age-.14)/.48)
  const x=round(72-48*(1-(1-p)**3))
  tile(24,59,22,x===24?blue:null)
  tile(72,59,22,x===72?blue:gold)
  tile(120,59,22,red)
  arenaArt.mountain(c,72,58,45,2,age)
  actor('robin',x,false)
  actor('tin',120,true)
  if(age<1.45){
   if(age>0){
    const tip=round(61-18*sat(age*2))
    line(c,tip,9,68,9,gold,2)
    for(const d of [-1,1])line(c,tip,9,tip+5,9+d*4,gold,2)
   }
   return 'Robin is pushed toward home'
  }
  blocked(age-1.45)
  return 'The shot can’t cross the ridge'
 }
 let map,start,timer
 function refresh(){
  clearTimeout(timer)
  if(!map||document.hidden||!$('eventCard').open)return
  const still=abridge.matches
  const t=still?3.5:((performance.now()-start)/1000)%4.4
  c.clearRect(0,0,144,72)
  const text=example(t,still)
  if(caption.textContent!==text)caption.textContent=text
  if(!still)timer=setTimeout(refresh,1000/16)
 }
 function show(arena){
  map=arena;start=performance.now()
  for(const id of ['robin','tin']){
   const image=battleArt.still(id)
   if(!image.complete)image.addEventListener('load',refresh,{once:true})
  }
  refresh()
 }
 function hide(){clearTimeout(timer);map=null}
 document.addEventListener('visibilitychange',refresh)
 abridge.addEventListener('change',refresh)
 return {show,hide}
})()
