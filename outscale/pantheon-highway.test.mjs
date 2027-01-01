import assert from 'node:assert/strict'
import test from 'node:test'
import core from './pantheon/board/core.cjs'

for (const seat of [0, 1]) {
  const id = name => seat ? name.startsWith('r-') ? name.slice(2) : 'r-' + name : name
  const tile = loc => core.at(seat ? 71 - loc.charCodeAt(0) : loc.charCodeAt(0) - 65, +loc[1] - 1)
  const check = (name, fn) => test(name + ' · seat ' + seat, fn)

  function table(pieces, version = core.baseTrialVersion) {
    let state = core.createMatch([core.starter, core.starter], 16, undefined, version)
    state.round = 5
    for (const [name, location] of Object.entries(pieces)) {
      const key = id(name)
      state.board[key] = core.spawn(key, tile(location), key.startsWith('r-'))
    }
    const unit = name => state.board[id(name)]
    function mark(kind, owner, ...locations) {
      for (const loc of locations) state.marks.push({kind, id: id(owner), foe: id(owner).startsWith('r-'), k: tile(loc)})
    }
    function orders(name) {
      const {board, round, marks, teams, version} = state
      return core.legal(board, unit(name), round, core.boardIndex(board, marks, teams, null, version))
    }
    function play(...actions) {
      const plans = [{orders: {}}, {orders: {}}]
      for (const [name, kind, loc, part] of actions) {
        const order = orders(name).find(o => !o.skill && o.kind === kind && o.k === tile(loc) && (!part || o.part === part))
        assert.ok(order, [name, kind, loc, part].join(' '))
        plans[+unit(name).foe].orders[id(name)] = order
      }
      const before = structuredClone(state)
      const fast = core.exchange(state, plans.map((p, s) => core.validate(state, s, p)), false)
      const {scene, next} = core.resolveRound(state, plans)
      assert.deepEqual(state, before)
      for (const k of Object.keys(fast)) assert.deepEqual(fast[k], scene[k])
      state = next
      return scene
    }
    return {play, mark, unit, orders, get marks() {return state.marks}}
  }

  check('Ice Highway opens behind Jack and carries even a rival over a trap', () => {
    const p = table({frost: 'C3', 'r-david': 'E3'})
    p.play(['frost', 'walk', 'D3'])
    p.play(['frost', 'walk', 'D4'])
    p.mark('ice', 'frost', 'C3')
    const scene = p.play(['r-david', 'walk', 'D3'])
    assert.equal(p.unit('r-david').k, tile('B3'))
    assert.equal(p.unit('r-david').frozen, true)
    assert.deepEqual(scene.steps.filter(s => s.phase === 'slide').map(s => s.to), [tile('C3'), tile('B3')])
    assert.equal(p.marks.filter(m => m.kind === 'highway').length, 2)
  })

  check('Slides respect occupied exits, walls, contested routes and goals', () => {
    for (const blocker of ['fighter', 'wall', 'goal']) {
      const p = table(blocker === 'fighter' ? {robin: 'B2', 'r-david': 'E2'} : {robin: 'B2'})
      p.mark('highway', 'frost', 'C2', 'D2', 'E2', 'F2')
      if (blocker === 'wall') p.mark('wall', 'r-pigs', 'E2')
      p.play(['robin', 'walk', 'C2'])
      assert.equal(p.unit('robin').k, tile(blocker === 'goal' ? 'F2' : 'D2'))
      if (blocker === 'goal') assert.equal(p.play(['robin', 'walk', 'G2']).winner, seat)
    }
    const p = table({robin: 'B2', 'r-david': 'F2'})
    p.mark('highway', 'frost', 'C2', 'E2')
    p.play(['robin', 'walk', 'C2'], ['r-david', 'walk', 'E2'])
    assert.equal(p.unit('robin').k, tile('C2'))
    assert.equal(p.unit('r-david').k, tile('E2'))
  })

  check('Spare Parts uses two allied graves and turns a basic into a long shot', () => {
    const p = table({monster: 'B2', 'r-hercules': 'G2'}, core.captainRulesVersion)
    p.mark('grave', 'robin', 'C2')
    p.mark('grave', 'thor', 'D2')
    p.play(['monster', 'walk', 'C2'])
    const scene = p.play(['monster', 'walk', 'D2'])
    const u = p.unit('monster')
    assert.equal(u.eyes, id('robin'))
    assert.equal(u.arms, id('thor'))
    assert.equal(scene.events.find(e => e.phase === 'graft').donor, id('thor'))
    assert.equal(p.marks.length, 0)
    assert.equal(core.basicPower(u, tile('E2')), 3)
    p.play(['monster', 'hit', 'G2'])
    assert.equal(p.unit('r-hercules').hp, 3)
  })

  check('Choose one part, never overwrite a slot or reuse a donor', () => {
    const p = table({monster: 'B2'})
    p.mark('grave', 'zeus', 'C2')
    assert.deepEqual(p.orders('monster').filter(o => o.to === tile('C2')).map(o => o.part), ['arms', 'eyes'])
    p.play(['monster', 'walk', 'C2', 'arms'])
    p.mark('grave', 'zeus', 'D2')
    p.mark('grave', 'hercules', 'D2')
    p.mark('grave', 'r-robin', 'D2')
    p.play(['monster', 'walk', 'D2'])
    const u = p.unit('monster')
    assert.equal(u.arms, id('zeus'))
    assert.equal(u.eyes, undefined)
    assert.equal(p.marks.length, 3)
    assert.equal(core.basicPower(u, tile('E2')), 3)
  })

  check('A rival can deny collection by occupying the grave until the Monster leaves reach', () => {
    const p = table({monster: 'B2', 'r-david': 'D2'})
    p.mark('grave', 'robin', 'D2')
    p.play()
    assert.equal(p.unit('monster').eyes, undefined)
    p.play(['r-david', 'walk', 'E2'], ['monster', 'walk', 'A2'])
    assert.equal(p.unit('monster').eyes, undefined)
    p.play(['monster', 'walk', 'B2'])
    assert.equal(p.unit('monster').eyes, id('robin'))
  })

  check('Live rules keep original Frost and Monster', () => {
    const p = table({frost: 'B2', monster: 'B3'}, core.rulesVersion)
    p.mark('grave', 'robin', 'C3')
    p.play(['frost', 'walk', 'C2'], ['monster', 'walk', 'C3'])
    assert.equal(p.marks.length, 1)
    assert.equal(p.marks[0].kind, 'grave')
    assert.equal(p.unit('monster').eyes, undefined)
  })
}
