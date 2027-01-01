import assert from 'node:assert/strict';
import test from 'node:test';
import c from './pantheon/board/core.cjs';

// Use actual planning and validation in both orientations, never synthetic
// hit lists. A bot forecast must match the recorded round without mutation.
function position(seat, captain, rank, version = c.captainRulesVersion) {
  const decks = [c.starter, c.starter];
  decks[seat] = [captain, ...c.starter.filter(id => id !== captain).slice(0, 9)];
  let state = c.createMatch(decks, 14, undefined, version);
  state.round = 9;
  if (version === c.captainRulesVersion) state.teams[seat].rank = rank;
  const tile = (x, y) => c.at(seat ? 6 - x : x, y);
  const plans = () => [{orders: {}}, {orders: {}}];
  let actions = plans();
  function place(id, x, y, hp, side = seat) {
    const u = c.spawn(id, tile(x, y), side, hp);
    if (side === seat && id === captain && version === c.captainRulesVersion) u.rank = rank;
    state.board[u.id] = u;
    state.teams[side].played.push(id);
    return u;
  }
  const foe = (id, x, y, hp) => place(id, x, y, hp, 1 - seat);
  function options(u, aim = []) {
    const {board, marks, teams, round, map, version} = state;
    const index = c.boardIndex(board, marks, teams, c.eventAt(map, round), version);
    return c.legal(board, board[u.id], round, index, undefined, aim);
  }
  function order(u, where, aim) {
    const o = options(u, aim).find(where);
    assert.ok(o, 'Missing order for ' + u.id + ' matching ' + where);
    actions[+u.foe].orders[u.id] = o;
    return o;
  }
  const step = (u, x, y) => order(u, o => !o.skill && o.to === tile(x, y));
  const hit = (u, v) => order(u, o => !o.skill && o.victim === v.id);
  function play(promote = false) {
    if (promote) actions[seat].promote = true;
    const before = structuredClone(state);
    const forecast = c.exchange(state, actions.map((p, s) => c.validate(state, s, p)), false);
    const {scene, next} = c.resolveRound(state, actions);
    assert.deepEqual(state, before);
    assert.deepEqual(forecast.final, next.board);
    assert.deepEqual(forecast.marks, next.marks);
    assert.deepEqual(forecast.winner, next.winner);
    actions = plans();
    state = next;
    return scene;
  }
  return {place, foe, tile, options, order, step, hit, play,
    now: u => state.board[u.id], get state() {return state;}, get actions() {return actions;}};
}

