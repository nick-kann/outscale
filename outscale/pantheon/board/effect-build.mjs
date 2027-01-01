// Package the drawing modules for the two classic-script builds. The previews,
// recordings, example lineups, alternate boards and controls stay in studies.
import {readFileSync} from 'node:fs'
const root=new URL('../../studies/pantheon-effects/',import.meta.url)
const read=file=>readFileSync(new URL(file+'.js',root),'utf8')
const groups=['second','mythics','legends','eight','twelve','crossroads','journeys','fables','ascend']
const modules={},index={invisible:['first',1350,1260],buddha:['first',2950,2050]}
for(const group of groups){
 const {actors,skills,...data}=await import(new URL(group+'/events.js',root))
 const times={}
 for(const key of ['impact','timing','travel','aid','healing'])if(data[key])times[key]=data[key]
 modules[group+'/events']='const {atCell,base}=host\nconst times='+JSON.stringify(times)+'\nconst {'+Object.keys(times)+'}=times'
 if(actors)for(const [id,{summon,cast}] of Object.entries(actors))index[id]=[group,summon,cast]
 if(skills)for(const [id,{trials}] of Object.entries(skills)){
  index[id][2]=Math.max(...trials.map(t=>t[1]))
  index[id][3]=group
 }
}
for(const id of ['loki','ares','hermes','athena','apollo','poseidon','hades','anubis','michael','hercules','merlin','santa'])index[id][4]='ascend'
for(const [id,ms] of Object.entries({zeus:2800,odin:2900,ra:2860,reaper:3100,wukong:2800}))index[id][1]=ms

// Same depth boundaries as Ascend's extended cut. Fail the build if the art
// changes under a hook instead of silently reverting to the historical take.
function patch(source,...pairs){
 for(const [before,after] of pairs){
  if(source.split(before).length!==2)throw Error('Check effect hook '+before)
  source=source.replace(before,()=>after)
 }
 return source
}
const extra='const extra=api.heavens\n'
modules.pixels=read('second/pixels')
modules.heavens=read('ascend/heavens')
modules['mythics/arrivals']=extra+patch(read('mythics/arrivals'),
 ['storms.get(field)(c,x,y,t,s.home*7)','storms.get(field)(c,x,y,t,s.home*7)\n  extra.tempest(c,s,x,y)'],
 ['alpha(c,smooth(t,0,.14)*','alpha(c,smooth(t,.306,.419)*'],
 ['// Huginn','extra.tree(c,s,x,y)\n  // Huginn'],
 ['alpha(c,face,()=>cowl','extra.winterNight(c,s,x,y,t)\n  alpha(c,face,()=>cowl'],
 ['const shine=pulse(t,.29','extra.eclipse(c,s,x,y,t)\n  const shine=pulse(t,.29'])
modules['second/entrances']=extra+patch(read('second/entrances'),
 ['cloudRide(c,x,y,t,day,field){','cloudRide(c,x,y,t,day,field,s){'],
 ['cloudRide(c,x,y,t,s.day,field)','cloudRide(c,x,y,t,s.day,field,s)'],
 ['  for(let i=9;i>0;i--){','  extra.summit(c,s,x,y,s.reel,cumulus,drawCel,pose)\n  for(let i=9;i>0;i--){'])
modules['first/effects']=extra+patch(read('effects'),
 ['  c.translate(R(x),R(y))\n  c.scale(facing,1)',`  if(host.arrivalCel(c,image,x,y,1,ax,ay)){c.restore();return}
  c.translate(R(x),R(y))
  c.scale(facing,1)`],
 ['function dawn(c,unit,t){','function dawn(c,unit,t,state){\n extra.sanctuary(c,state,state.reel,flower)'])
