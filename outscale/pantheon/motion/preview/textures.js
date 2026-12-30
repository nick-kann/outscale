import { draw, sample } from './player.js'

const $ = (id) => document.getElementById(id)
const states = { idle: 'Idle', walk: 'Walk', attack: 'Attack', damage: 'Take hit', wounded: 'Wounded idle' }
const labels = { clear: 'Revised', possible: 'Accepted', none: 'No issue spotted' }
const canvases = [$('source'), $('motion')]
const list = $('list')
const deciding = !!$('decisions')
const batch = deciding && new URLSearchParams(location.search).get('batch')
const four = batch === 'four'
const followUp = four || batch === 'selected'
const originalReview = deciding && !followUp
let review
let atlas,
  records,
  current,
  selected,
  sheet,
  priorSheet,
  key,
  token = 0,
  queue = [],
  timer,
  playing = false,
  start,
  zoom,
  small = false
const data = async (path) => {
  const res = await fetch(path)
  if (!res.ok) throw Error(path)
  return res.json()
}
// Keep each review paired with its own art and decisions, including when
// a fighter has another action in the same queue. Frame 0 is the neutral.
const imageFor = (r) =>
  (r.state === 'idle' ? 'audit/idles/' : r.frozen ? 'audit/four/' : 'art/') + r.id + '.png'
const previousImage = (r) => 'audit/' + r.archive + '/' + r.id + '.png'
async function loadImage(path) {
  const image = new Image()
  image.src = path
  await image.decode()
  return image
}
const urlOf = (r) => '#' + r.id + '/' + r.state
const norm = (s) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
const pad = (n) => String(n).padStart(2, '0')
const text = (element, label, cls) => {
  const node = document.createElement(element)
  node.textContent = label
  if (cls) node.className = cls
  return node
}

