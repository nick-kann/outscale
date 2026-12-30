// The worker, the browser fallback and the Node simulations use the same code.
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const modules = ['engine.js', 'bot.js', 'planners.js', 'tiers.js']
const source = modules.map(file => readFileSync(join(__dirname, file), 'utf8')).join('\n')
const api = `fighters, cards, styles, starter, policies, botNames, runBot, chooseLevel,
 publicView, chooseBot, resolveRound, validate, legal, exchange, progressOf, units,
 mine, spawn, at, X, Y, label, randomStream, createMatch, rootChoices, moveKey,
 baseId, cells, rays, lookup, distance, blocker, freeHomes, passive`
module.exports = {...Function(source + '\nreturn {' + api + '}')(), source}