modules['first/palm']=read('palm')
modules['second/spells']=patch(read('second/scene'),
 ['const p=foot(s.day,...view.hammer)','const p=host.hammerFoot(view.hammer)']).split('function bar(')[0].replace(',load}', '}').replace(/^import .*events.js'$/m,'')
modules['mythics/signatures']=patch(read('mythics/signatures'),
 ["portrait.src='assets/scene-zeus.webp'","portrait.src=portraits.zeus"],
 ['function warning(c,s,v,amount){','function warning(c,s,v,amount){\n  if(v.lane==null)return'],
 ['const p=foot(s.day,3,v.lane),q=', 'if(v.lane==null)return\n    const p=foot(s.day,3,v.lane),q='],
 ['if(!stripe){','if(!portrait.naturalWidth)return\n  if(!stripe){'])

// Replace example-only lookups with participants in this instance's cue.
modules['journeys/signatures']=read('journeys/signatures')
 .replace('if(v.hits.length)return','if(v.hits.length||v.noReflection)return')
 .replaceAll("v.find('mulan')","v.ally").replace('v.find("r-hercules")','v.frozen')
 .replace("v.find('r-sandman')",'v.reflected').replace("v.find(sleepDust?'r-sandman':'r-mummy')",'v.reflected')
modules['twelve/signatures']=patch(read('twelve/signatures'),
 ['if(rise>0){','if(rise>0&&!v.secondary){'])
modules['crossroads/signatures']=patch(read('crossroads/signatures'),
 ['const flank=p.amount===4','const flank=v.ascension?p.amount>=3:p.amount===4'])
// Replace the study's rounded snowbank only in the playable builds.
const iceWall=readFileSync(new URL('ice-wall.js',import.meta.url),'utf8')
const fables=read('fables/signatures').replace(/function snowbank[\s\S]*?\n}/,()=>iceWall)
modules['fables/signatures']=patch(fables,
 ['snowbank(c,x,y,q,reduced?0:t)','iceWall(c,x,y,q,i===1)'],
 ['horse(c,X,y,t/1190)','host.horse(c,X,y,t/1190)'],
 ["if(id==='wolf')for(let n=1;n<=3;n++)","if(id==='wolf')for(let n=1;n<=3&&(!v.ascension||caster.x+n<7);n++)"],
 ['shield(c,b.x-14,b.y-19,1,mint)','shield(c,b.x-14,b.y-19,v.ascension?3:1,mint)'],
 ['const saved=v.end[v.target.id]?.aegis','const saved=!v.ascension&&v.end[v.target.id]?.aegis'])
 .replace('shield(c,a.x-13,a.y-19,1,gold)','shield(c,a.x-13,a.y-19,v.caster.shield,gold)')
 .replace("v.by['r-medusa']",'v.interrupter').replace('v.end[v.target.id].sleep','v.end[v.target.id]?.sleep')
const field=read('second/field')
// The historical studies are frozen. Adapt their cues for the playable board.
modules['legends/signatures']=patch(read('legends/signatures'),
 ['const z=mix(head.x-25,toe.x+52,sweep)',`const pull=v.choice.startsWith('Pull')
  const z=mix(head.x-25,toe.x+52,pull?1-sweep:sweep)`],
 ['breaker(c,z,head.y-2,1,','breaker(c,z,head.y-2,pull?-1:1,'],
 ['(blocked?-7:42)*crash','(blocked?-7:pull?-42:42)*crash'])
modules['ascend/spells']=patch(read('ascend/spells'),
 ['if(t<end)ward(c,b.x-18,b.y-26,3)',`if(t<end){
      ward(c,b.x-18,b.y-26,e.view.shields[e.cast.target]||3)
      const partner=e.order.other,other=at[partner]
      if(other&&e.view.shields[partner])ward(c,other.x-18,other.y-26,e.view.shields[partner])
    }`])