// Hold one crop across the whole clip. Keep both foot anchors aligned even when a weapon reaches past the original cell.
function bounds(image, clip) {
  const w = atlas.width,
    h = atlas.height,
    frames = new Set([0, ...clip.sequence.map((p) => p[0])])
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  for (const frame of frames) draw(ctx, image, atlas, frame, ...atlas.anchor)
  const pixels = ctx.getImageData(0, 0, w, h).data
  let left = w,
    right = 0,
    top = h
  for (let i = 0; i < w * h; i++)
    if (pixels[4 * i + 3]) {
      left = Math.min(left, i % w)
      right = Math.max(right, (i % w) + 1)
      top = Math.min(top, Math.floor(i / w))
    }
  return { left, right, top }
}
function layout() {
  const stage = canvases[0].parentNode
  const w = stage.clientWidth,
    h = stage.clientHeight
  const tile = Math.floor(Math.min(364, innerWidth * 0.94 - 14) / 7)
  const { left, right, top } = current?.box || { left: 0, right: 112, top: 0 }
  const dpr = window.devicePixelRatio || 1
  const fit = Math.min((w - 6) / (right - left), (h - 4) / (atlas.height - top))
  const unit = small
    ? Math.floor((tile * 8) / 9) / 64
    : Math.min(4, fit < 2 && dpr === 1 ? fit : Math.floor(fit * dpr) / dpr)
  const scale = zoom ? Math.max(4, unit * 2) : unit
  $('split').classList.toggle('zoom', !!zoom)
  $('tile').setAttribute('aria-pressed', String(small))
  for (const canvas of canvases) {
    const anchored = Math.min(
      w - 3 - right * scale,
      Math.max(3 - left * scale, (w - canvas.width * scale) / 2)
    )
    const x = zoom ? Math.max(w - canvas.width * scale, Math.min(0, w / 2 - zoom.x * scale)) : anchored
    const y = zoom
      ? Math.max(h - canvas.height * scale, Math.min(0, h / 2 - zoom.y * scale))
      : h - canvas.height * scale
    Object.assign(canvas.style, {
      width: canvas.width * scale + 'px',
      height: canvas.height * scale + 'px',
      left: Math.round(x) + 'px',
      top: Math.round(y) + 'px'
    })
  }
}
function paint(canvas, n, image = sheet) {
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  if (image) draw(ctx, image, atlas, n, ...atlas.anchor)
}
function show(i) {
  key = i
  const seq = current.clip.sequence
  if (originalReview && current.before) {
    paint(canvases[0], 0)
    paint(canvases[1], current.before[i][0], priorSheet)
  } else {
    if (current.before && $('compare').value === 'before')
      paint(canvases[0], current.before[i][0], priorSheet)
    else paint(canvases[0], 0)
    paint(canvases[1], seq[i][0])
  }
  $('frame').textContent = (current.before && !originalReview ? 'Revised · ' : '') + 'Frame ' + pad(i + 1)
  $('count').textContent = pad(i + 1) + ' / ' + pad(seq.length)
}
function pause() {
  clearTimeout(timer)
  playing = false
  $('play').querySelector('path').setAttribute('d', 'M3 1L15 8L3 15Z')
  $('play').setAttribute('aria-label', 'Play')
}
function tick() {
  const speed = Number($('speed').value)
  const pose = sample(current.clip, (performance.now() - start) * speed, true)
  if (pose.index !== key) show(pose.index)
  timer = setTimeout(tick, Math.ceil(pose.remaining / speed))
}
function play() {
  if (!sheet) return
  clearTimeout(timer)
  playing = true
  $('play').querySelector('path').setAttribute('d', 'M3 2H7V14H3ZM10 2H14V14H10Z')
  $('play').setAttribute('aria-label', 'Pause')
  start =
    performance.now() -
    current.clip.sequence.slice(0, key).reduce((ms, pair) => ms + pair[1], 0) / Number($('speed').value)
  tick()
}
function step(d) {
  if (!sheet) return
  pause()
  const count = current.clip.sequence.length
  show((key + d + count) % count)
}
function position() {
  selected?.removeAttribute('aria-current')
  selected = current?.row
  selected?.setAttribute('aria-current', 'true')
  const n = queue.indexOf(current)
  $('position').textContent = (n < 0 ? '–' : n + 1) + ' / ' + queue.length
  $('back').disabled = $('forward').disabled = !queue.length
  if (n >= 0) {
    const offset = selected.getBoundingClientRect().top - list.getBoundingClientRect().top
    if (offset < 0 || offset + selected.offsetHeight > list.clientHeight)
      list.scrollTop += offset - list.clientHeight / 3
  }
}
async function openClip(r) {
  const job = ++token
  const resumePlayback =
    deciding && (playing || (followUp && !current && !matchMedia('(prefers-reduced-motion: reduce)').matches))
  pause()
  zoom = null
  current = r
  review?.opening(r)
  layout()
  position()
  $('name').textContent = atlas.names[r.id]
  $('state').textContent =
    states[r.state] + (followUp ? ' · Revised' : deciding ? ' · Review' : ' · Texture review')
  const compare = r.before && !originalReview
  $('level').textContent = four
    ? 'Watch for'
    : originalReview
      ? 'Possible issue'
      : r.change
        ? r.category === 'gap'
          ? 'Gap repaired'
          : 'Detail restored'
        : labels[r.level]
  $('level').className = r.level
  $('compare').hidden = !compare
  $('static').hidden = !!compare
  $('source').setAttribute(
    'aria-label',
    compare && $('compare').value === 'before' ? 'Before fix' : 'Original sprite'
  )
  $('original-finding').hidden = !compare
  $('original-finding').open = false
  $('prior').textContent = r.before ? r.note : ''
  $('caution').textContent = r.change?.[1] || ''
  $('observation').textContent =
    r.change?.[0] || r.note || 'No texture change stood out against the original sprite in this clip.'
  $('reset').textContent = (r.note ? 'Flagged' : 'Still') + ' frame ' + pad(r.at + 1)
  $('studio').href = './' + urlOf(r)
  document.title = atlas.names[r.id] + ' · ' + states[r.state] + ' · Pantheon'
  history.replaceState(null, '', urlOf(r))
  $('error').textContent = ''
  canvases[1].removeAttribute('data-ready')
  sheet = priorSheet = null
  show(r.at)
  try {
    const [img, old] = await Promise.all([
      review ? review.image(r) : loadImage(imageFor(r)),
      r.before ? loadImage(previousImage(r)) : null
    ])
    if (job !== token) return
    sheet = img
    priorSheet = old
    if (!r.box) {
      const box = bounds(img, r.clip)
      if (old) {
        const prior = bounds(old, { sequence: r.before })
        box.left = Math.min(box.left, prior.left)
        box.right = Math.max(box.right, prior.right)
        box.top = Math.min(box.top, prior.top)
      }
      r.box = box
    }
    layout()
    show(r.at)
    canvases[1].dataset.ready = urlOf(r)
    review?.ready()
    if (resumePlayback && !document.hidden) play()
  } catch {
    if (job === token) $('error').textContent = 'The sprite could not load. Select the clip again to retry.'
  }
}
function move(d) {
  if (!queue.length) return
  const n = queue.indexOf(current)
  openClip(queue[n < 0 ? (d > 0 ? 0 : queue.length - 1) : (n + d + queue.length) % queue.length])
}
function filter() {
  const kind = deciding ? 'all' : $('filter').value,
    s = $('action').value,
    search = norm($('search').value.trim())
  queue = records.filter(
    (r) =>
      (kind === 'all' ||
        (kind === 'flagged' ? r.note : r.level === kind || (r.level === 'clear' && r.category === kind))) &&
      (!s || r.state === s) &&
      (!search || r.lookup.includes(search))
  )
  list.replaceChildren(...queue.map((r) => r.row))
  if (!queue.length) list.append(text('p', 'No matches. Try another filter or fighter.'))
  $('matches').textContent = queue.length + ' ' + (queue.length === 1 ? 'clip' : 'clips')
  list.scrollTop = 0
  position()
}
function route() {
  const linked = records.find((r) => urlOf(r) === location.hash)
  if (review) {
    if (!queue.includes(linked)) {
      $('search').value = ''
      filter()
    }
    openClip(queue.includes(linked) ? linked : review.nextOpen() || queue[0])
    return
  }
  const r = linked || records[0]
  if (!queue.includes(r)) {
    $('filter').value = r.note ? 'flagged' : 'all'
    $('action').value = ''
    $('search').value = ''
    filter()
  }
  openClip(r)
}
function init(report, previous, changes, selectedClips, selectedNotes, lastClips, lastNotes, createReview) {
  records = []
  for (const [id, clips] of Object.entries(atlas.fighters)) {
    for (const state in states) {
      const clip = clips[state]
      const [frame, finding, note, category] = report[state][id] || [clip.still + 1, 'none', '', '']
      const marked = selectedClips[state]?.[id]
      const latest = lastClips[state]?.[id]
      if (followUp && !(four ? latest : marked)) continue
      if (originalReview && finding !== 'possible') continue
      const frozen = batch === 'selected' && !!latest
      const latestPair = (four || !deciding) && !!latest
      const level = marked && !originalReview ? 'clear' : finding
      const row = document.createElement('a')
      const r = {
        id,
        state,
        clip: frozen ? { ...clip, sequence: latest } : clip,
        frozen,
        level,
        note: latestPair ? lastNotes[state][id][1] : note,
        category,
        archive: latestPair ? 'four' : marked ? 'selected' : 'repairs',
        before: latestPair ? latest : marked || previous[state]?.[id],
        change: latestPair ? [lastNotes[state][id][0]] : selectedNotes[state]?.[id] || changes[state]?.[id],
        at: frame - 1,
        row,
        lookup: norm(atlas.names[id] + ' ' + id)
      }
      row.href = urlOf(r)
      row.className = 'row'
      row.append(
        text('span', atlas.names[id]),
        text('span', states[state]),
        text('span', { clear: 'Revised', possible: 'Accepted', none: '—' }[level], 'tag ' + level)
      )
      row.addEventListener('click', (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        openClip(r)
        window.scrollTo(0, 0)
      })
      records.push(r)
    }
  }
  const first = four
    ? ['#shere/walk', '#bunyan/walk', '#beowulf/attack', '#robin/wounded']
    : followUp
      ? ['#robin/walk', '#shere/walk', '#musashi/attack', '#napoleon/walk', '#achilles/walk']
      : [
          '#medusa/walk',
          '#shere/attack',
          '#santa/walk',
          '#nemo/attack',
          '#hades/attack',
          '#robin/damage',
          '#perseus/idle',
          '#perseus/wounded',
          '#santa/damage',
          '#tin/walk'
        ]
  const rank = (r) =>
    ({ clear: 0, possible: 1, none: 2 })[r.level] * 100 +
    (first.includes(urlOf(r)) ? first.indexOf(urlOf(r)) : 50)
  records.sort((a, b) => rank(a) - rank(b) || atlas.names[a.id].localeCompare(atlas.names[b.id]))
  for (const [value, label] of Object.entries({ '': 'All actions', ...states })) {
    if (!value || records.some((r) => r.state === value)) $('action').add(new Option(label, value))
  }
  if (deciding) {
    if (followUp) {
      document.querySelector('.queue .eyebrow').textContent = 'Revised clips'
      $('original-finding').append($('caution'))
      $('helper').textContent = four
        ? 'Tap to zoom. Pause before tapping Fix to flag a specific frame. During playback, Fix marks the whole clip.'
        : 'Tap to zoom. Rate the revised clip on the right to advance.'
    }
    review = createReview({
      followUp,
      markedFrame: four ? () => (playing ? 0 : key + 1) : null,
      records,
      states,
      names: atlas.names,
      urlOf,
      openClip,
      pause,
      filter,
      load: (r) => loadImage(imageFor(r))
    })
  } else {
    const count = (status) =>
      records.filter((r) => r.level === status || (r.level === 'clear' && r.category === status)).length
    const total = count('clear') + count('possible')
    $('totals').textContent = count('clear') + ' revised · ' + count('possible') + ' accepted'
    for (const [value, label] of Object.entries({
      clear: 'Revised',
      detail: 'Detail fixes',
      gap: 'Gap fixes',
      flagged: 'All flagged',
      possible: 'Accepted',
      none: 'No issue',
      all: 'All clips'
    })) {
      const n = value === 'flagged' ? total : value === 'all' ? records.length : count(value)
      $('filter').add(new Option(label + ' (' + n + ')', value))
    }
    $('filter').onchange = $('action').onchange = () => {
      filter()
      if (queue.length && !queue.includes(current)) openClip(queue[0])
    }
  }
  $('search').oninput = filter
  $('compare').onchange = () => {
    $('source').setAttribute('aria-label', $('compare').value === 'before' ? 'Before fix' : 'Original sprite')
    show(key)
  }
  $('play').onclick = () => (playing ? pause() : play())
  $('prev').onclick = () => step(-1)
  $('next').onclick = () => step(1)
  $('speed').onchange = () => {
    if (playing) play()
  }
  $('back').onclick = () => move(-1)
  $('forward').onclick = () => move(1)
  $('reset').onclick = () => {
    pause()
    show(current.at)
  }
  $('tile').onclick = () => {
    zoom = null
    small = !small
    layout()
  }
  for (const canvas of canvases)
    canvas.parentNode.onclick = (e) => {
      const box = canvas.getBoundingClientRect()
      zoom = zoom
        ? null
        : {
            x: ((e.clientX - box.left) * canvas.width) / box.width,
            y: ((e.clientY - box.top) * canvas.height) / box.height
          }
      small = false
      layout()
    }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause()
  })
  window.addEventListener('resize', layout)
  window.addEventListener('hashchange', route)
  document.addEventListener('keydown', (e) => {
    if ($('summary')?.open || e.target.matches('input,select,textarea') || e.altKey || e.metaKey || e.ctrlKey)
      return
    const fn = {
      ArrowLeft: () => step(-1),
      ArrowRight: () => step(1),
      ArrowUp: () => move(-1),
      ArrowDown: () => move(1)
    }[e.key]
    if (fn) {
      e.preventDefault()
      fn()
    }
  })
  filter()
  route()
}
Promise.all([
  data('art/motion.json'),
  data('audit/textures.json'),
  deciding ? {} : data('audit/repairs/clips.json'),
  deciding ? {} : data('audit/repairs/notes.json'),
  data('audit/selected/clips.json'),
  originalReview ? {} : data('audit/selected/notes.json'),
  originalReview ? {} : data('audit/four/clips.json'),
  four || !deciding ? data('audit/four/notes.json') : {},
  data('audit/idles/clips.json'),
  deciding ? import('./possible.js?review=3') : null
])
  .then(([art, report, previous, changes, selectedClips, selectedNotes, lastClips, lastNotes, idles, module]) => {
    // Historical frame numbers and feedback refer to the pre-redraw poses.
    for (const [id, sequence] of Object.entries(idles)) art.fighters[id].idle.sequence = sequence
    atlas = art
    init(report, previous, changes, selectedClips, selectedNotes, lastClips, lastNotes, module?.createReview)
  })
  .catch(() => {
    $('error').textContent = 'Could not read the review. Please reload.'
  })
