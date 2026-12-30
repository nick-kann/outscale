// Decisions live on this device. Each key belongs to one audited clip, even when
// the reviewer opens a different action link or uses another tab.
const $ = (id) => document.getElementById(id)
const labels = { fix: 'Fix', keep: 'Looks good' }

export function createReview({
  records,
  states,
  names,
  urlOf,
  openClip,
  pause,
  filter,
  load,
  followUp,
  markedFrame
}) {
  const prefix = markedFrame
    ? 'pantheon:four:88fc41f:'
    : followUp
      ? 'pantheon:selected:f08ba0c:'
      : 'pantheon:possible:196fcc6:'
  const keyFor = (r) => prefix + r.id + '/' + r.state
  let active, warmed
  const undo = []
  const summary = $('summary')
  const action = $('action')
  const requested = new URLSearchParams(location.search).get('action')
  if (records.some((r) => r.state === requested)) action.value = requested

  function warn() {
    $('storage-warning').hidden = false
    $('local-note').hidden = true
  }

  function mark(r, value) {
    const [choice, frame] = (value || '').split('@')
    r.frame = markedFrame && choice === 'fix' ? Number(frame) || 0 : 0
    r.choice = Object.hasOwn(labels, choice) ? choice : ''
    const tag = r.row.querySelector('.tag')
    tag.textContent = labels[r.choice] || 'Open'
    tag.className = 'tag ' + (r.choice || 'open')
  }
  function save(r, choice) {
    mark(r, choice)
    try {
      if (choice) localStorage.setItem(keyFor(r), choice)
      else localStorage.removeItem(keyFor(r))
    } catch {
      warn()
    }
  }
  for (const r of records) {
    let choice = ''
    try {
      choice = localStorage.getItem(keyFor(r))
    } catch {
      warn()
    }
    mark(r, choice)
  }
  window.addEventListener('storage', (event) => {
    const r = records.find((r) => keyFor(r) === event.key)
    if (!r) return
    mark(r, event.newValue)
    undo.length = 0
    update()
    if (summary.open) showResults()
  })

  const scope = () => records.filter((r) => !action.value || r.state === action.value)
  function nextOpen(after) {
    const clips = scope()
    const index = clips.indexOf(after)
    for (let step = 1; step <= clips.length; step++) {
      const r = clips[(index + step) % clips.length]
      if (!r.choice && r !== after) return r
    }
  }
  function update(feedback) {
    const done = records.filter((r) => r.choice).length
    const fixes = records.filter((r) => r.choice === 'fix').length
    $('progress').textContent = done + '/' + records.length + ' reviewed'
    $('meter').max = records.length
    $('meter').value = done
    $('fix-count').textContent = fixes
    $('results').disabled = false
    $('undo').disabled = !undo.length
    $('resume').disabled = !nextOpen(active)
    $('resume').textContent = active.choice ? 'Next open ›' : 'Skip ›'
    $('totals').textContent = scope().filter((r) => !r.choice).length + ' left'
    $('decision-status').textContent = active.choice
      ? active.frame
        ? 'Fix · Frame ' + active.frame
        : 'Marked · ' + labels[active.choice]
      : feedback || 'Choose to advance'
    for (const id of ['keep', 'fix']) $(id).setAttribute('aria-pressed', String(active.choice === id))
  }

  function setAction(value) {
    action.value = value
    const url = new URL(location.href)
    if (value) url.searchParams.set('action', value)
    else url.searchParams.delete('action')
    history.replaceState(null, '', url)
    $('search').value = ''
    filter()
  }
  function go(r) {
    if (action.value && action.value !== r.state) setAction('')
    if (!r.row.isConnected) {
      $('search').value = ''
      filter()
    }
    openClip(r)
  }
  action.onchange = () => {
    setAction(action.value)
    go(nextOpen() || scope()[0])
    window.scrollTo(0, 0)
  }
  function decide(choice) {
    if ($('motion').dataset.ready !== urlOf(active) || summary.open) return
    const r = active
    const value = markedFrame && choice === 'fix' ? choice + '@' + markedFrame() : choice
    const previous = markedFrame && r.choice === 'fix' ? r.choice + '@' + r.frame : r.choice
    if (previous !== value) {
      undo.push({ r, previous })
      save(r, value)
    }
    const next = nextOpen(r)
    if (next) {
      go(next)
      update(labels[choice] + ' · ' + names[r.id])
    } else {
      update()
      showResults()
    }
  }
  $('fix').onclick = () => decide('fix')
  $('keep').onclick = () => decide('keep')
  $('undo').onclick = () => {
    const last = undo.pop()
    if (!last) return
    save(last.r, last.previous)
    go(last.r)
    update('Undone')
  }
  $('resume').onclick = () => {
    const next = nextOpen(active)
    if (next) go(next)
  }

  function showResults() {
    pause()
    const fixes = records.filter((r) => r.choice === 'fix')
    const open = records.filter((r) => !r.choice).length
    const done = records.length - open
    const counts =
      done +
      '/' +
      records.length +
      ' reviewed · ' +
      fixes.length +
      ' to fix · ' +
      (done - fixes.length) +
      ' look good · ' +
      open +
      ' unreviewed'
    const lines = [
      markedFrame
        ? 'Pantheon · Four follow-up clips'
        : followUp
          ? 'Pantheon · Revised clips'
          : 'Pantheon · Possible texture issues',
      counts
    ]
    if (fixes.length) {
      lines.push(
        '',
        markedFrame ? 'Marked for fixes' : 'Marked for fixes (Astra’s flagged frames, starting at 1)'
      )
      for (const [state, label] of Object.entries(states)) {
        const group = fixes.filter((r) => r.state === state)
        if (!group.length) continue
        lines.push('', label)
        for (const r of group) {
          const frame = markedFrame ? r.frame : r.at + 1
          lines.push(
            '- ' +
              names[r.id] +
              ' [' +
              r.id +
              '/' +
              r.state +
              '] · ' +
              (frame ? 'frame ' + frame : 'whole clip')
          )
        }
      }
    } else lines.push('', 'No clips marked for fixes.')
    $('summary-title').textContent = open ? 'Review results' : 'Review complete'
    $('summary-count').textContent = counts
    $('report').value = lines.join('\n')
    $('copy-status').textContent = 'Copy your results and paste them into chat.'
    $('copy').textContent = 'Copy results'
    $('continue').textContent = open ? 'Continue review' : 'Back to clips'
    if (!summary.open) summary.showModal()
  }
  $('results').onclick = showResults
  $('continue').onclick = () => {
    summary.close()
    if (!active.choice) return
    const next = nextOpen(active) || records.find((r) => !r.choice)
    if (next) go(next)
  }
  $('close').onclick = () => summary.close()
  $('copy').onclick = async () => {
    const report = $('report')
    try {
      await navigator.clipboard.writeText(report.value)
      $('copy').textContent = 'Copied ✓'
      $('copy-status').textContent = 'Ready to paste into chat.'
    } catch {
      report.focus()
      report.select()
      report.setSelectionRange(0, report.value.length)
      $('copy-status').textContent = 'Press and hold the selected text, then choose Copy.'
    }
  }
  return {
    nextOpen,
    opening(r) {
      active = r
      $('fix').disabled = $('keep').disabled = true
      update()
    },
    image(r) {
      if (warmed?.record === r) return warmed.promise.then((img) => img || load(r))
      return load(r)
    },
    ready() {
      $('fix').disabled = $('keep').disabled = false
      // Decode just the next sheet. Do not retain a whole roster on a phone.
      const next = nextOpen(active)
      if (next && next !== warmed?.record) warmed = { record: next, promise: load(next).catch(() => null) }
    }
  }
}
