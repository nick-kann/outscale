// Generate a static ES module. Workerd has no runtime filesystem or eval.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import fighters from '../roster.cjs'
const root=new URL('../',import.meta.url)
mkdirSync(new URL('dist/',root),{recursive:true})
const source=['commons','legends','mythics','captains','engine','abilities','exchange'].map(name=>readFileSync(new URL(name+'.js',root),'utf8')).join('\n')
writeFileSync(new URL('dist/room-core.mjs',root),[
 'const priorFighters='+readFileSync(new URL('roster-v5.json',root),'utf8'),'const fighters='+JSON.stringify(fighters),source,
 'export {captainRulesVersion,baseTrialVersion,deploymentLimit,publicView,label,fighters,eventAt,eventRulesVersion,balanceRulesVersion,allyRulesVersion,stageRulesVersion,aimRulesVersion,returnRulesVersion,travelRulesVersion,lastRulesVersion,rulesVersion,previousRulesVersion,createMatch,resolveRound,sceneFor,validate,baseId,spawn,legal,boardIndex,optionKey}'
].join('\n'))