// Draw the real guard footprint, clipped at board edges.
modules['eight/signatures']=patch(read('eight/signatures'),
 ['t<842?(center?3:2):u.shield','u.shield'],
 ['for(let j=-1;j<=1;j++){\n        tile(c,s.day,u.x+1,u.y+j',`for(let dx=1;dx<=(v.deepBite?2:1);dx++)for(let j=-1;j<=1;j++){
        if(u.x+dx>6||u.y+j<0||u.y+j>6)continue
        tile(c,s.day,u.x+dx,u.y+j`],
 ['foot(s.day,u.x+1,u.y+j)','foot(s.day,u.x+dx,u.y+j)']).replace('if(!v.fooled&&t>573','if(from&&!v.fooled&&t>573')
modules.field=field.split('\n')[0]+'\n'+
 'const {vertex,base,atCell,cel}=host,W=420,H=468\n'+
 field.slice(field.indexOf('export function foot'),field.indexOf('export function terrain'))+
 patch(field.slice(field.indexOf('const cache=')),
 ['const w=R(80*scale),h=R(69*scale)',`if(host.arrivalCel(c,art,x,y,scale)){c.restore();return}
  const w=R(80*scale),h=R(69*scale)`],
 ['const {frame}=sample(atlas.fighters[id][action],max(0,time))','const {frame,image,paint}=cel(id,action,max(0,time))'],
 ['draw(c,table.get(id),atlas,frame,56,96)', 'if(!image?.naturalWidth)return c.canvas\n  paint(c)'],
 ['cache.set(key,c.canvas)', `if(tint.startsWith('#')){
    c.globalCompositeOperation='source-atop'
    rect(c,tint,0,0,112,96)
  }
  if(cache.size>=64)cache.delete(cache.keys().next().value)
  cache.set(key,c.canvas)`])

export function effectProgram(ids){
 if(ids.length!==Object.keys(index).length||ids.some(id=>!index[id]))throw Error('Incomplete effects index')
 const used=new Map(),body=new Map()
 // These modules use named imports only. Each has a private scope so the
 // groups can keep independent palettes, helpers and caches.
 function include(key,names){
  if(!used.has(key)){
   used.set(key,new Set())
   const group=key.split('/')[0]
   const src=(modules[key]??read(key)).replace(/^import \{([^}]+)\} from '([^']+)'/gm,(_,spec,path)=>{
    const file=path.split('/').at(-1).replace('.js','')
    const dep=['field','pixels'].includes(file)?file:path.startsWith('./')?group+'/'+file:path
    include(dep,spec.split(',').map(name=>name.trim().split(' ')[0]))
    return 'const {'+spec.replaceAll(' as ',':')+'}=api["'+dep+'"]'
   }).replace(/^export /gm,'')
   body.set(key,src)
  }
  for(const name of names)used.get(key).add(name)
 }
 for(const group of groups)include(group+'/events',['times'])
 include('field',['lighting','pose','drawCel','foot','glint'])
 include('heavens',['tempest','tree','eclipse','winterNight','veil','summit','sanctuary'])
 include('first/effects',['entrance','lotus','dawn','unweave'])
 include('first/palm',['warning','stoneHand','cracks','debris'])
 include('second/entrances',['entrance'])
 include('fables/signatures',['terrain','iceWall','challenge'])
 include('journeys/signatures',['iceField','sleep','bonus'])
 include('mythics/signatures',['warning'])
 include('second/spells',['traceHammer','gaze','coils','discharge','statue','monkeyArmy','monkeyGround'])
 for(const group of groups.slice(1)){
  if(group==='ascend'){
   include('ascend/arrivals',['entrance'])
   include('ascend/spells',['above','below'])
  }else{
   if(group!=='legends')include(group+'/arrivals',['summon'])
   include(group+'/signatures',['backdrop','foreground',...(group==='mythics'?['preload','rune','spear','returnLife']:[])])
  }
 }
 const code=[...body].map(([key,src])=>'api["'+key+'"]=(()=>{\n'+src+'\nreturn {'+[...used.get(key)]+'}\n})()').join('\n')
 return 'const effectIndex='+JSON.stringify(index)+'\nfunction studyArt(host){const api={}\n'+code+'\nreturn api}\n'
}
