import { icon, stateIcon } from './icons.js'
import { sample, draw } from './player.js'

const $ = (id) => document.getElementById(id)
const find = (selector) => document.querySelector(selector)
const press = (node, value) => node.setAttribute('aria-pressed', value)
const timeline = $('timeline')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const stage = find('.stage'),
  board = $('board'),
  hero = $('hero')
const images = {},
  units = []
let ids,
  atlas,
  fighter = 'leonidas',
  state = 'idle',
  group = false,
  all = false,
  mirror = false
let zoom,
  maxZoom,
  speed = 1,
  playing = !reduced.matches,
  loop = true
let original = false,
  resume = false
let elapsed = 0,
  origin = performance.now(),
  timer
const clip = () => atlas.fighters[fighter][state]

function paint(node, id, frame, facing) {
  if (!images[id]?.ready) {
    if (node.dataset.frame) {
      node.getContext('2d').clearRect(0, 0, node.width, node.height)
      delete node.dataset.frame
    }
    return
  }
  const key = id + frame + facing
  if (node.dataset.frame === key) return
  const ctx = node.getContext('2d')
  ctx.clearRect(0, 0, node.width, node.height)
  draw(ctx, images[id].img, atlas, frame, ...atlas.anchor, facing)
  node.dataset.frame = key
}

function tick() {
  clearTimeout(timer)
  if (document.hidden || $('roster').open || !images[fighter]?.ready) return
  const now = performance.now()
  if (playing) elapsed += (now - origin) * speed
  origin = now
  const current = sample(clip(), elapsed, loop)
  let wait = current.remaining
  if (wait === Infinity) toggle(false)
  if (!group || !matchMedia('(max-width:790px)').matches) paint(hero, fighter, original ? 0 : current.frame, mirror)
  if (group)
    units.forEach(({ canvas, id, phase, rate, enemy }, i) => {
      const lead = i === 0
      const name = lead ? fighter : id
      const active = lead || all
      const action = active ? state : 'idle'
      const anim = atlas.fighters[name][action]
      const stagger = ['idle', 'wounded', 'walk'].includes(action) && !lead && (!active || loop)
      const factor = stagger ? rate : 1
      const pose = lead ? current : sample(anim, elapsed * factor + (stagger ? phase : 0), !active || loop)
      paint(canvas, name, pose.frame, enemy !== mirror)
      // Coalesce background fighters on shared deadlines. The lead and one-shot
      // actions keep their precise timings, including the short arrow release.
      let due = pose.remaining / factor
      if (stagger) {
        const quantum = action === 'walk' ? 32 : 50
        due = Math.ceil((elapsed + due) / quantum) * quantum - elapsed
      }
      wait = Math.min(wait, due)
    })
  if (
    timeline.dataset.index !== String(current.index) ||
    timeline.max !== String(clip().sequence.length - 1) ||
    !$('frame').value
  ) {
    timeline.max = clip().sequence.length - 1
    timeline.dataset.index = current.index
    timeline.value = current.index
    timeline.style.setProperty('--progress', (100 * current.index) / timeline.max + '%')
    const pad = (n) => String(n).padStart(2, '0')
    $('frame').value = pad(current.index + 1) + ' / ' + pad(+timeline.max + 1)
  }
  // Sleep through held frames. No animation loop while paused or hidden.
  if (playing) timer = setTimeout(tick, Math.max(8, Math.ceil(wait / speed)))
}

