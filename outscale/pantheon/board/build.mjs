// Build standalone pages from the prototype source. No server or previous HTML build required.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {basename, extname, join} from 'node:path'
import {fileURLToPath} from 'node:url'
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
const styles = ['round', 'duel', 'tiers', 'layers'].map(name => read(name + '.css')).join('')
const ui = ['valley', 'falls', 'stage', 'pixels', 'spacing', 'effects', 'summoning',
  'storm', 'arrivals', 'interface', 'lobby', 'planning', 'reveal', 'app']
const worker = core.source + '\n' + read('worker.js')
const difficulty = read('difficulty.js')
  .replace('EXPERT_BUDGET', budget)
  .replace('WORKER_CODE', () => js(worker))
const program = [core.source, ...ui.map(name => read(name + '.js')), difficulty, 'init()'].join('\n')
const practice = read('practice.html')
  .replace('/*BOARD_STYLES*/', () => styles)
  .replace('ASSETS', () => images('.png'))
  .replace('PORTRAITS', () => images('.webp'))
  .replace('BOARD_PROGRAM', () => program)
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
