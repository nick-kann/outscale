// Cosmetic clocks only. Every ability result comes from the supplied viewer record.
import {records} from './records.js'
export const descriptions={
  loki:'Two false kings leave their shadows. Only one steps out of the shattered glass.',
  ares:'A wall of bronze locks into place. A falling spear forces the shields apart.',
  hermes:'Watch his shadow race ahead. His winged sandals brake against the stone.',
  athena:'An owl throws its wings wide. An olive crown grows from the seams below.',
  apollo:'Seven strings catch the sunrise. Amber reflections ripple over the stone.',
  poseidon:'A breaker carries his trident ashore. Water runs back through the stone joints.',
  hades:'Chains snap as iron doors open. Furnace light casts his shadow across the slabs.',
  anubis:'A winged scarab lifts the sun between two obelisks. Watch their shadows turn.',
  michael:'Colored panes spill over the floor. Two wings cut across the light as he lands.',
  hercules:'The bronze pillars resist, then scrape apart, pushing grit into ridges.',
  merlin:'A dragon climbs out of the manuscript in starlight and folds into his staff.',
  santa:'A sleigh crosses a winter moon. Snow banks up under the runners and a parcel skids free.'
}
export const skills={
  hercules:{title:'Earthshaker',trials:[
    ['Push',1570,'Tin loses 3 hearts. The punch pushes him one square from D4 to E4.','push'],
    ['Collision',1500,'Tin takes 4, bounces off Mulan and lands back at D4. Mulan takes 1.','collision']]},
  athena:{title:'Divine Phalanx',trials:[
    ['Relay',2060,'Robin’s 3 shield absorb the hit. Tin moves adjacent and gains 2 for next round.','handoff'],
    ['Separated',1590,'Robin’s 3 shield expire. Tin is still diagonal, so the relay fails.','no handoff']]},
  hermes:{title:'Wings of Olympus',trials:[
    ['Fly together',1570,'Hermes carries Hercules over Tin. Both use their orders and land three lanes lower.','both land'],
    ['Contested',1570,'Tin contests the passenger’s landing. The entire flight is canceled.','passenger contested']]},
  heimdall:{title:'Bifröst',trials:[
    ['Arrive home',1530,'Heimdall leaves E4 and reappears at A2. Tin holds position.','arrives home'],
    ['Contested',1530,'Tin also claims A2. The bridge breaks and both fighters stay put.','crossing contested']]},
  ares:{title:'God of War',trials:[
    ['Traded blows',1990,'After the volley, Blackbeard takes 3 for trading hits. Werewolf dealt damage and takes 2.','traded blows'],
    ['No trigger',1470,'Neither mark dealt or lost hearts. Both marks fade without a strike.','no damage dealt or received']]},
  hades:{title:'Army of the Underworld',trials:[
    ['Two shades',1730,'Robin and Hercules strike once from their graves for 2 each, then vanish.','two shades'],
    ['Prior round',1540,'Robin and Hercules fall. Their graves remain open for Hades next round.','graves']]}
}
export const maxHP={loki:4,ares:6,hermes:4,athena:5,apollo:4,poseidon:6,hades:5,anubis:5,michael:5,hercules:7,merlin:5,santa:5,heimdall:6,leonidas:6,robin:3,tin:7,nightingale:3,mulan:4,blackbeard:5,werewolf:5}
export const base=id=>id.replace(/^r-/,'')
export function record(id,trial,seat=0){
  const {title,trials}=skills[id]
  return records[title+' · '+trials[trial][3]][seat]
}
const ranks=[
  [['mulan',2],['leonidas',43],['nightingale',15],['robin',36],['tin',5]],
  [['leonidas',12],['robin',47],['blackbeard',34],['mulan',6],['werewolf',40]]
]
export function setup(s,view){
  // Extra onlookers are presentation-only. No insertions into a viewer scene.
  const entry=s.phase==='summon',units=entry?[]:Object.values(view.opening).map(u=>({...u}))
  if(entry)units.push({id:s.id,k:7*s.home,hp:maxHP[s.id],foe:false})
  if(entry||s.crowd){
    const occupied=new Set([...units.map(u=>u.k),...(view?.steps||[]).map(m=>m.to),...(view?.marks||[]).map(m=>m.k)])
    for(const [i,rank] of ranks.entries()){
      const foe=!!i
      let n=units.filter(u=>u.foe===foe).length
      for(const [name,initial] of rank){
        const k=entry?({15:17,36:37,43:44}[initial]??initial):initial
        const id=(foe?'r-':'')+name
        if(n===5)break
        if(occupied.has(k)||units.some(u=>u.id===id)||view?.marks.some(m=>m.id===id))continue
        occupied.add(k);n++
        units.push({id,k,foe,hp:maxHP[name],spectator:true})
      }
    }
  }
  return units.filter(u=>!entry||!s.undo||u.id!==s.id)
}
export function timeline(id,v){
  const cast=v.events.find(e=>e.phase==='cast'&&base(e.id)===id)
  const relay=v.events.find(e=>e.phase==='relay'&&base(e.id)===id)
  // Two contacts share one recorded volley. Only their visual beats are separated.
  const landed=target=>v.events.some(e=>e.phase==='hit'&&e.id===cast.id&&e.target===target)
  const collision=id==='hercules'&&cast?.other&&landed(cast.target)&&landed(cast.other)
    ?{first:cast.target,blocker:cast.other,punch:695,impact:905,land:1225}:null
  const hits=v.events.filter(e=>e.phase==='hit').map(h=>{
    const war=id==='ares'&&h.id===cast?.id&&v.attacks.some(a=>a.id===h.id&&a.v===h.target&&a.skill)
    const time=collision&&h.id===cast.id&&h.target===collision.blocker?collision.impact:war?1280:h.spirit?1030:id==='athena'?786:id==='hercules'?695:674
    return {...h,war,time}
  })
  return {hits,collision,cast,relay,steps:v.steps,marks:v.marks,final:v.final}
}
