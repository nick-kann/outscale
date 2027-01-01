// Build standalone pages from the prototype source. No server or previous HTML build required.
import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {basename, extname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {effectProgram} from './effect-build.mjs'
import core from './core.cjs'

const root = fileURLToPath(new URL('.', import.meta.url))
const read = file => readFileSync(join(root, file), 'utf8')
const readJSON = file => JSON.parse(read(file))
const ids = Object.keys(core.fighters).sort()
const {version, ...groups} = readJSON('../../roster-v8.json')
const recruits = new Map(Object.values(groups).flat().map(card => [card.id, card]))
const mime = {'.ttf': 'font/ttf', '.webp': 'image/webp', '.png': 'image/png'}
const budget = 672

function data(file) {
  const bytes = readFileSync(join(root, file))
  return 'data:' + mime[extname(file)] + ';base64,' + bytes.toString('base64')
}

function art(file) {
  if (file === 'shore.png' || file === 'serif.ttf') return data('assets/' + file)
  const id = basename(file, extname(file))
  const recruit = recruits.get(id)
  if (!recruit) throw Error('Unknown fighter in ' + version + ': ' + id)
  return file.endsWith('.png')
    ? data('../../art/sprites/' + id + '.png')
    : data('../../art/sizes/240/' + basename(recruit.portrait))
}

const js = value => JSON.stringify(value).replaceAll('</', '<\\/')
const images = ext => js(Object.fromEntries(ids.map(id => [id, art(id + ext)])))
// Cosmetic collection tiers stay out of the rules, worker and arrival timing.
const rarity = {}, tierLists = readJSON('rarities.json')
for (const [tier, count] of Object.entries({Common:45, Rare:24, Legendary:15, Mythic:6})) {
  const group = tierLists[tier]
  if (group.length !== count) throw Error('Check the ' + tier + ' shortlist')
  for (const id of group) {
    if (!ids.includes(id) || rarity[id]) throw Error('Invalid or duplicate card tier for ' + id)
    rarity[id] = tier
  }
}
const styles = ['round', 'duel', 'tiers', 'layers', 'collection', 'arena-events'].map(name => read(name + '.css')).join('')
const ui = ['valley', 'falls', 'stage', 'pixels', 'finish', 'spacing', 'effects', 'summoning',
  'arrivals', 'frames', 'interface', 'ascension-flourishes', 'ascension-art', 'combat-art', 'ascension', 'arena-art', 'arena-events', 'lobby', 'ranges', 'planning', 'impacts', 'highlights', 'reveal', 'art', 'signatures', 'ability-ascension', 'ability-demo', 'event-demo', 'app']
const worker = core.source + '\n' + read('worker.js')
const difficulty = read('difficulty.js')
  .replace('EXPERT_BUDGET', budget)
  .replace('WORKER_CODE', () => js(worker))
const program = [core.source, read('duel-views.mjs').replace('export function','function'),
  read('ability-examples.mjs').replace('export function','function'),
  effectProgram(ids), 'const rarity=' + js(rarity), ...ui.map(name => read(name + '.js')), difficulty].join('\n')
const practice = read('practice.html')
  .replace('/*BOARD_STYLES*/', () => styles)
  .replace('ASSETS', () => images('.png'))
  .replace('PORTRAITS', () => images('.webp'))
  .replace('BOARD_PROGRAM', () => program + '\ninit()')
  .replace(/assets\/(serif\.ttf|shore\.png)/g, (_, file) => art(file))

// The lab replays the recorded 17-fighter comparisons. Device tests run in their own worker.
const measured = readJSON('lab/measurements.json')
const finding = 'At 672 simulations, the optimized search used ' + measured.cpuSaving +
  '% less CPU time on our Node test host. It chose the same orders in ' +
  measured.expertComparisons + ' comparisons. The phone test measures elapsed time. ' +
  'Battery use depends on the device and the rest of the game.'
const runner = core.source + '\n' + read('lab/device.js').replace('POSITIONS', () => read('lab/positions.json'))
const lab = read('lab/lab.html')
  .replace('BENCH_SOURCE', () => js(runner))
  .replace('MATCH_POINTS', () => js(measured.pairs))
  .replace('CPU_SAMPLES', () => js(measured.rates))
  .replace('EXPERT_BUDGET', budget)
  .replace('COST_FINDING', finding)
  .replaceAll('@@FONT@@', art('serif.ttf'))
  .replaceAll('@@SHORE@@', art('shore.png'))
  .replace(/@@([A-Z]+)_IMG@@/g, (_, id) => art(id.toLowerCase() + '.png'))

// Keep the approved single-round study independent of future engine changes.
const round = read('study/round.html').replace(/@@([a-z]+\.(?:png|webp|ttf))@@/g, (_, file) => art(file))
const license = '<script type="text/plain">' + read('assets/serif.license') + '</script>'
mkdirSync(join(root, 'dist'), {recursive: true})
for (const [name, page] of Object.entries({practice, 'expert-lab': lab, round})) {
  writeFileSync(join(root, 'dist', name + '.html'), page.replace('</body>', () => license + '</body>'))
  console.log('Built dist/' + name + '.html')
}

// This is the only game directory uploaded to /pantheon/. Keep the private
// trial, worker lab, studies, editable art and animation audits out of Pages.
const dest=join(root,'dist/play')
const copy=(source,target)=>copyFileSync(join(root,source),join(dest,target))
for(const dir of ['motion','sprites','cards','music','sounds'])mkdirSync(join(dest,dir),{recursive:true})
for(const name of ['after-hours','midnight-opening','midnight-crossing','double-play']){
  copy('assets/music/'+name+'.mp3','music/'+name+'.mp3')
}
const reactions=readJSON('assets/reactions.json')
copy('assets/reactions.png','reactions.png')
for(const name of [...reactions.rows,'lock-orders','summon','arrow','shield','thunderbolt','crossing','knockout']){
  copy('assets/sounds/'+name+'.mp3','sounds/'+name+'.mp3')
}
copy('../../sounds/card-tap.mp3','sounds/confirm.mp3')
const atlas=readJSON('../motion/preview/art/motion.json')
const urls={}
for(const id of ids){
  if(!atlas.fighters[id])throw Error('Missing clips for '+id)
  copy('../motion/preview/art/'+id+'.png','motion/'+id+'.png')
  copy('../../art/sprites/'+id+'.png','sprites/'+id+'.png')
  copy('../../art/sizes/240/'+basename(recruits.get(id).portrait),'cards/'+id+'.webp')
  urls[id]='cards/'+id+'.webp'
}
for(const file of ['serif.ttf','serif.license','shore.png'])copy('assets/'+file,file)
for(const file of ['peerjs-1.5.5.min.js','peerjs.LICENSE','mqtt-5.14.1.js','mqtt.LICENSE'])copy('vendor/'+file,file)
const motion=read('motion.js').replace('MOTION_ATLAS',()=>js(atlas))
 .replace('MOTION_PLAYER',()=>read('../motion/preview/player.js').replaceAll('export function','function'))
const roomOrigin=process.env.PANTHEON_ROOMS||''
if(roomOrigin&&!/^https:\/\/outscale-pantheon-rooms\.[a-z0-9-]+\.workers\.dev$|^http:\/\/(127\.0\.0\.1|localhost):[0-9]+$/.test(roomOrigin))throw Error('Invalid Pantheon service origin')
const playProgram=[program,read('home-battle.js'),motion,read('../../../src/shared/card-feedback.js'),'const roomOrigin='+js(roomOrigin),
 read('duel-identity.mjs').replaceAll('export ',''),read('saved-duel.js'),
 read('desktop.js'),
 read('ascension-menu.js'),read('menu.js'),read('duel-lobby.js'),read('battle-chat.js'),read('link.js'),read('friends.js'),read('audio.js'),
 read('reactions.js').replace('REACTION_ATLAS',()=>js(reactions))].join('\n')
const client=read('practice.html')
 .replace('<html lang="en">','<html lang="en" data-play>')
 .replace('<title>Pantheon · Bot Trial</title>','<meta name="robots" content="noindex"><title>Pantheon Beta · OUTSCALE</title>')
 .replace('ASSETS',()=>js(Object.fromEntries(ids.map(id=>[id,'sprites/'+id+'.png']))))
 .replace('PORTRAITS',()=>js(urls))
 .replace(/assets\/(serif\.ttf|shore\.png)/g,'$1')
const fieldCSS=styles+read('play.css')
const captainCSS=read('ascension-menu.css')+read('ascension.css')
const play=client
 .replace('/*BOARD_STYLES*/',()=>fieldCSS+read('desktop.css')+captainCSS+read('duel-lobby.css')+read('reactions.css')+read('battle-chat.css'))
 .replace('BOARD_PROGRAM',()=>playProgram+'\ninit()')
writeFileSync(join(dest,'index.html'),play)
console.log('Built dist/play/index.html')

// The private gallery shares the exact duel renderer and sheets. Only the
// review controls and fixture replace startup. Never copy this into dist/play.
const gallery=client.replace('<head>','<head><base href="../play/">')
 .replace('Pantheon Beta · OUTSCALE','Pantheon Ascension · Visuals')
 // With reduced motion the gallery starts on a still. Its manual scrubber
 // still needs the individual frames the live replay normally skips.
 .replace('const abridge=',"const abridge=matchMedia('not all'),galleryMotion=")
 .replace('/*BOARD_STYLES*/',()=>fieldCSS+captainCSS+read('ascension-gallery.css'))
 .replace('<body>',()=>'<body>'+read('ascension-gallery.html'))
 .replace('BOARD_PROGRAM',()=>[program,motion,read('ascension-menu.js'),read('ascension-gallery.js')].join('\n'))
mkdirSync(join(root,'dist/ascensions'),{recursive:true})
writeFileSync(join(root,'dist/ascensions/index.html'),gallery)

// Local captain playtest. Keep simulation results and experimental presets outside dist/play.
const {buffs,freshBolt,roster}=readJSON('../playtests/field-results.json')
const captainPage=read('captain-lab.html')
 .replace('/*STYLE*/',()=>read('../../brand/crest.css').split('.draft-site')[0]+read('captain-lab.css'))
 .replace('assets/serif.ttf',()=>art('serif.ttf'))
 .replace('assets/shore.png',()=>art('shore.png'))
 .replace('<!--WORDMARK-->',()=>read('../../brand/wordmark.svg'))
 .replace('/*DATA*/',()=>[
   'const sprites='+images('.png'), 'const portraits='+images('.webp'),
   'const tiers='+js(rarity), 'const tricks='+js({...readJSON('trick-decks.json'),...readJSON('formation-decks.json'),...readJSON('collection-decks.json')}),
   'const presets={...'+js({...readJSON('captain-decks.json'),...readJSON('mixed-decks.json'),...readJSON('focus-decks.json')})+',...tricks}',
   'const mulanTrial='+js(readJSON('../playtests/mulan-flank-results.json').all),
   'const fieldTrial='+js({buffs,freshBolt,roles:roster.roles,games:roster.games,median:roster.median,swaps:roster.substitutions.overall.score}),
   'const guardTrial='+js(readJSON('../playtests/guard-results.json')),
   'const payoffTrial='+js(readJSON('../playtests/payoff-results.json')),
   'const collectionTrial='+js(readJSON('../playtests/collection-results.json')),
   'const flankTrial='+js(readJSON('../playtests/flank-results.json')),
   'const heelTrial='+js(readJSON('../playtests/heel-results.json')),
   'const trickTrial='+js(readJSON('../playtests/trick-results.json')),
   'const songTrial='+js(readJSON('../playtests/song-results.json')),
   'const followup='+js(readJSON('../playtests/focus-results.json')),
   'const study='+js(readJSON('../playtests/mixed-results.json')),
   'const trials='+js(readJSON('../playtests/captain-results-2.json')),
   core.source,read('captain-lab.js')].join('\n'))
 .replace('</body>',()=>license+'</body>')
mkdirSync(join(root,'dist/captains'),{recursive:true})
writeFileSync(join(root,'dist/captains/index.html'),captainPage)
console.log('Built dist/captains/index.html')