for (const seat of [0, 1]) {
  test('Base trial replaces Last Hour while v12 keeps it · seat ' + seat, () => {
    for (const version of [c.rulesVersion, c.baseTrialVersion]) {
      const p = position(seat, 'zeus', 1, version);
      const grim = p.place('reaper', 2, 3);
      const victim = p.foe('odin', 4, 3, 1);
      const legacy = version === c.rulesVersion;
      assert.equal(p.options(grim).some(o => o.skill), legacy);
      p.hit(grim, victim);
      p.play();
      assert.equal(p.now(grim).souls, legacy ? undefined : 1);
    }
  });

  test('A tied crossing grants no souls and a simultaneous wipe cannot heal Reaper · seat ' + seat, () => {
    const p = position(seat, 'reaper', 3);
    const grim = p.place('reaper', 2, 3, 1);
    const runner = p.place('odin', 5, 4);
    const rival = p.foe('odin', 1, 1);
    const victim = p.foe('zeus', 4, 3, 1);
    p.step(runner, 6, 4);
    p.step(rival, 0, 1);
    p.play();
    assert.equal(p.now(grim).souls, undefined);
    p.hit(grim, victim);
    p.hit(victim, grim);
    p.play();
    assert.equal(p.now(grim), undefined);
    assert.equal(p.now(victim), undefined);
  });

  test('Opposing sentences fire from one snapshot · seat ' + seat, () => {
    const p = position(seat, 'reaper', 4);
    const grim = p.place('reaper', 1, 3, 4);
    const rival = p.foe('reaper', 5, 3, 4);
    rival.rank = 4;
    for (const actor of [grim, rival]) {
      actor.souls = actor.bonus = 1;
      p.order(actor, o => o.kind === 'sentence');
    }
    p.play();
    p.play();
    assert.equal(p.now(grim), undefined);
    assert.equal(p.now(rival), undefined);
  });

  test('Reaper harvests both teams once after rescues, heals beyond the cap and loses Last Hour · seat ' + seat, () => {
    const p = position(seat, 'reaper', 3);
    const grim = p.place('reaper', 2, 3, 3);
    const ally = p.place('david', 1, 1, 1);
    const enemy = p.foe('david', 4, 3, 1);
    const killer = p.foe('buddha', 2, 1);
    grim.souls = grim.bonus = 2;
    assert.equal(p.options(grim).some(o => o.skill), false);
    p.hit(killer, ally);
    p.hit(grim, enemy);
    p.play();
    assert.equal(p.now(grim).hp, 5);
    assert.equal(p.now(grim).souls, 3);
    assert.equal(c.basicPower(p.now(grim), p.tile(4, 3)), 7);
    assert.equal(c.basicPower(p.now(grim), p.tile(3, 3)), 6);
    const again = p.foe('david', 4, 3, 1);
    again.revived = true;
    p.hit(grim, again);
    p.play();
    assert.equal(p.now(grim).hp, 5);
    const rescued = p.foe('zeus', 4, 3, 1);
    p.foe('ra', 5, 3);
    p.hit(grim, rescued);
    p.play();
    assert.equal(p.now(rescued).hp, 3);
    assert.equal(p.now(grim).hp, 5);
  });

  test('Death Sentence locks global damage and splits it after Move · seat ' + seat, () => {
    const p = position(seat, 'reaper', 4);
    const grim = p.place('reaper', 1, 3);
    grim.souls = grim.bonus = 3;
    const target = p.foe('buddha', 5, 3);
    const escort = p.foe('zeus', 4, 4);
    const guard = p.foe('odin', 4, 3);
    p.order(grim, o => o.kind === 'sentence' && o.victim === target.id).amount = 999;
    p.play();
    assert.equal(p.now(grim).souls, 0);
    assert.equal(p.now(grim).bonus, 0);
    assert.equal(p.now(grim).ready, false);
    assert.equal(p.now(target).hp, 8);
    assert.equal(p.state.marks[0].amount, 8);
    p.step(escort, 5, 4);
    p.play();
    assert.deepEqual([target, escort, guard].map(v => p.now(v).hp), [4, 3, 4]);
    assert.ok(!p.state.marks.some(m => m.kind === 'sentence'));
    assert.equal(p.options(grim).some(o => o.skill), false);
  });

  test('Death Sentence observes reveal, rescue cancellation and last cast limits · seat ' + seat, () => {
    const p = position(seat, 'reaper', 3);
    const grim = p.place('reaper', 1, 3);
    grim.souls = grim.bonus = 1;
    const ally = p.place('buddha', 4, 3);
    const target = p.foe('zeus', 5, 3, 1);
    p.foe('ra', 5, 4);
    p.state.teams[seat].xp = 3;
    assert.equal(p.options(grim).some(o => o.skill), false);
    p.play(true);
    assert.equal(p.now(grim).rank, 4);
    p.state.round = 20;
    assert.equal(p.options(grim).some(o => o.skill), false);
    p.state.round = 19;
    p.order(grim, o => o.kind === 'sentence' && o.victim === target.id);
    p.hit(ally, target);
    p.play();
    assert.equal(p.now(target).hp, 3);
    assert.equal(p.now(grim).souls, 0);
    assert.equal(p.now(grim).ready, false);
    assert.ok(!p.state.marks.some(m => m.kind === 'sentence'));
  });

  test('Zeus locks a friendly bridge, stops at a dodge and can hit a fourth enemy · seat ' + seat, () => {
    for (const dodge of [false, true]) {
      const p = position(seat, 'zeus', 4);
      const zeus = p.place('zeus', 1, 3);
      const bridge = p.place('buddha', 4, 3);
      const victims = [p.foe('buddha', 3, 3), p.foe('invisible', 5, 3), p.foe('odin', 5, 4), p.foe('ra', 5, 5)];
      const bolt = p.order(zeus, o => o.skill && o.victim === victims[0].id && o.other === bridge.id);
      assert.deepEqual(bolt.hits.map(h => h.amount), [4, 3, 2, 1]);
      if (dodge) p.order(victims[1], o => o.skill && o.to === p.tile(6, 3));
      p.play();
      assert.deepEqual(victims.map(t => t.hp - p.now(t).hp), dodge ? [4, 0, 0, 0] : [4, 3, 2, 1]);
      assert.equal(p.now(bridge).hp, bridge.hp);
    }
  });

  test('Static needs actual HP loss and picks one weak neighbor · seat ' + seat, () => {
    for (const shield of [0, 4]) {
      const p = position(seat, 'zeus', 3);
      const zeus = p.place('zeus', 1, 3);
      zeus.ready = false;
      const victim = p.foe('buddha', 3, 3);
      victim.aegis = shield;
      const weak = p.foe('odin', 4, 4, 2);
      const strong = p.foe('ra', 3, 4);
      p.hit(zeus, victim);
      p.play();
      assert.equal(p.now(weak).hp, shield ? 2 : 1);
      assert.equal(p.now(strong).hp, strong.hp);
    }
  });

  test('Gungnir marks the locked column and its cross hits the intersection once · seat ' + seat, () => {
    for (const rank of [1, 4]) {
      const p = position(seat, 'odin', rank);
      const odin = p.place('odin', 2, 3);
      const victim = p.foe('buddha', 4, 3);
      const line = p.foe('zeus', 4, 4);
      const row = p.foe('wukong', 5, 3);
      p.order(odin, o => o.skill && o.victim === victim.id && o.column === c.X(victim.k));
      p.play();
      assert.equal(p.now(victim).hp, 5);
      p.now(victim).aegis = 5;
      p.play();
      assert.deepEqual([victim, line, row].map(t => p.now(t).hp), [3, 3, rank === 4 ? 4 : 6]);
    }
  });

  test('Two Ravens respects primary priority, point blank, validation and Ash Storm · seat ' + seat, () => {
    for (const aim of ['open', 'blocked', 'miss']) {
      const p = position(seat, 'odin', 3);
      const odin = p.place('odin', 2, 3);
      odin.ready = false;
      const a = p.foe('buddha', 5, 3);
      const b = p.foe('wukong', 3, 4);
      const primary = p.tile(4, 3), second = p.tile(aim === 'blocked' ? 3 : 2, aim === 'blocked' ? 3 : 4);
      p.state.map = 'strand';
      p.state.round = 8;
      assert.ok(!p.options(odin, [primary]).some(o => o.tileShot));
      p.state.round++;
      const shot = p.order(odin, o => o.tileShot && o.second === second, [primary]);
      const forged = {orders: {[odin.id]: {...shot, second: a.k}}};
      assert.throws(() => c.validate(p.state, seat, forged), /Illegal order/);
      if (aim !== 'miss') p.step(a, 4, 3);
      if (aim === 'blocked') p.step(b, 3, 3);
      else p.step(b, 2, 4);
      p.play();
      // An occupied backup between Odin and the first tile blocks the primary.
      assert.equal(p.now(a).hp, aim === 'open' ? a.hp - 3 : a.hp);
      assert.equal(p.now(b).hp, aim === 'open' ? b.hp : b.hp - 2);
    }
  });

  test('Wukong flank, contested landing and successful jump · seat ' + seat, () => {
    for (const jump of ['none', 'success', 'clash']) {
      const p = position(seat, 'wukong', jump === 'none' ? 1 : 4);
      const monkey = p.place('wukong', 2, 3);
      const victim = p.foe('buddha', 3, 3);
      const rival = p.foe('wukong', 4, 2);
      rival.rank = 4;
      const k = p.tile(3, 2);
      p.order(monkey, o => o.kind === 'clones' && o.k === k && o.second === p.tile(3, 4) && (o.to === k) === (jump !== 'none'));
      if (jump === 'clash') p.order(rival, o => o.kind === 'clones' && o.to === k && o.second == null);
      p.play();
      assert.equal(p.now(victim).hp, jump === 'clash' ? 6 : 4);
      assert.equal(p.now(monkey).k, jump === 'success' ? k : monkey.k);
      assert.equal(Object.keys(p.state.board).length, 3);
      assert.equal(p.state.marks.length, 0);
    }
  });

  test('Wukong afterimage uses final neighbors and a successful ordinary step · seat ' + seat, () => {
    for (const clash of [false, true]) {
      const p = position(seat, 'wukong', 3);
      const monkey = p.place('wukong', 2, 3);
      const victim = p.foe('buddha', 2, 2);
      const other = p.foe('wukong', 4, 3);
      p.step(monkey, 3, 3);
      if (clash) p.step(other, 3, 3);
      p.play();
      assert.equal(p.now(victim).hp, clash ? 8 : 7);
    }
  });

  test('Ascension restores exactly one spent charge, even when spent on the purchase round · seat ' + seat, () => {
    for (const id of ['ra', 'zeus', 'odin', 'wukong']) {
      const p = position(seat, id, 3);
      const actor = p.place(id, 2, 3);
      p.state.teams[seat].xp = 3;
      p.foe('buddha', 4, 3);
      if (id === 'ra') actor.ready = false;
      else p.order(actor, o => o.skill);
      p.play(true);
      assert.equal(p.now(actor).ready, true);
      if (id !== 'ra') {
        p.order(actor, o => o.skill);
        p.play();
        assert.equal(p.now(actor).ready, false);
      }
    }
  });

  test('Ra checks clear lanes, priority and group rescue in one window · seat ' + seat, () => {
    for (const rank of [1, 4]) for (const cover of [false, true]) {
      const p = position(seat, 'ra', rank);
      const ra = p.place('ra', 1, 3);
      const far = p.place('zeus', 5, 3, 1);
      const near = p.place('odin', 1, 4, 1);
      const a = p.foe('mulan', 5, 2);
      const b = p.foe('buddha', 2, 4);
      if (cover) p.state.marks.push({kind: 'cover', k: p.tile(3, 3), life: 1});
      p.hit(a, far);
      p.hit(b, near);
      p.play();
      assert.equal(p.now(ra).ready, false);
      assert.equal(p.now(far)?.hp, cover ? undefined : 3);
      assert.equal(p.now(near)?.hp, cover || rank === 4 ? 3 : undefined);
    }
  });

  test('Opposing Sunrises cancel a shared tile and preserve uncontested rescues · seat ' + seat, () => {
    for (const rank of [1, 4]) {
      const p = position(seat, 'ra', rank);
      const ra = p.place('ra', 1, 3);
      const rival = p.foe('ra', 4, 3);
      const killer = p.place('spartacus', 2, 3, 1);
      const victim = p.foe('zeus', 3, 3, 1);
      p.state.marks.push({kind: 'trap', id: c.spawn('tesla', 0, rival.foe).id, foe: rival.foe, k: victim.k});
      p.order(killer, o => o.skill && o.victim === victim.id);
      const other = rank === 4 && p.place('odin', 1, 4, 1);
      if (other) p.hit(p.foe('buddha', 2, 4), other);
      const scene = p.play();
      assert.ok(scene.events.some(e => e.phase === 'trap' && e.target === killer.id));
      assert.equal(p.now(killer), undefined);
      assert.equal(p.now(victim), undefined);
      assert.equal(p.now(rival).ready, true);
      assert.equal(p.now(ra).ready, !other);
      assert.deepEqual(scene.saved, other ? [other.id] : []);
      if (other) assert.equal(p.now(other).hp, 3);
    }
  });

  test('Sunlight heals only nearby teammates spending a charge · seat ' + seat, () => {
    const p = position(seat, 'ra', 3);
    const ra = p.place('ra', 1, 3, 3);
    ra.ready = false;
    const close = p.place('buddha', 1, 4, 5);
    const far = p.place('zeus', 5, 3, 3);
    const foe = p.foe('odin', 5, 4);
    p.order(close, o => o.kind === 'palm');
    p.order(far, o => o.skill && o.victim === foe.id);
    p.play();
    assert.deepEqual([ra, close, far].map(t => p.now(t).hp), [3, 6, 3]);
  });

  test('Ra has one rescue window, even when ascending · seat ' + seat, () => {
    const p = position(seat, 'ra', 3);
    const ra = p.place('ra', 1, 3);
    ra.ready = false;
    p.state.teams[seat].xp = 3;
    const near = p.place('zeus', 1, 4, 1);
    const far = p.place('odin', 5, 3, 1);
    const melee = p.foe('buddha', 2, 4);
    const shots = p.foe('zeus', 5, 5);
    p.hit(melee, near);
    p.hit(shots, far);
    p.play(true);
    assert.equal(p.now(ra).ready, false);
    assert.equal(p.now(near).hp, 3);
    assert.equal(p.now(far), undefined);
  });

  test('Palm reads a neighboring Hold while Meditation carries one round of shields · seat ' + seat, () => {
    const p = position(seat, 'buddha', 4);
    const buddha = p.place('buddha', 2, 3);
    const ally = p.place('odin', 2, 4);
    const rival = p.foe('odin', 5, 3);
    const runner = p.foe('wukong', 5, 4);
    p.order(buddha, o => o.kind === 'palm');
    p.play();
    assert.equal(p.now(ally).aegis, 2);
    p.play();
    assert.equal(p.now(ally).aegis, 2);
    assert.equal(p.now(buddha).aegis, 2);
    p.step(runner, 4, 4);
    p.step(ally, 3, 4);
    p.step(buddha, 3, 3);
    const scene = p.play();
    assert.equal(p.now(rival).hp, rival.hp - 1);
    assert.equal(p.now(runner).hp, runner.hp - 1);
    assert.equal(scene.shields[ally.id], 2);
    assert.equal(scene.shields[buddha.id], 2);
    assert.equal(p.now(ally).aegis, 0);
  });
}