function compare(on) {
  if (on === original) return
  if (on) resume = playing
  original = on
  press($('original'), on)
  hero.setAttribute('aria-label', atlas.names[fighter] + ' · ' + (on ? 'Original' : $(state).textContent))
  toggle(!on && resume)
}
function toggle(on) {
  playing = on
  origin = performance.now()
  icon($('play'), playing ? 'pause' : 'play', playing ? 'Pause' : 'Play')
}
function seek(i) {
  compare(false)
  toggle(false)
  const keys = clip().sequence
  elapsed = keys.slice(0, (i + keys.length) % keys.length).reduce((t, [, ms]) => t + ms, 0)
  tick()
}
function choose(id, action) {
  compare(false)
  fighter = id
  state = action
  for (const node of document.querySelectorAll('.actions button')) press(node, node.id === state)
  const name = atlas.names[id]
  $('current').textContent = name
  const pos = ids.indexOf(id)
  $('count').textContent =
    'Batch ' + (1 + Math.floor(pos / 15)) + '  ·  ' + String(pos + 1).padStart(2, '0') + ' / ' + ids.length
  portrait($('portrait'), pos)
  if (zoom && stage.clientHeight) scale(zoom)
  hero.setAttribute('aria-label', name + ' · ' + $(state).textContent)
  const other = units.slice(1).find((unit) => unit.id === id)
  if (other) {
    other.id = units[0].id
    other.button.setAttribute('aria-label', 'Select ' + atlas.names[other.id])
  }
  units[0].id = id
  units[0].button.setAttribute('aria-label', name + ' selected')
  history.replaceState(null, '', '#' + id + '/' + state)
  loadCast()
  elapsed = 0
  origin = performance.now()
  if (playing) tick()
  else seek(clip().still)
}
function extent() {
  return ['bunyan', 'tin', 'arthur', 'leonidas', 'perseus'].includes(fighter) ? 95 : 84
}
function scale(value) {
  zoom = Math.min(maxZoom, Math.max(1, value))
  $('scale').value = zoom + '×'
  $('plus').disabled = zoom === maxZoom
  $('minus').disabled = zoom === 1
  // Reserve room for the spear raised above the 72 px neutral cell.
  stage.style.setProperty(
    '--ground',
    Math.max(5, Math.min(Math.round(stage.clientHeight * 0.15), stage.clientHeight - extent() * zoom - 5)) + 'px'
  )
  hero.style.width = atlas.width * zoom + 'px'
  stage.style.setProperty('--shadow', 54 * zoom + 'px')
}
function layout() {
  if (group) {
    // The redesign has seven columns. Cap the desktop sample at a 390px phone.
    const cell = Math.floor(Math.min(364, find('.display').clientWidth - 12) / 7)
    const width = Math.floor((cell * 8) / 9)
    board.style.width = board.style.height = cell * 7 + 'px'
    $('size').textContent = cell + ' px tile · ' + width + ' × ' + cell + ' px sprite'
    for (const unit of units) unit.canvas.style.width = (atlas.width * width) / 64 + 'px'
  }
  if (stage.clientHeight) {
    const preferred = zoom === maxZoom || !zoom
    maxZoom = Math.max(1, Math.floor(Math.min((stage.clientHeight * 0.88 - 7) / 84, stage.clientWidth / 110)))
    scale(preferred ? maxZoom : zoom)
  }
  tick()
}
function view(on) {
  compare(false)
  group = on
  press($('battle'), on)
  press($('studio'), !on)
  find('.field').hidden = !on
  find('.display').classList.toggle('group', on)
  loadCast()
  layout()
}
function formation() {
  const positions = [
    [2, 3, 'leonidas'],
    [0, 1, 'robin'],
    [1, 2, 'mulan'],
    [1, 5, 'zeus'],
    [0, 4, 'pegasus'],
    [4, 3, 'arthur'],
    [5, 1, 'dracula'],
    [6, 2, 'santa'],
    [5, 4, 'medusa'],
    [6, 5, 'holmes']
  ]
  positions.forEach(([col, row, id], i) => {
    const button = document.createElement('button')
    const canvas = hero.cloneNode()
    canvas.removeAttribute('id')
    canvas.removeAttribute('aria-label')
    canvas.setAttribute('aria-hidden', 'true')
    button.className = 'unit' + (i ? '' : ' selected')
    button.setAttribute('aria-label', 'Select ' + atlas.names[id])
    button.style.cssText =
      'width:14.285714%;height:14.285714%;left:' + (col / 7) * 100 + '%;top:' + (row / 7) * 100 + '%'
    button.append(canvas)
    board.append(button)
    const unit = { id, button, canvas, enemy: i >= 5, phase: i * 971, rate: 0.9 + ((i * 37) % 21) / 100 }
    units.push(unit)
    button.onclick = () => {
      if (unit === units[0]) return
      const lead = units[0]
      lead.id = fighter
      lead.button.classList.remove('selected')
      lead.button.setAttribute('aria-label', 'Select ' + atlas.names[fighter])
      const index = units.indexOf(unit)
      units[index] = lead
      units[0] = unit
      unit.button.classList.add('selected')
      choose(unit.id, state)
    }
  })
}
async function init() {
  atlas = await (await fetch('art/motion.json')).json()
  document.querySelectorAll('[data-icon]').forEach((button) => icon(button, button.dataset.icon))
  ids = atlas.groups.flat()
  const [id, action] = location.hash.slice(1).split('/')
  if (ids.includes(id)) fighter = id
  if (Object.hasOwn(atlas.fighters[fighter], action)) state = action
  setupRoster()
  formation()
  document.querySelectorAll('.actions button').forEach((button) => {
    stateIcon(button)
    button.onclick = () => choose(fighter, button.id)
  })
  $('studio').onclick = () => view(false)
  $('battle').onclick = () => view(true)
  $('plus').onclick = () => scale(zoom + 1)
  $('minus').onclick = () => scale(zoom - 1)
  $('original').onclick = () => {
    compare(!original)
    tick()
  }
  $('mirror').onclick = () => {
    press($('mirror'), (mirror = !mirror))
    tick()
  }
  $('plain').onclick = () => press($('plain'), stage.classList.toggle('clean'))
  $('all').onclick = () => {
    press($('all'), (all = !all))
    tick()
  }
  $('loop').onclick = () => {
    press($('loop'), (loop = !loop))
    elapsed = 0
    origin = performance.now()
    tick()
  }
  $('speed').onchange = () => {
    tick()
    speed = +$('speed').value
    tick()
  }
  timeline.oninput = () => seek(timeline.valueAsNumber)
  $('next').onclick = () => seek(timeline.valueAsNumber + 1)
  $('back').onclick = () => seek(timeline.valueAsNumber - 1)
  $('play').onclick = () => {
    if (original) {
      compare(false)
      toggle(true)
      tick()
      return
    }
    if (!playing && sample(clip(), elapsed, loop).remaining === Infinity) elapsed = 0
    toggle(!playing)
    tick()
  }
  document.onvisibilitychange = () => {
    origin = performance.now()
    tick()
  }
  reduced.onchange = () => {
    if (reduced.matches) seek(clip().still)
  }
  document.onkeydown = (e) => {
    if ($('roster').open) return
    if (e.target.matches('input,select') || e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      stepFighter(e.key === 'ArrowUp' ? -1 : 1)
    }
    if (e.code === 'Space' && !e.target.matches('button')) {
      e.preventDefault()
      $('play').click()
    }
    if (e.key === 'ArrowLeft') $('back').click()
    if (e.key === 'ArrowRight') $('next').click()
  }
  window.addEventListener('resize', layout)
  toggle(playing)
  choose(fighter, state)
  layout()
}
init().catch((error) => {
  $('error').textContent = 'Could not load the animation sheets. Reload to try again.'
  console.error(error)
})

