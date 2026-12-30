const fs=require('node:fs')
const read=file=>JSON.parse(fs.readFileSync('dist/'+file+'.json'))
const table={},palm=[0,0,0,0]
for(let i=0;i<4;i++){
 const data=read('screen'+i)
 if(data.rules!==require('../board/core.cjs').rulesVersion||data.size!=='18'||data.arg!==String(i))throw Error('Wrong screen revision')
 data.palm.forEach((n,j)=>palm[j]+=n)
 for(const [name,row] of Object.entries(data.table)){
  const result=table[name]??={}
  for(const [key,value] of Object.entries(row))result[key]=(result[key]||0)+value
 }
}
const points=t=>100*(t.wins+.5*t.draws)/t.games
const fmt=t=>[t.games,t.wins,t.draws,points(t).toFixed(2),(t.rounds/t.games).toFixed(2),t.field,t.used]
const sorted=Object.keys(table).sort((a,b)=>points(table[b])-points(table[a])||a.localeCompare(b))
const players=sorted.filter(k=>/^[a-z]+$/.test(k)&&k!=='all')
const pairs=sorted.filter(k=>k.includes('+'))
if(pairs.length!==4005||players.length!==90)throw Error('Incomplete')
console.log('Palm',palm)
for(const list of [['all'],sorted.filter(k=>k.includes('/')&&!k.startsWith('captain')),players.slice(0,12),players.slice(-12),pairs.slice(0,10),pairs.slice(-5)]){
 for(const k of list)console.log(k,fmt(table[k]).join(' '))
}
console.log('low use',players.filter(k=>table[k].used<100).map(k=>[k,table[k].used]))
console.log('no joint use',pairs.filter(k=>!table[k].used).length)
const header='group,games,wins,draws,points_per_100,mean_rounds,fielded,used'
const csv=[header,...sorted.map(k=>[k,...fmt(table[k])].join(','))]
fs.writeFileSync('../playtests/board-90.csv',csv.join('\n')+'\n')
const validation={palm}
for(const file of process.argv.slice(2)){
 const data=read(file)
 if(data.rules!==require('../board/core.cjs').rulesVersion)throw Error('Wrong validation revision')
 validation[file]=data
 for(const [key,t] of Object.entries(data.table))console.log(key,fmt(t).join(' '),t.se==null?'':[t.interaction,t.se])
}

if(['matches','pairs','dash','hard'].every(file=>validation[file])){
 fs.writeFileSync('../playtests/board-90-validation.json',JSON.stringify(validation,null,2)+'\n')
}
