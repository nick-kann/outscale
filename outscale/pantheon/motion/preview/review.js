import { draw, sample } from './player.js'

const $ = (id) => document.getElementById(id)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const states = {
  idle: 'Idle',
  walk: 'Walk',
  attack: 'Attack',
  damage: 'Take hit',
  wounded: 'Wounded',
  victory: 'Victory',
  defeat: 'Defeat'
}
const changes = {
  idle: 'The mirror tips slightly and a highlight moves across the glass. Both sandals stay planted.',
  walk: 'Watch the sandals at steps 1 and 5. The near leg changes from leading to trailing. Steps 3 and 7 are the passes.',
  attack: 'Perseus winds up behind his shoulder, then cuts past the rim of the mirror and finishes low.',
  damage: 'The shield recoils toward his chest and his weight shifts onto the rear leg.',
  wounded: 'The mirror rests on the ground. He bends over it and the blade hangs beside the rear leg.',
  victory: 'The shield drops away from his face. He straightens and holds the curved sword above his helmet.',
  defeat: 'The rear knee folds to the ground. He sinks onto the shield and the sword settles by his hand.'
}
let atlas, old, notes, ids, id, state, images, keys
let showStills = false,
  playing = !reduced.matches,
  timer,
  origin = performance.now(),
  time = 0,
  request = 0,
  speed = 1
