// Compile the playtest documents once, never on the device or in the search loop.
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const {version,...groups}=require('../../roster-v8.json')
const recruits=Object.values(groups).flat()
const rows=file=>readFileSync(join(__dirname,'..',file+'.md'),'utf8').split('\n')
 .filter(line=>line.startsWith('| ')).map(line=>line.split('|').slice(1,-1).map(s=>s.trim()))
const plain=s=>s.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1')
const stats=rows('playtests/fighter-results').filter(r=>/^\d+ \/ /.test(r[2]))
const first=rows('board-abilities').filter(r=>/^\d+$/.test(r[1]))
const rest=rows('collection-ideas').slice(1)
if(recruits.length!==90||stats.length!==90||first.length!==17||rest.length!==73)throw Error('Check roster tables')
const abilities=first.map(([name,,,,,text])=>{
 const [,title,info]=plain(text).match(/^\*\*(.+?)\.\*\* (.+)$/)
 return [name,title.replace(' · passive',''),info]
}).concat(rest)
const result={}
for(const [name,,numbers] of stats){
 const {id}=recruits.find(c=>c.name===name)||{}
 const [entry]=abilities.filter(r=>r[0]===name)
 const values=numbers.split(' / ').map(Number)
 if(!entry||!id||result[id]||values.length!==4||!values.every(Number.isInteger))throw Error('Invalid board recruit '+name)
 result[id]=[name,...values,plain(entry[1]),entry[2]]
}
const updates=rows('board-v6').filter(r=>/^\d+$/.test(r[1]))
if(updates.length!==15||new Set(updates.map(r=>r[0])).size!==15)throw Error('Check v6 balance rows')
for(const [id,...numbers] of updates){
 const values=numbers.map(Number)
 if(!result[id]||values.length!==4||!values.every(v=>Number.isInteger(v)&&v>0))throw Error('Invalid v6 stats for '+id)
 result[id].splice(1,4,...values)
}
module.exports=result