// The gallery uses a shared thumbnail sheet. Keep decoded animation sheets
// only for fighters on the current stage. Ignore late loads after a swap.
function loadCast() {
  const wanted = new Set(group ? units.map((u) => u.id) : [fighter])
  for (const id of Object.keys(images)) {
    if (!wanted.has(id)) {
      if (!images[id].ready) images[id].img.removeAttribute('src')
      delete images[id]
    }
  }
  $('error').textContent = ''
  for (const id of wanted) {
    if (images[id]) continue
    const img = new Image()
    const item = (images[id] = { img, ready: false })
    img.src = 'art/' + id + '.png'
    img
      .decode()
      .then(() => {
        if (images[id] !== item) return
        item.ready = true
        if (id === fighter) origin = performance.now()
        tick()
      })
      .catch(() => {
        if (images[id] !== item) return
        delete images[id]
        $('error').textContent = 'Could not load ' + atlas.names[id] + '. Choose again to retry.'
      })
  }
  if (!images[fighter]?.ready) {
    hero.getContext('2d').clearRect(0, 0, hero.width, hero.height)
    delete hero.dataset.frame
  }
}
function stepFighter(d) {
  choose(ids[(ids.indexOf(fighter) + ids.length + d) % ids.length], state)
}
function portrait(element, i) {
  element.style.backgroundPosition = ((i % 10) * 100) / 9 + '% ' + (Math.floor(i / 10) * 100) / 8 + '%'
}
function setupRoster() {
  const roster = $('roster'),
    search = $('search'),
    batch = $('batch'),
    list = $('options')
  const normalize = (s) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const buttons = ids.map((id, i) => {
    const b = document.createElement('button')
    const face = document.createElement('span')
    face.className = 'sprite'
    portrait(face, i)
    b.append(face, atlas.names[id])
    b.onclick = () => {
      roster.close()
      choose(id, state)
    }
    list.append(b)
    return b
  })
  atlas.groups.forEach((_, i) => batch.add(new Option('Batch ' + (i + 1), i + 1)))
  function filter() {
    const q = normalize(search.value.trim())
    let count = 0
    buttons.forEach((button, i) => {
      button.hidden =
        !!(+batch.value && +batch.value !== Math.floor(i / 15) + 1) ||
        !normalize(button.textContent + ' ' + ids[i]).includes(q)
      if (!button.hidden) count++
      press(button, ids[i] === fighter)
    })
    list.scrollTop = 0
    $('noMatch').hidden = count > 0
  }
  search.oninput = filter
  search.onkeydown = (e) => {
    if (e.key === 'Enter') buttons.find((b) => !b.hidden)?.click()
  }
  batch.onchange = filter
  $('prevFighter').onclick = () => stepFighter(-1)
  $('nextFighter').onclick = () => stepFighter(1)
  $('openRoster').onclick = () => {
    search.value = ''
    batch.value = '0'
    filter()
    roster.showModal()
    buttons[ids.indexOf(fighter)].scrollIntoView({ block: 'center' })
    clearTimeout(timer)
  }
  $('closeRoster').onclick = () => roster.close()
  roster.onclose = () => {
    origin = performance.now()
    tick()
  }
  $('shuffle').onclick = () => {
    const choices = ids.filter((id) => id !== fighter)
    for (const unit of units.slice(1)) {
      const [id] = choices.splice(Math.floor(Math.random() * choices.length), 1)
      unit.id = id
      unit.button.setAttribute('aria-label', 'Select ' + atlas.names[id])
    }
    loadCast()
    tick()
  }
}
