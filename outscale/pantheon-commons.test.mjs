import assert from 'node:assert/strict'
import test from 'node:test'
import { createRequire } from 'node:module'
import core from './pantheon/board/core.cjs'

const { Common } = createRequire(import.meta.url)('./pantheon/board/rarities.json')
const { equal, deepEqual } = assert

test('Every Common has a captain path, suggested team and counterplay', () => {
  for (const id of Common) {
    const kit = core.fighterKits[id]
    assert.ok(['Commander', 'Warrior', 'Conqueror'].includes(kit.class), id)
    for (const key of ['awaken', 'ascend', 'plan', 'counter']) assert.ok(kit[key], id + ' ' + key)
  }
})

// Every scenario is mirrored for the second seat. Use legal orders and run
// both the bot forecast and recorded exchange, including subsequent rounds.
for (const seat of [0, 1]) {
  const key = id => seat ? id.startsWith('r-') ? id.slice(2) : 'r-' + id : id
  const tile = label => core.at(seat ? 71 - label.charCodeAt(0) : label.charCodeAt(0) - 65, +label[1] - 1)
  const check = (name, fn) => test('Common captains · ' + name + ' · seat ' + seat, fn)

  function table(captain, pieces, rank = 4, version = core.captainRulesVersion) {
    const decks = [core.starter, core.starter]
    decks[seat] = [captain, ...Common.filter(id => id !== captain).slice(0, 9)]
    let state = core.createMatch(decks, 16, undefined, version)
    state.round = 8
    if (version === core.captainRulesVersion) Object.assign(state.teams[seat], {rank, xp: 3})
    for (const [name, value] of Object.entries(pieces)) {
      const [loc, props] = Array.isArray(value) ? value : [value, {}]
      const id = key(name)
      const u = core.spawn(id, tile(loc), id.startsWith('r-'))
      if (name === captain && version === core.captainRulesVersion) {
        u.rank = rank
        u.hp = core.maxHearts(u)
      }
      state.board[id] = Object.assign(u, props)
      state.teams[+u.foe].played.push(core.baseId(id))
    }
    const unit = name => state.board[key(name)]
    function orders(name) {
      const {board, marks, teams, round, version} = state
      return core.legal(board, unit(name), round, core.boardIndex(board, marks, teams, null, version))
    }
    function play(actions = [], promote = false) {
      const plans = [{orders: {}}, {orders: {}}]
      if (promote) plans[seat].promote = true
      for (const [name, kind, loc, target] of actions) {
        const order = orders(name).find(o => (kind === 'use' ? o.skill : !o.skill && o.kind === kind)
          && (!loc || o.k === tile(loc)) && (!target || o.other === key(target)))
        assert.ok(order, name + ' ' + kind + ' ' + loc)
        plans[+unit(name).foe].orders[key(name)] = order
      }
      const copy = structuredClone(state)
      const fast = core.exchange(state, plans.map((p, s) => core.validate(state, s, p)), false)
      const {scene, next} = core.resolveRound(state, plans)
      deepEqual(state, copy)
      for (const k of Object.keys(fast)) deepEqual(fast[k], scene[k])
      state = next
      return scene
    }
    return {unit, orders, play, get state() {return state}}
  }

  check('Florence and Tin support every round as ordinary recruits, only in new rules', () => {
    for (const version of [core.rulesVersion, core.baseTrialVersion, core.captainRulesVersion]) {
      const p = table('david', {
        tin: ['C3', {ready: false}], nightingale: ['B2', {ready: false}],
        monster: ['B3', {hp: 2}], 'r-robin': 'B5',
      }, 1, version)
      const old = version === core.rulesVersion
      p.play()
      equal(p.unit('monster').hp, old ? 2 : 3)
      p.play([['r-robin', 'hit', 'B3']])
      equal(p.unit('monster')?.hp, old ? undefined : 3)
      if (!old) {
        p.play([['nightingale', 'walk', 'A2'], ['r-robin', 'hit', 'B3']])
        equal(p.unit('monster').hp, 3)
        equal(p.unit('tin').ready, false)
      }
    }
  })

  check('Florence can fight and heal, targeting by HP, progress and upper row before movement', () => {
    const line = {
      nightingale: ['C3', {ready: false}], monster: ['C4', {hp: 2}], mulan: ['C2', {hp: 2}],
      robin: ['D4', {hp: 2}], 'r-monster': 'D3',
    }
    const p = table('nightingale', line, 3)
    const scene = p.play([['nightingale', 'hit', 'D3'], ['robin', 'walk', 'E4']])
    deepEqual(scene.heals, {[key('robin')]: 1})
    equal(scene.shields[key('robin')], 1)
    equal(scene.damage[key('r-monster')], 2)
    equal(p.unit('nightingale').ready, false)
    const q = table('nightingale', {...line, robin: 'D4'}, 3)
    deepEqual(q.play([['nightingale', 'walk', 'B3']]).heals, {[key('mulan')]: 1})
    const r = table('nightingale', line, 3)
    deepEqual(r.play().heals, {[key('monster')]: 1, [key('mulan')]: 1})
    const t = table('nightingale', {...line, nightingale: 'C3'}, 3)
    const charge = t.play([['nightingale', 'use', 'C4']])
    deepEqual(charge.heals, {[key('monster')]: 3})
    equal(charge.shields[key('monster')], 1)
    equal(charge.shields[key('mulan')], undefined)
  })

  check('A moving Florence can keep David alive for two shots. An out-of-range Hold cannot', () => {
    const board = {
      tin: ['C3', {ready: false}], nightingale: ['B2', {ready: false}],
      david: ['B3', {hp: 1}], 'r-robin': 'B5',
    }
    const arrow = ['r-robin', 'hit', 'B3']
    for (const moving of [false, true]) {
      const p = table('mulan', board, 1)
      p.play([['nightingale', 'walk', 'C2'], arrow])
      equal(p.unit('david').hp, 1)
      p.play(moving ? [['nightingale', 'walk', 'D2'], arrow] : [arrow])
      equal(p.unit('david')?.hp, moving ? 1 : undefined)
    }
  })

  check('Public playback hides the target of support during a secret step', () => {
    const p = table('mulan', {tin: 'C3', invisible: 'C4'}, 1)
    const scene = p.play([['invisible', 'use', 'D4']])
    const gifts = viewer => core.sceneFor(scene, viewer).events.filter(e => e.phase === 'support')
    deepEqual(gifts(seat), [{phase: 'support', id: key('tin'), target: key('invisible'), shield: 1}])
    deepEqual(gifts(1 - seat), [])
  })

  check('Tin picks one vulnerable neighbor, then protects the group at IV', () => {
    const line = {tin: 'C3', monster: ['B3', {hp: 2}], mulan: ['D3', {hp: 1}], robin: 'C4'}
    for (const rank of [1, 3, 4]) {
      const p = table('tin', line, rank)
      const scene = p.play()
      equal(scene.shields[key('mulan')], rank === 1 ? 1 : 2)
      equal(scene.shields[key('monster')], rank === 4 ? 2 : undefined)
      equal(scene.shields[key('robin')], rank === 4 ? 2 : undefined)
      const gifts = scene.events.filter(e => e.phase === 'support')
      equal(gifts.length, rank === 4 ? 3 : 1)
      assert.ok(gifts.every(e => e.id === key('tin') && e.shield > 0))
    }
  })

  check('Leonidas covers a column before III. Alexander protects a parallel march two rows away', () => {
    const line = {leonidas: ['C3', {ready: false}], mulan: 'D3', monster: 'C2', robin: 'C5'}
    const p = table('leonidas', line, 2)
    deepEqual(p.play().shields, {[key('monster')]: 1})
    deepEqual(p.play([], true).shields, {[key('monster')]: 1, [key('mulan')]: 1, [key('robin')]: 1})
    for (const kind of ['walk', 'use']) {
      const q = table('alexander', {alexander: 'B3', mulan: 'B5', robin: 'B6'}, 1)
      const scene = q.play([['alexander', kind, 'C3'], ['mulan', 'walk', 'C5'], ['robin', 'walk', 'C6']])
      deepEqual(scene.shields, {[key('mulan')]: kind === 'use' ? 2 : 1})
    }
  })

  check('Napoleon covers a sidestep, Tinker protects an advance without requiring a clash', () => {
    const p = table('napoleon', {napoleon: 'B2', mulan: 'C3', 'r-monster': 'D3'})
    const scene = p.play([['napoleon', 'use', 'C3'], ['mulan', 'walk', 'C4']])
    equal(scene.shields[key('mulan')], 1)
    equal(p.unit('r-monster').hp, 5)
    equal(p.unit('napoleon').ready, true)
    const q = table('tinker', {tinker: ['B2', {ready: false}], mulan: 'C3'}, 3)
    equal(q.play([['mulan', 'walk', 'D3']]).shields[key('mulan')], 1)
    equal(q.unit('mulan').aegis, 0)
  })

  check('IV restores a spent signature even when its next recharge condition is absent', () => {
    for (const id of ['ahab', 'blackbeard', 'david', 'earhart', 'leonidas', 'napoleon', 'nightingale', 'robin', 'tinker']) {
      const p = table(id, {[id]: ['B3', {ready: false}]}, 3)
      p.play([[id, 'walk', 'C3']])
      equal(p.unit(id).ready, false, id)
      p.play([[id, 'walk', 'D3']], true)
      equal(p.unit(id).ready, true, id)
    }
  })

  check('Fresh wounds and adjacency offer two ways to heal without Florence', () => {
    for (const version of [core.rulesVersion, core.baseTrialVersion, core.captainRulesVersion]) {
      const newRules = version !== core.rulesVersion
      const line = {
        toothfairy: ['A1', {ready: false}], bigfoot: ['B4', {ready: false}],
        monster: ['B5', {hp: 4}], mulan: ['F6', {lost: true, hp: 2}], robin: ['D3', {hp: 1}],
      }
      const p = table('alice', line, 1, version)
      p.play()
      equal(p.unit('monster').hp, newRules ? 5 : 4)
      equal(p.unit('mulan').hp, newRules ? 3 : 2)
      equal(p.unit('robin').hp, 1)
      p.play()
      equal(p.unit('monster').hp, newRules ? 6 : 4)
      equal(p.unit('mulan').hp, newRules ? 3 : 2)
    }
    const p = table('mulan', {toothfairy: 'B3', monster: ['C3', {hp: 2, lost: true}], robin: ['B4', {hp: 1, lost: true}]})
    deepEqual(p.play([['toothfairy', 'use', 'C3']]).heals, {[key('monster')]: 2})
    const q = table('mulan', {bigfoot: 'C3', david: ['C4', {hp: 1}], 'r-robin': 'E4'})
    q.play([['r-robin', 'hit', 'C4']])
    equal(q.unit('david'), undefined)
  })

  check('Florence can keep pace behind a screen and refresh Field Dressing while treating a patient', () => {
    const p = table('nightingale', {nightingale: 'B3', monster: ['D3', {hp: 1}]})
    const scene = p.play([['nightingale', 'use', 'D3']])
    equal(scene.shields[key('nightingale')], 1)
    equal(p.unit('nightingale').ready, true)
    equal(p.unit('monster').hp, 4)
    p.play([['nightingale', 'use', 'D3']])
    equal(p.unit('monster').hp, 7)
    for (const loc of ['A3', 'B2', 'E3']) {
      const q = table('nightingale', {nightingale: 'B3', monster: loc}, 1)
      equal(q.play().shields[key('nightingale')], undefined)
    }
  })

  check('Alexander guards shooters, Leonardo guards his row and Einstein links from two tiles', () => {
    const p = table('alexander', {alexander: 'C3', robin: 'C4', 'r-monster': 'E4'}, 1)
    const shot = p.play([['alexander', 'walk', 'D3'], ['robin', 'hit', 'E4']])
    equal(shot.shields[key('robin')], 1)
    equal(shot.damage[key('r-monster')], 2)
    const q = table('leonardo', {leonardo: ['A3', {ready: false}], mulan: 'E3', robin: 'B4'}, 2)
    deepEqual(q.play().shields, {[key('mulan')]: 1})
    deepEqual(q.play([], true).shields, {[key('mulan')]: 2})
    equal(q.unit('leonardo').ready, true)
    for (const version of [core.rulesVersion, core.baseTrialVersion, core.captainRulesVersion]) {
      const t = table('einstein', {einstein: 'C2', robin: 'C4', 'r-monster': 'G4'}, 3, version)
      equal(t.orders('einstein').some(o => o.skill), version !== core.rulesVersion)
      if (version !== core.rulesVersion) equal(t.play([['einstein', 'use']]).damage[key('r-monster')], 2)
    }
  })

  check('Nemo fires from banked armor. Live Mermaid retains Undertow', () => {
    const p = table('nemo', {nemo: ['C3', {aegis: 1}], 'r-monster': 'E3'})
    equal(p.play([['nemo', 'hit']]).damage[key('r-monster')], 5)
    const q = table('mermaid', {mermaid: 'B2', robin: 'D3', 'r-monster': 'F3'}, 1, core.rulesVersion)
    const shot = q.play([['mermaid', 'use', 'D3'], ['robin', 'hit', 'F3']])
    equal(q.unit('robin').k, tile('C3'))
    equal(shot.damage[key('r-monster')], 2)
  })

  check('Mermaid gains one shield in earshot, even with a spent song, in the lab only', () => {
    for (const version of [core.rulesVersion, core.baseTrialVersion, core.captainRulesVersion]) {
      const p = table('david', {
        mermaid: ['C3', {ready: false}], robin: 'E3', alice: 'C1', 'r-robin': 'C5',
      }, 1, version)
      const lab = version !== core.rulesVersion
      const shot = p.play([['r-robin', 'hit', 'C3']])
      equal(shot.blocked[key('mermaid')], lab ? 1 : 0)
      equal(p.unit('mermaid').hp, lab ? 2 : 1)
      equal(shot.events.filter(e => e.phase === 'support' && e.id === key('mermaid')
        && e.target === e.id && e.shield === 1).length, Number(lab))
      equal(p.unit('mermaid').ready, false)
      equal(p.play().shields[key('mermaid')] || 0, lab ? 1 : 0)
      delete p.state.board[key('alice')]
      p.unit('robin').k = tile('F3')
      equal(p.play().shields[key('mermaid')] || 0, 0)
      equal(p.unit('mermaid').aegis, 0)
    }
  })

  check('Mermaid can spend her song on awakening and gets just one fresh charge', () => {
    const p = table('mermaid', {mermaid: 'B3', monster: ['C3', {hp: 1}]}, 2)
    p.play([['mermaid', 'use', 'B3']], true)
    equal(p.unit('monster').hp, 3)
    equal(p.unit('mermaid').ready, true)
    p.play([['mermaid', 'use', 'B3']])
    equal(p.unit('monster').hp, 5)
    equal(p.unit('mermaid').ready, false)
    p.play()
    equal(p.unit('mermaid').ready, false)
    const q = table('mermaid', {mermaid: ['B3', {ready: false}], robin: 'E3'}, 2)
    equal(q.play().shields[key('mermaid')] || 0, 0)
    equal(q.play([], true).shields[key('mermaid')], 1)
    equal(q.unit('mermaid').ready, true)
  })

  check('Siren Song saves wounded allies before combat and heals basic hits again after combat', () => {
    for (const version of [core.baseTrialVersion, core.captainRulesVersion]) {
      const p = table('alice', {
        mermaid: 'C3', robin: ['D3', {hp: 1}], monster: ['C1', {hp: 2}],
        david: ['C6', {hp: 1}], 'r-monster': 'F3', 'r-robin': 'D5',
      }, 1, version)
      const turn = p.play([['mermaid', 'use', 'C3'], ['robin', 'hit', 'F3'], ['r-robin', 'hit', 'D3']])
      equal(p.unit('robin').hp, 2)
      equal(p.unit('monster').hp, 4)
      equal(p.unit('david').hp, 1)
      equal(p.unit('mermaid').ready, false)
      deepEqual(turn.events.filter(e => e.id === key('mermaid') && e.target === key('robin')).map(e => e.heal), [2, 1])
      p.play([['robin', 'hit', 'F3']])
      equal(p.unit('robin').hp, 3)
    }
  })

  check('Siren Song needs a living singer and patient. Blocked shots and abilities earn no healing', () => {
    const p = table('mermaid', {
      mermaid: ['C3', {ready: false}], robin: ['D3', {hp: 1}], 'r-monster': ['F3', {hp: 5, aegis: 3}],
    })
    p.play([['robin', 'hit', 'F3']])
    equal(p.unit('robin').hp, 1)
    p.play([['robin', 'use', 'F3']])
    equal(p.unit('robin').hp, 1)
    for (const target of ['C3','D3']) {
      const q = table('mermaid', {mermaid: ['C3', {hp: 1}], robin: ['D3', {hp: 1}],
        'r-monster': 'F3', 'r-robin': target === 'C3' ? 'C5' : 'D5'})
      const turn = q.play([['robin', 'hit', 'F3'], ['r-robin', 'hit', target]])
      equal(turn.heals[key('robin')], undefined)
    }
  })

  check('Awakening extends Siren Song and Encore needs a damaging basic to reload after ascension', () => {
    const p = table('mermaid', {mermaid: 'B3', monster: ['E3', {hp: 1}], 'r-monster': ['B5', {aegis: 3}]}, 2)
    equal(p.orders('mermaid').some(o => o.skill), false)
    p.play([], true)
    p.play([['mermaid', 'use', 'B3']])
    equal(p.unit('monster').hp, 3)
    p.play([], true)
    equal(p.unit('mermaid').ready, true)
    p.play([['mermaid', 'use', 'B3']])
    equal(p.unit('mermaid').ready, false)
    p.unit('r-monster').aegis = 3
    p.play([['mermaid', 'hit', 'B5']])
    equal(p.unit('mermaid').ready, false)
    p.play([['mermaid', 'hit', 'B5']])
    equal(p.unit('mermaid').ready, true)
  })

  check('Pulley can link a legal basic without extending range or granting a second order', () => {
    for (const version of [core.rulesVersion, core.baseTrialVersion, core.captainRulesVersion]) {
      const p = table('leonardo', {leonardo: 'B2', robin: 'C3', 'r-monster': 'F3', 'r-tin': 'G3'}, 4, version)
      const opts = p.orders('leonardo').filter(o => o.skill)
      equal(opts.some(o => o.other === key('r-tin')), false)
      const fire = opts.find(o => o.other === key('r-monster'))
      if (version === core.rulesVersion) {
        equal(fire, undefined)
        continue
      }
      assert.ok(fire)
      const move = p.orders('robin').find(o => o.kind === 'walk')
      assert.throws(() => core.validate(p.state, seat, {orders: {[key('leonardo')]: fire, [key('robin')]: move}}), /committed|occupied|reserved/i)
      const scene = p.play([['leonardo', 'use', 'C3', 'r-monster']])
      equal(p.unit('robin').k, tile('C2'))
      equal(scene.shields[key('robin')], 2)
      const shots = scene.attacks.filter(a => a.id === key('robin'))
      equal(shots.length, 1)
      equal(shots[0].stage, 0)
      equal(shots[0].amount, version === core.captainRulesVersion ? 3 : 2)
    }
  })

  check('Pulley refreshes once at III and only its linked attack gets the IV bonus', () => {
    const line = {leonardo: 'B2', robin: 'C3', 'r-monster': 'F3'}
    const p = table('leonardo', line, 2)
    p.play([['leonardo', 'use', 'C3', 'r-monster']], true)
    equal(p.unit('leonardo').ready, true)
    p.play([['robin', 'walk', 'C3']])
    const shot = p.play([['leonardo', 'use', 'C3', 'r-monster']])
    equal(shot.damage[key('r-monster')], 2)
    equal(p.unit('leonardo').ready, false)
    p.play()
    equal(p.unit('leonardo').ready, false)
    const q = table('leonardo', line, 4)
    equal(q.play([['robin', 'hit', 'F3']]).damage[key('r-monster')], 2)
    equal(q.play([['leonardo', 'use', 'C3', 'r-monster']]).damage[key('r-monster')], 3)
    equal(q.unit('robin').aegis, 2)
    equal(q.unit('leonardo').ready, true)
  })

  check('The Common support and counter packages work before promotions', () => {
    for (const version of [core.rulesVersion, core.baseTrialVersion]) {
      const trial = version === core.baseTrialVersion
      const play = (board, orders) => {
        const p = table('alice', board, 1, version)
        const scene = p.play(orders)
        return {shield: name => scene.shields[key(name)] || 0, hp: name => p.unit(name)?.hp}
      }
      const band = play({mowgli: 'C3', alexander: 'C4', mulan: 'C5', 'r-monster': 'E3'}, [
        ['alexander', 'walk', 'D4'], ['mulan', 'walk', 'D5'], ['mowgli', 'hit'],
      ])
      equal(band.shield('mulan'), trial ? 1 : 0)
      equal(band.hp('r-monster'), trial ? 5 : 6)
      const counter = play({david: 'C3', earhart: 'C5', 'r-ares': 'E3'}, [
        ['david', 'hit'], ['earhart', 'use'],
      ])
      equal(counter.hp('r-ares'), trial ? 3 : 5)
      const heal = play({toothfairy: 'B3', monster: ['C3', {hp: 2, lost: true}]}, [['toothfairy', 'use']])
      equal(heal.hp('monster'), 4)
      equal(heal.shield('monster'), trial ? 2 : 0)
      const back = play({bigfoot: 'D3', monster: ['D4', {hp: 3}], napoleon: 'B2'}, [['bigfoot', 'use']])
      equal(back.hp('monster'), trial ? 6 : 3)
      equal(back.shield('bigfoot'), trial ? 1 : 0)
      const slide = play({leonardo: 'C2', robin: 'D4'}, [['leonardo', 'use']])
      equal(slide.shield('robin'), trial ? 2 : 0)
      const dust = play({tinker: 'C2', robin: 'D4'}, [['tinker', 'use']])
      equal(dust.shield('robin'), trial ? 1 : 0)
      for (const id of ['wolf', 'lupin', 'ahab']) {
        const result = play({[id]: 'C3', 'r-monster': 'E3'}, [[id, 'use']])
        equal(result.hp('r-monster'), 7 - Number(id === 'ahab') - Number(trial), id)
      }
    }
  })

  check('Ahab and Hook drag a shooter into a trap, a blocked landing prevents the combo', () => {
    const p = table('hook', {hook: 'C4', ahab: 'C5', 'r-monster': 'E4'})
    p.play([['hook', 'use', 'E4']])
    equal(p.unit('r-monster').hp, 4)
    equal(p.unit('r-monster').k, tile('D4'))
    p.play([['hook', 'hit', 'D4']])
    equal(p.unit('hook').ready, true)
    const q = table('ahab', {ahab: ['C4', {ready: false}], 'r-monster': 'E4'})
    q.play([['ahab', 'hit', 'E4']])
    equal(q.unit('r-monster').hp, 3)
    equal(q.unit('ahab').ready, true)
    const r = table('ahab', {ahab: 'C4', mulan: 'D4', 'r-monster': 'E4'})
    r.play([['ahab', 'use', 'E4']])
    equal(r.unit('r-monster').hp, 6)
  })

  check('A missed basic cannot reload Ahab or Hook through passive damage', () => {
    const p = table('ahab', {ahab: ['C3', {ready: false}], hook: 'C4', 'r-monster': 'E3', 'r-beowulf': 'E4'})
    p.play([['ahab', 'hit', 'E3'], ['hook', 'use', 'E4'], ['r-monster', 'walk', 'E2']])
    equal(p.unit('r-beowulf').hp, 6)
    equal(p.unit('r-monster').hp, 7)
    equal(p.unit('ahab').ready, false)
    const q = table('hook', {hook: ['C3', {ready: false}], ahab: 'B4', 'r-gingerbread': 'D3', 'r-beowulf': 'D4'})
    q.play([['hook', 'hit', 'D3'], ['ahab', 'use', 'D4'], ['r-gingerbread', 'use', 'D1']])
    equal(q.unit('r-beowulf').hp, 3)
    equal(q.unit('r-gingerbread').hp, 3)
    equal(q.unit('hook').ready, false)
  })

  check('Aladdin, Alexander, Alice and Beowulf reward different approaches to advancing', () => {
    const p = table('aladdin', {aladdin: 'B3', mulan: 'C3'})
    equal(p.play([['aladdin', 'use', 'D3']]).shields[key('aladdin')], 2)
    equal(p.unit('aladdin').ready, true)
    const q = table('alexander', {alexander: 'C3', mulan: 'C4', 'r-robin': 'F4'})
    const charge = q.play([['alexander', 'walk', 'D3'], ['mulan', 'walk', 'D4'], ['r-robin', 'hit', 'C4']])
    equal(charge.shields[key('alexander')], 2)
    equal(q.unit('mulan').hp, 4)
    equal(q.unit('mulan').aegis, 2)
    q.play()
    equal(q.unit('mulan').aegis, 0)
    const r = table('alice', {alice: 'B3', mulan: 'C3', 'r-robin': 'E3'})
    r.play([['alice', 'use'], ['r-robin', 'hit', 'C3']])
    equal(r.unit('mulan').hp, 5)
    equal(r.play([['alice', 'walk', 'B4']]).shields[key('alice')], 1)
    const s = table('beowulf', {beowulf: 'C4', 'r-monster': 'D4'})
    equal(s.play([['r-monster', 'walk', 'D3']]).shields[key('beowulf')], 1)
    equal(s.unit('r-monster').hp, 5)
    s.play()
    equal(s.unit('r-monster').hp, 5)
  })

  check('Bigfoot rescues the wounded and Billy reloads only on a successful draw', () => {
    const p = table('bigfoot', {bigfoot: 'D2', monster: ['D3', {hp: 2}]})
    equal(p.play([['bigfoot', 'use']]).shields[key('monster')], 1)
    equal(p.unit('monster').hp, 6)
    equal(p.unit('monster').k, tile('C3'))
    const q = table('billy', {billy: 'C3', 'r-robin': 'E3'})
    q.play([['billy', 'use'], ['r-robin', 'hit', 'C3']])
    equal(q.unit('billy').ready, true)
    q.play([['billy', 'use']])
    equal(q.unit('billy').ready, false)
    equal(q.play([['billy', 'hit'], ['r-robin', 'hit']]).damage[key('r-robin')], 4)
  })

  check('Blackbeard punishes clusters while Bunyan cleaves a line', () => {
    const p = table('blackbeard', {blackbeard: ['C2', {ready: false}], 'r-monster': 'E2', 'r-david': 'E3'})
    p.play([['blackbeard', 'hit', 'E2']])
    equal(p.unit('r-david').hp, 2)
    equal(p.unit('blackbeard').ready, true)
    const q = table('bunyan', {bunyan: 'C4', 'r-monster': ['D4', {aegis: 5}], 'r-beowulf': 'E4'})
    q.play([['bunyan', 'hit']])
    equal(q.unit('r-monster').hp, 4)
    equal(q.unit('r-beowulf').hp, 5)
  })

  check('Bunyan swings across the far three tiles at IV, with piercing only on the main hit', () => {
    const line = {bunyan: 'C4', 'r-monster': ['D4', {aegis: 5}],
      'r-beowulf': 'E4', 'r-mulan': 'E3', 'r-ares': ['E5', {aegis: 1}], 'r-billy': 'D3'}
    for (const promote of [false, true]) {
      const p = table('bunyan', line, 3)
      p.play([['bunyan', 'hit', 'D4']], promote)
      equal(p.unit('r-monster').hp, 4)
      equal(p.unit('r-beowulf').hp, promote ? 5 : 7)
      equal(p.unit('r-mulan').hp, promote ? 3 : 5)
      equal(p.unit('r-ares').hp, promote ? 5 : 6)
      equal(p.unit('r-billy').hp, 3)
    }
    const vertical = table('bunyan', {bunyan: 'A4', 'r-monster': 'A3', 'r-beowulf': 'B2',
      'r-ares': 'G1', mulan: 'A2'})
    vertical.play([['bunyan', 'hit', 'A3']])
    equal(vertical.unit('r-beowulf').hp, 5)
    equal(vertical.unit('r-ares').hp, 6)
    equal(vertical.unit('mulan').hp, 5)
  })

  check('Silver Bolt refills once at IV, even if fired on promotion', () => {
    for (const ready of [true, false]) {
      const p = table('helsing', {helsing: ['C3', {ready}], 'r-monster': 'E3'}, 3)
      p.play(ready ? [['helsing', 'use']] : [], true)
      equal(p.unit('helsing').ready, true)
      p.play([['helsing', 'use']])
      equal(p.unit('r-monster').hp, ready ? 3 : 5)
      equal(p.unit('helsing').ready, false)
    }
  })

  check('David leads a Common firing line against costly targets', () => {
    const p = table('david', {david: ['C3', {ready: false}], robin: 'C4', 'r-ares': 'E4'})
    p.play([['robin', 'hit']])
    equal(p.unit('r-ares').hp, 3)
    equal(p.unit('david').ready, true)
    const q = table('david', {david: ['C3', {ready: false}], robin: 'C4', 'r-monster': 'E4'})
    q.play([['robin', 'hit']])
    equal(q.unit('r-monster').hp, 5)
    equal(q.unit('david').ready, false)
  })

  check('Earhart and Einstein support allied fire', () => {
    const p = table('earhart', {earhart: 'C3', robin: 'C4', 'r-david': 'E4', 'r-monster': 'B3'})
    p.play([['earhart', 'use', 'E4'], ['robin', 'hit', 'E4']])
    equal(p.unit('r-david'), undefined)
    equal(p.unit('earhart').ready, true)
    equal(p.play([['earhart', 'hit', 'B3']]).damage[key('r-monster')], 3)
    const q = table('einstein', {einstein: 'C3', robin: 'C4', 'r-monster': 'G4'})
    equal(q.play([['einstein', 'use']]).shields[key('robin')], 1)
    equal(q.unit('r-monster').hp, 5)
    equal(q.unit('einstein').ready, true)
  })

  check('Frost blocks future movement while the Gingerbread Man reloads by advancing', () => {
    const p = table('frost', {frost: 'C2', 'r-monster': 'D2'})
    p.play([['frost', 'walk', 'B2']])
    assert.ok(p.state.marks.some(m => m.kind === 'ice' && m.k === tile('C2')))
    p.play([['frost', 'hit']])
    equal(p.unit('r-monster').frozen, true)
    assert.ok(!p.orders('r-monster').some(o => o.to != null))
    const q = table('gingerbread', {gingerbread: 'C2'})
    equal(q.play([['gingerbread', 'use', 'C4']]).shields[key('gingerbread')], 2)
    equal(q.unit('gingerbread').ready, false)
    q.play([['gingerbread', 'walk', 'D4']])
    equal(q.unit('gingerbread').ready, true)
  })

  check('Hannibal can leap over open ground only on mountain routes, never onto goal', () => {
    const p = table('hannibal', {hannibal: 'C2'})
    equal(p.play([['hannibal', 'use', 'E2']]).shields[key('hannibal')], 1)
    equal(p.unit('hannibal').ready, true)
    assert.ok(!p.orders('hannibal').some(o => o.skill))
    for (const [loc, props] of [['B3', {}], ['B2', {frozen: true}], ['B2', {ready: false}]]) {
      const q = table('hannibal', {hannibal: [loc, props]})
      assert.ok(!q.orders('hannibal').some(o => o.skill))
    }
  })

  check('Helsing and the Horseman hunt wounded fighters', () => {
    const p = table('helsing', {helsing: 'C2', 'r-monster': ['E2', {hp: 6, healed: true}]})
    p.play([['helsing', 'hit']])
    equal(p.unit('r-monster'), undefined)
    const q = table('horseman', {horseman: 'C3', 'r-monster': ['E3', {hp: 6}]})
    q.play([['r-monster', 'walk', 'D3']])
    equal(q.unit('r-monster').hp, 4)
    q.play([['horseman', 'hit']])
    equal(q.unit('r-monster'), undefined)
  })

  check('Houdini can turn home while Invisible Man has a visible round between vanishes', () => {
    const p = table('houdini', {houdini: ['D3', {ready: false}]})
    p.play([['houdini', 'walk', 'E3']])
    equal(p.unit('houdini').ready, true)
    equal(p.unit('houdini').aegis, 2)
    p.play([['houdini', 'use', 'A3']])
    equal(p.play().shields[key('houdini')], 2)
    const q = table('invisible', {invisible: 'B3'})
    q.play([['invisible', 'use', 'C3']])
    equal(q.unit('invisible').aegis, 2)
    equal(q.unit('invisible').ready, false)
    q.play()
    equal(q.unit('invisible').ready, true)
  })

  check('Leonardo protects waiting allies while Leonidas saves one before Ra', () => {
    const p = table('leonardo', {leonardo: 'B4', david: 'C2'})
    equal(p.play([['leonardo', 'use', 'C2']]).shields[key('david')], 2)
    equal(p.unit('leonardo').ready, true)
    const q = table('leonidas', {leonidas: 'C3', david: ['C4', {hp: 1}], ra: 'B4', 'r-robin': 'E4'})
    q.play([['r-robin', 'hit', 'C4']])
    equal(q.unit('david').hp, 1)
    equal(q.unit('leonidas').lastStand, true)
    equal(q.unit('ra').ready, true)
    q.play([['r-robin', 'hit', 'C4']])
    equal(q.unit('ra').ready, false)
    equal(q.unit('david').hp, 3)
    const r = table('leonidas', {leonidas: 'C3', david: ['C4', {hp: 1}], 'r-robin': ['E4', {rank: 3}]})
    r.play([['r-robin', 'hit', 'C4']])
    equal(r.unit('david'), undefined)
    equal(r.unit('leonidas').lastStand, undefined)
  })

  check('Leonidas reads the final incoming damage including David’s giant bonus', () => {
    const p = table('leonidas', {leonidas: 'C3', zeus: ['C4', {hp: 1}], 'r-david': 'E4'})
    p.play([['r-david', 'hit', 'C4']])
    equal(p.unit('zeus').hp, 1)
    equal(p.unit('leonidas').lastStand, true)
    p.play([['r-david', 'hit', 'C4']])
    equal(p.unit('zeus'), undefined)
  })

  check('Lupin shares loot and the Monster repairs after taking a blow', () => {
    const p = table('lupin', {lupin: 'C3', robin: 'C4', 'r-monster': ['D3', {aegis: 4}]})
    p.play([['lupin', 'hit']])
    equal(p.unit('r-monster').hp, 4)
    equal(p.unit('robin').aegis, 2)
    equal(p.unit('lupin').aegis, 2)
    const r = table('monster', {monster: 'C3', robin: 'C4', 'r-robin': 'E4'})
    r.play([['monster', 'use'], ['r-robin', 'hit']])
    equal(r.unit('monster').lost, true)
    equal(r.unit('monster').hp, 11)
    equal(r.unit('monster').ready, true)
  })

  check('Mowgli rewards pack attacks', () => {
    const p = table('mowgli', {mowgli: 'C3', robin: 'C4', 'r-monster': 'E3', 'r-beowulf': 'E4'})
    p.play([['mowgli', 'hit', 'E3'], ['robin', 'hit', 'E4']])
    equal(p.unit('r-monster').hp, 2)
    equal(p.unit('r-beowulf').hp, 4)
  })

  check('Mulan earns Flank on a damaging basic, including on her Ascension turn', () => {
    const p = table('mulan', {mulan: ['C3', {ready: false}], 'r-beowulf': 'D3'}, 3)
    const attack = [['mulan', 'hit', 'D3']]
    equal(p.play(attack).shields[key('mulan')], 2)
    equal(p.unit('mulan').ready, false)
    p.play(attack, true)
    equal(p.unit('mulan').ready, true)
    p.play([['mulan', 'use', 'D4']])
    equal(p.unit('mulan').ready, false)
    p.play()
    equal(p.unit('mulan').ready, false)
    p.play(attack)
    equal(p.unit('mulan').ready, true)
  })

  check('Mulan keeps a saved charge, but promotion and Flank damage grant none', () => {
    const spent = table('mulan', {mulan: ['C3', {ready: false}], 'r-monster': 'D3'}, 3)
    equal(spent.play([], true).shields[key('mulan')], 2)
    equal(spent.unit('mulan').ready, false)
    for (const promote of [false, true]) {
      const p = table('mulan', {mulan: 'C3', 'r-beowulf': 'E3'}, 3)
      if (!promote) p.play([], true)
      equal(p.unit('mulan').ready, true)
      const scene = p.play([['mulan', 'use', 'E3']], promote)
      equal(scene.damage[key('r-beowulf')], 3)
      equal(p.unit('mulan').ready, false)
    }
  })

  check('A fully shielded or canceled Mulan basic cannot refresh Flank', () => {
    for (const shield of [2, 3]) {
      const p = table('mulan', {mulan: ['C3', {ready: false}], 'r-beowulf': ['D3', {aegis: shield}]})
      p.play([['mulan', 'hit', 'D3']])
      equal(p.unit('mulan').ready, shield === 2)
    }
    const q = table('mulan', {mulan: ['C3', {ready: false}], 'r-medusa': 'D3'})
    q.play([['mulan', 'hit', 'D3'], ['r-medusa', 'use', 'C3']])
    equal(q.unit('mulan').ready, false)
  })

  check('Workshop can save a wounded archer. Periscope can bank a Dive for a boosted shot.', () => {
    const workshop = table('leonardo', {
      leonardo: 'B3', santa: 'A3', david: ['D3', {hp: 1}], 'r-robin': 'F3',
    }, 3)
    const guard = workshop.play([['r-robin', 'hit', 'D3']])
    equal(guard.blocked[key('david')], 2)
    equal(workshop.unit('david').hp, 2)
    const periscope = table('nemo', {nemo: 'B2', napoleon: 'A3', 'r-monster': 'D4'})
    periscope.play([['nemo', 'use', 'B4']])
    equal(periscope.unit('nemo').aegis, 2)
    equal(periscope.unit('nemo').ready, false)
    const hit = periscope.play([['nemo', 'hit', 'D4']])
    equal(hit.damage[key('r-monster')], 5)
    equal(periscope.unit('nemo').ready, true)
  })

  check('Mulan can Flank around a goal guard. Medusa can cancel the crossing before movement.', () => {
    const line = {mulan: 'F3', tin: 'F4', 'r-medusa': 'G3'}
    const dash = ['mulan', 'use', 'G2']
    const win = table('mulan', line).play([dash])
    equal(win.winner, seat)
    equal(win.crossings[0].id, key('mulan'))
    const p = table('mulan', line)
    const stop = p.play([dash, ['r-medusa', 'use', 'F3']])
    equal(stop.crossings.length, 0)
    equal(p.unit('mulan').k, tile('F3'))
    equal(p.unit('mulan').ready, false)
    equal(p.unit('r-medusa').ready, false)
  })

  check('Broadside hits through the first enemy and Sleep Dust interrupts a shot but allows a signature', () => {
    const line = {blackbeard: 'C3', 'r-monster': 'D3', 'r-tin': ['F3', {ready: false}]}
    const blast = table('robin', line).play([['blackbeard', 'use', 'D3']])
    equal(blast.damage[key('r-monster')], 2)
    equal(blast.damage[key('r-tin')], 2)
    const duel = {sandman: 'C3', 'r-helsing': 'E3'}
    const dust = ['sandman', 'use', 'E3']
    const p = table('robin', duel)
    p.play([dust, ['r-helsing', 'hit', 'C3']])
    equal(p.unit('sandman').hp, 4)
    const q = table('robin', duel)
    q.play([dust, ['r-helsing', 'use', 'C3']])
    equal(q.unit('sandman').hp, 2)
    equal(q.unit('r-helsing').sleep, true)
  })

  check('The Mummy must Hold to freeze. Musashi needs a lone opponent.', () => {
    const p = table('mummy', {mummy: 'C3', 'r-monster': 'D3'})
    p.play([['r-monster', 'hit']])
    equal(p.unit('mummy').hp, 9)
    equal(p.unit('r-monster').frozen, true)
    p.play([['mummy', 'hit']])
    equal(p.unit('r-monster').frozen, false)
    const q = table('musashi', {musashi: 'C3', 'r-monster': 'D3'})
    equal(q.play([['musashi', 'hit']]).shields[key('musashi')], 2)
    equal(q.unit('r-monster').hp, 2)
    const r = table('musashi', {musashi: 'C3', 'r-monster': 'D3', 'r-david': 'C4'})
    r.play([['musashi', 'hit', 'D3']])
    equal(r.unit('r-monster').hp, 4)
  })

  check('Napoleon shoots harder during a retreat and Nemo can dive after firing', () => {
    const p = table('napoleon', {napoleon: ['C3', {ready: false}], robin: 'C4', 'r-monster': 'E3'})
    const shot = p.play([['robin', 'walk', 'B4'], ['napoleon', 'hit']])
    equal(shot.shields[key('robin')], 1)
    equal(p.unit('r-monster').hp, 3)
    equal(p.unit('napoleon').ready, true)
    const q = table('nemo', {nemo: 'B3', 'r-monster': 'D4'})
    q.play([['nemo', 'use', 'B4']])
    equal(q.unit('nemo').ready, false)
    equal(q.unit('nemo').aegis, 2)
    q.play([['nemo', 'hit']])
    equal(q.unit('nemo').ready, true)
  })

  check('Nightingale maintains a field hospital, the Pig builds a moving screen', () => {
    const p = table('nightingale', {nightingale: ['C3', {ready: false, hp: 4}], robin: ['C4', {hp: 1}]})
    equal(p.play().shields[key('robin')], 1)
    equal(p.unit('nightingale').ready, true)
    equal(p.unit('nightingale').hp, 6)
    equal(p.unit('robin').hp, 2)
    const q = table('pigs', {pigs: ['C3', {ready: false}], david: 'B3', 'r-robin': 'E3'})
    q.play([['pigs', 'walk', 'C4']])
    equal(q.state.marks.find(m => m.kind === 'cover').k, tile('C3'))
    assert.ok(!q.orders('r-robin').some(o => o.victim === key('david')))
    equal(q.play().shields[key('pigs')], 2)
    assert.ok(q.orders('r-robin').some(o => o.victim === key('david')))
  })

  check('Piper needs a perfect lure and Puss needs a bigger opponent', () => {
    const p = table('piper', {piper: ['B3', {ready: false}], 'r-monster': 'E3'}, 2)
    p.play([], true)
    equal(p.unit('piper').ready, true)
    p.play([['piper', 'use', 'C3']], true)
    equal(p.unit('r-monster').hp, 5)
    equal(p.unit('piper').ready, true)
    const q = table('piper', {piper: 'B3', 'r-monster': 'F3'})
    q.play([['piper', 'use', 'C3']])
    equal(q.unit('r-monster').hp, 7)
    equal(q.unit('piper').ready, false)
    const r = table('puss', {puss: ['C3', {hp: 3}], 'r-monster': 'D3'})
    equal(r.play([['puss', 'hit']]).shields[key('puss')], 2)
    equal(r.unit('puss').hp, 5)
  })

  check('Robin needs an actual knockout. Sandman can put the survivor to sleep.', () => {
    const p = table('robin', {robin: ['C3', {ready: false}], 'r-monster': ['F3', {aegis: 6, hp: 6}]})
    p.play([['robin', 'hit']])
    equal(p.unit('r-monster').hp, 3)
    equal(p.unit('robin').ready, false)
    p.play([['robin', 'hit']])
    equal(p.unit('robin').ready, true)
    const q = table('sandman', {sandman: 'C3', 'r-monster': 'D3'})
    q.play([['sandman', 'hit']])
    equal(q.unit('r-monster').hp, 4)
    equal(q.unit('r-monster').sleep, true)
    q.play([['r-monster', 'hit']])
    equal(q.unit('sandman').hp, 8)
    equal(q.unit('r-monster').sleep, false)
  })

  check('Shere Khan loses his bite against a pair. Spartacus rallies after an enemy falls.', () => {
    const p = table('shere', {shere: 'C3', 'r-monster': 'D3'})
    p.play([['shere', 'hit']])
    equal(p.unit('r-monster').hp, 1)
    const q = table('shere', {shere: 'C3', 'r-monster': 'D3', 'r-beowulf': 'E4'})
    q.play([['shere', 'hit']])
    equal(q.unit('r-monster').hp, 4)
    const r = table('spartacus', {spartacus: ['C3', {ready: false, lost: true}], robin: ['C4', {hp: 2}], 'r-david': 'D3'})
    equal(r.play([['spartacus', 'hit']]).shields[key('spartacus')], 2)
    equal(r.unit('robin').hp, 3)
    equal(r.unit('spartacus').ready, true)
  })

  check('Tin repairs armor. Tinker protects a blocked runner. Tooth Fairy heals survivors.', () => {
    const p = table('tin', {tin: 'C3', david: 'B3', 'r-robin': 'E3'})
    for (let round = 0; round < 2; round++) {
      equal(p.play([['r-robin', 'hit', 'C3']]).shields[key('david')], 2)
      equal(p.unit('tin').ready, true)
      equal(p.unit('tin').hp, 11)
    }
    const q = table('tinker', {tinker: 'B3', david: 'C3', 'r-beowulf': 'E3'})
    const clash = q.play([['tinker', 'use'], ['david', 'walk', 'D3'], ['r-beowulf', 'walk', 'D3']])
    equal(clash.shields[key('david')], 2)
    equal(q.unit('david').aegis, 5)
    equal(q.unit('tinker').ready, true)
    const r = table('toothfairy', {toothfairy: ['B4', {ready: false}], david: ['C3', {lost: true}], 'r-monster': 'D3'})
    r.play([['r-monster', 'hit']])
    equal(r.unit('david').lost, true)
    equal(r.unit('david').hp, 3)
    equal(r.unit('toothfairy').ready, true)
  })

  check('Tortoise recharges by waiting, Wolf strips shields, Zorro suppresses a slash', () => {
    const p = table('tortoise', {tortoise: ['B3', {ready: false, hp: 4}]})
    p.play()
    equal(p.unit('tortoise').hp, 6)
    equal(p.unit('tortoise').ready, true)
    equal(p.play([['tortoise', 'walk', 'C3']]).shields[key('tortoise')], 1)
    const q = table('wolf', {wolf: ['C3', {ready: false}], 'r-monster': ['D3', {aegis: 5}]}, 3)
    q.play([['wolf', 'hit']], true)
    equal(q.unit('r-monster').hp, 7)
    equal(q.unit('wolf').ready, true)
    q.unit('r-monster').aegis = 3
    q.play([['wolf', 'use']])
    equal(q.unit('r-monster').hp, 4)
    const r = table('zorro', {zorro: 'C3', 'r-bunyan': 'D3'})
    r.play([['zorro', 'hit'], ['r-bunyan', 'use']])
    equal(r.unit('r-bunyan').hp, 1)
    equal(r.unit('zorro').hp, 8)
  })
}