const canvases = [$('left'), $('right')]
const read = async (url) => {
  const response = await fetch(url)
  if (!response.ok) throw Error(url)
  return response.json()
}
async function sheet(path) {
  const img = new Image()
  img.src = path
  await img.decode()
  return img
}
function setPlay(value) {
  playing = value
  if (value) showStills = false
  $('play').innerHTML =
    '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="' +
    (value ? 'M3 2h4v12H3zm6 0h4v12H9z' : 'M3 1l11 7-11 7Z') +
    '"/></svg>'
  $('play').setAttribute('aria-label', value ? 'Pause' : 'Play')
  origin = performance.now()
}
function tick() {
  clearTimeout(timer)
  if (!images || document.hidden) return
  const now = performance.now()
  if (playing) time += speed * (now - origin)
  origin = now
  let wait = Infinity
  // Play at the actual durations, and hold the shorter take until both
  // finish. Step through the right-hand clip using its frame boundaries.
  const lengths = keys.map((c) => c.sequence.reduce((v, [, ms]) => v + ms, 0))
  const end = Math.max(...lengths)
  time %= end
  keys.forEach((clip, i) => {
    const ctx = canvases[i].getContext('2d')
    const pose =
      showStills && clip.still != null
        ? { frame: clip.sequence[clip.still][0], index: clip.still }
        : sample(clip, time, false)
    const n = pose.frame
    if (canvases[i].dataset.frame !== String(n)) {
      ctx.clearRect(0, 0, 112, 96)
      draw(ctx, images[i], atlas, n, ...atlas.anchor)
      canvases[i].dataset.frame = n
    }
    if (i === 1) {
      const num = (v) => String(v).padStart(2, '0')
      $('counter').textContent = num(pose.index + 1) + ' / ' + num(clip.sequence.length)
    }
    wait = Math.min(wait, pose.remaining)
  })
  if (playing) timer = setTimeout(tick, Math.max(8, Math.ceil(Math.min(wait, end - time) / speed)))
}
function jump(d) {
  showStills = false
  setPlay(false)
  const seq = keys[1].sequence
  const k = (sample(keys[1], time, false).index + d + seq.length) % seq.length
  time = seq.slice(0, k).reduce((t, [, ms]) => t + ms, 0)
  tick()
}
function label(status) {
  const chip = document.createElement('span')
  chip.className = 'tag ' + status
  chip.textContent = status
  return chip
}
function list(reset) {
  const data = notes[state],
    flag = $('status')
  if (reset) {
    const choice = flag.value
    flag.replaceChildren(new Option('All 90', ''))
    for (const v of ['redraw', 'revise', 'keep']) {
      const n = ids.filter((k) => data[k][0] === v).length
      if (n) flag.add(new Option(v[0].toUpperCase() + v.slice(1) + ' · ' + n, v))
    }
    flag.value = [...flag.options].some((o) => o.value === choice) ? choice : ''
  }
  const normalize = (s) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const q = normalize($('query').value.trim())
  const cards = []
  for (const [i, k] of ids.entries()) {
    const [verdict] = data[k]
    if (flag.value && flag.value !== verdict) continue
    if (!normalize(k + ' ' + atlas.names[k]).includes(q)) continue
    const button = document.createElement('button'),
      face = document.createElement('span')
    face.className = 'portrait'
    face.style.backgroundPosition = ((i % 10) * 100) / 9 + '% ' + (Math.floor(i / 10) * 100) / 8 + '%'
    button.append(face, atlas.names[k], label(verdict))
    button.setAttribute('aria-current', String(k === id))
    button.onclick = () => {
      select(k, state)
      window.scrollTo(0, 0)
    }
    cards.push(button)
  }
  $('results').replaceChildren(...(cards.length ? cards : ['No fighters match this search.']))
}
function layout() {
  const size = $('small').getAttribute('aria-pressed') === 'true'
  const tile = Math.floor(Math.min(364, innerWidth * 0.94 - 14) / 7)
  const box = document.querySelector('.ground')
  const wide = Math.min(box.clientHeight / 96, box.clientWidth / 112)
  const pixels = size ? (112 * Math.floor((tile * 8) / 9)) / 64 : 112 * (wide >= 2 ? Math.floor(wide) : wide)
  for (const canvas of canvases) canvas.style.width = pixels + 'px'
}
async function select(next, action) {
  const refresh = next !== id || !images
  const token = ++request
  id = next
  state = action
  const changed = id === 'perseus'
  const name = atlas.names[id]
  const [verdict, comment] = notes[state][id]
  const url = '#' + id + '/' + state
  if (location.hash !== url) history.replaceState(null, '', url)
  $('lab').href = './' + url
  $('label').textContent = changed ? 'POSE STUDY' : 'ORIGINAL REVIEW'
  $('name').textContent = name
  $('fighter').value = id
  $('heading').textContent = states[state] + ' review'
  $('note').replaceChildren(label(verdict), name + ' · ' + comment)
  $('a').textContent = changed ? 'First pass' : 'Original sprite'
  $('b').textContent = changed ? 'Revised' : states[state]
  $('left').setAttribute('aria-label', name + ' ' + $('a').textContent)
  $('right').setAttribute('aria-label', name + ' ' + $('b').textContent)
  $('summary').textContent = changed
    ? changes[state]
    : 'Compare the original sprite with the first ' +
      states[state].toLowerCase() +
      ' study. This fighter is awaiting a second pass.'
  for (const button of $('states').children) button.setAttribute('aria-pressed', String(button.value === state))
  list(true)
  keys = [changed ? old[state] : { sequence: [[0, 1]] }, atlas.fighters[id][state]]
  if (refresh) {
    images = null
    clearTimeout(timer)
    for (const canvas of canvases) {
      canvas.getContext('2d').clearRect(0, 0, 112, 96)
      delete canvas.dataset.frame
    }
    const current = sheet('art/' + id + '.png')
    $('error').textContent = ''
    try {
      const loaded = await Promise.all([changed ? sheet('audit/perseus.png') : current, current])
      if (token !== request) return
      images = loaded
    } catch {
      if (token === request) $('error').textContent = 'Could not load this sheet. Tap the state again to retry.'
      return
    }
  }
  origin = performance.now()
  showStills = !playing
  time = playing ? 0 : keys[1].sequence.slice(0, keys[1].still).reduce((t, [, ms]) => t + ms, 0)
  tick()
}
async function init() {
  ;[atlas, old, notes] = await Promise.all(
    ['art/motion.json', 'audit/perseus.json', 'audit/first-pass.json'].map(read)
  )
  ids = atlas.groups.flat()
  for (const k of ids.slice().sort((a, b) => atlas.names[a].localeCompare(atlas.names[b])))
    $('fighter').add(new Option(atlas.names[k], k))
  for (const [key, title] of Object.entries(states)) {
    const button = document.createElement('button')
    button.textContent = title
    button.value = key
    button.onclick = () => select(id, key)
    $('states').append(button)
  }
  $('fighter').onchange = (e) => select(e.target.value, state)
  $('query').oninput = $('status').onchange = () => list(false)
  $('play').onclick = () => {
    setPlay(!playing)
    tick()
  }
  $('prev').onclick = () => jump(-1)
  $('next').onclick = () => jump(1)
  $('speed').onchange = (e) => {
    tick()
    speed = Number(e.target.value)
    tick()
  }
  for (const [name, cl] of [
    ['small', 'small'],
    ['silhouette', 'mask']
  ]) {
    $(name).onclick = () => {
      $(name).setAttribute('aria-pressed', String($('split').classList.toggle(cl)))
      layout()
    }
  }
  document.onvisibilitychange = () => {
    origin = performance.now()
    tick()
  }
  document.onkeydown = (e) => {
    if (e.target.matches('select,input')) return
    if (e.key === 'ArrowRight') jump(1)
    if (e.key === 'ArrowLeft') jump(-1)
  }
  reduced.onchange = () => {
    if (reduced.matches) {
      setPlay(false)
      select(id, state)
    }
  }
  window.addEventListener('resize', layout)
  layout()
  setPlay(playing)
  const [k, c] = location.hash.slice(1).split('/')
  await select(ids.includes(k) ? k : 'perseus', Object.hasOwn(states, c) ? c : 'walk')
}
init().catch(() => {
  $('error').textContent = 'Could not load the animation review. Reload to try again.'
})
