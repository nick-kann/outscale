// The worker, the browser fallback and the Node simulations use the same code.
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const modules = ['commons.js', 'legends.js', 'mythics.js', 'captains.js', 'engine.js', 'abilities.js', 'exchange.js', 'bot.js', 'planners.js', 'tiers.js']
const source = 'const priorFighters='+JSON.stringify(require('./roster-v5.json'))+'\nconst fighters='+JSON.stringify(require('./roster.cjs'))+'\n'+modules.map(file => readFileSync(join(__dirname, file), 'utf8')).join('\n')
const api = `fighterKits, deploymentLimit, deploymentCount, coffinSlot, captainRulesVersion, baseTrialVersion, promotionCost, maxHearts, rankDamage, basicPower, fighters, cards, styles, starter, policies, botNames, runBot, chooseLevel,
 publicView, chooseBot, resolveRound, validate, legal, exchange, progressOf, units,
 mine, spawn, at, X, Y, label, randomStream, createMatch, rootChoices, moveKey,
 rulesVersion, previousRulesVersion, lastRulesVersion, eventRulesVersion,balanceRulesVersion,allyRulesVersion,stageRulesVersion,aimRulesVersion,returnRulesVersion,travelRulesVersion, eventAt, optionKey, sceneFor, tacticalPlans, tacticalBoard, boardIndex, baseId, cells, rays, lookup, distance, blocker, freeHomes, passive`
module.exports = {...Function(source + '\nreturn {' + api + '}')(), source}
