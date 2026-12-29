import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { cards, presets } from './pantheon/cards.js';
import {
  createMatch, initial, seats, placements, orders, reveal, resolve, formation,
  basicTarget, deal, randomStream,
} from './pantheon/duel.js';
import { choose, equilibrium } from './pantheon/general.js';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const rows = section => section.split('\n').filter(r => r.startsWith('|')).slice(2)
  .map(r => r.split('|').slice(1, -1).map(s => s.trim()));

test('the frozen sheet, roster identities and three presets agree', () => {
  const sheet = rows(read('pantheon/pantheon-1.md').split('## Round')[0]);
  const roster = Object.values(JSON.parse(read('roster-v8.json'))).flat();
  assert.equal(sheet.length, 17);
  assert.equal(new Set(presets.flatMap(p => p.deck)).size, 17);
  for (const p of presets) deal(p.deck, randomStream(4));
  for (const [name, key, gain, hp, atk, cost] of sheet) {
    const id = key.slice(1, -1), c = cards[id];
    assert.deepEqual([c.gain,c.hp,c.atk,c.cost], [+gain,+hp,+atk,+cost || 0], name);
    assert.equal(roster.find(r => r.id === id).name, name);
    assert.ok(existsSync(new URL('art/sprites/' + id + '.png', import.meta.url)));
  }
});

// Transcribed public locks. Compare each outcome with the original referee's
// ledger, not with output generated from the implementation under test.
const duels = [
  [
    'athena:CF / leonidas:CF / / leonidas',
    'athena:CR mulan:CF / wukong:CR / athena:mulan mulan:leonidas /',
    'mulan:LR medusa:CF / leonidas:LR tin:CF / medusa:leonidas / wukong',
    'david:LF / athena:LF / david:athena mulan:athena / athena:tin',
    'hercules:CF / nightingale:LR / athena:mulan / wukong',
    '/ wukong:RR / david:wukong /',
  ], [
    'leonidas:CF / wukong:CF / leonidas /',
    'wukong:CR / mulan:CR / / mulan:leonidas',
    'wukong:LR werewolf:CF / mulan:LR ra:CR / wukong / wukong',
    'werewolf:CR tin:CF / reaper:LF / /',
    'tin:LR athena:LF / odin:CF / athena:werewolf /',
    'tin:CF / ra:RR / / mulan:athena odin:CR',
    'werewolf:RR / / /',
  ], [
    'reaper:CF / david:CF / / david:reaper',
    'ra:CR / david:CR athena:CF / /',
    'reaper:RR odin:CF / athena:RR medusa:CF / odin:CF / medusa:reaper david:odin',
    'ra:LR nightingale:RF / medusa:LR hercules:LF / nightingale:ra /',
    'reaper:LF mulan:CR / blackbeard:RF / reaper:medusa mulan:hercules / blackbeard:L',
    '/ blackbeard:RR / /',
    'mulan:LR / / / blackbeard:L',
  ], [
    'tin:CF / tin:CF / /',
    'robin:CR / athena:CR / robin:tin / athena:tin',
    'tin:LR leonidas:CF / tin:RR medusa:CF / leonidas / medusa:robin',
    'leonidas:RR werewolf:CF / medusa:LR mulan:CF / robin:medusa / athena:medusa mulan:werewolf',
    'werewolf:RR athena:CF / mulan:LR blackbeard:CF / athena:werewolf / blackbeard:C',
    'werewolf:CF / blackbeard:RR / robin:mulan / athena:blackbeard',
    'robin:RR / / /',
  ], [
    'mulan:CF / leonidas:CF / mulan:leonidas / leonidas',
    'mulan:CR reaper:CF / wukong:CR / /',
    'reaper:LR odin:CF / wukong:LR robin:CR / odin:CF / wukong',
    'odin:LF ra:CF / robin:RR athena:CR / / robin:mulan',
    'odin:CR wukong:LF / wukong:RF tin:CF / odin:CR / wukong',
    'odin:RR / athena:LF / wukong / athena:robin',
    '/ / /',
  ], [
    'mulan:CF / reaper:CF / mulan:reaper /',
    'mulan:CR david:CF / reaper:CR nightingale:CF / david:reaper / reaper:mulan',
    'david:CR blackbeard:CF / ra:CR / blackbeard:C /',
    'robin:LR / wukong:LR / david:ra / wukong',
    'tin:LF / wukong:RR mulan:LR / robin:wukong / mulan:tin',
    '/ / / wukong',
  ],
];
const ledger = read('pantheon/playtests/presets-v1.md').split(/^## Game \d /m).slice(1);
duels.forEach((turns, i) => test('refereed preset game ' + (i + 1), () => {
  const lineup = [[0,1],[1,2],[2,0]][i % 3].map(p => presets[p].deck[0]);
  let board = initial(i < 3 ? lineup : lineup.reverse());
  const expected = rows(ledger[i]);
  assert.equal(expected.length, turns.length);
  for (const [r, line] of turns.entries()) {
    const plans = line.split('/').map(side => side.trim().split(' ').filter(Boolean));
    const ctx = 'round ' + (r + 1);
    for (const s of seats) {
      const hand = r < 5 ? [plans[s].at(-1).split(':')[0]] : [];
      assert.ok(placements(board, s, hand).some(p => p.join() === plans[s].join()), ctx);
    }
    const shown = reveal(board, plans.slice(0, 2));
    const casts = plans.slice(2);
    for (const s of seats) assert.ok(orders(shown,s).some(p => p.slice().sort().join() === casts[s].slice().sort().join()), ctx);
    board = resolve(shown, casts);
    const reversed = resolve({ ...shown, teams: shown.teams.slice().reverse() }, casts.slice().reverse());
    assert.deepEqual(reversed.teams.slice().reverse(), board.teams);
    assert.equal(reversed.winner, board.winner === null ? null : 1 - board.winner);
    for (const s of seats) {
      const team = board.teams[s];
      const actual = team.units.map(u => cards[u.id].name.replace(' Hood','').replace(' Woodman','') +
        ' ' + u.hp + (u.atk > cards[u.id].atk ? '★' : '')).sort();
      const want = expected[r][3+s];
      assert.deepEqual(actual, want === '—' ? [] : want.split(', ').sort(), ctx);
      const e = +expected[r][5].split(' / ')[s];
      assert.equal(team.energy, Math.min(6, e + (r >= 4 && board.stage !== 'end' ? 3 : 0)), ctx);
    }
  }
  assert.equal(board.winner, i ? 1 : 0);
}));

function position(a, b, round = 5) {
  const state = initial(['odin','david']);
  state.stage = 'order';
  state.round = round;
  state.teams = [a,b].map((group,s) => {
    const t = formation(state.teams[s], group.map(([id,pos]) => id + ':' + pos));
    t.energy = 6;
    t.units.forEach((u,i) => { u.hp = group[i][2] ?? u.hp; });
    return t;
  });
  return state;
}
const hp = (state, s, id) => state.teams[s].units.find(u => u.id === id)?.hp ?? 0;

test('private captain deals, rejected locks and bot decisions independent of hidden inputs', () => {
  const [a,b,c] = presets.map(p => p.deck);
  assert.throws(() => createMatch([[...a.slice(1),a[1]],b],0));
  const m = createMatch([a,b],3);
  assert.throws(() => m.privateRecord());
  const v = m.view(0);
  assert.equal(v.hand.length,3);
  assert.equal(v.hand[0],'david');
  assert.deepEqual(v,createMatch([a,[b[0],...c.slice(1)]],3).view(0));
  assert.throws(() => m.lock(1,1,'place',['zeus:CF']));
  assert.throws(() => m.lock(0,1,'place',['david:LF']));
  assert.equal(m.lock(1,1,'place',['leonidas:CF']), null);
  assert.throws(() => m.lock(1,1,'place',['leonidas:CF']));
  assert.deepEqual(m.view(0),v);
  assert.deepEqual(m.history(),[]);
  assert.deepEqual(choose(v,3),choose(m.view(0),3));
  m.lock(0,1,'place',['david:CF']);
  assert.throws(() => m.lock(0,1,'place',[]));
  assert.throws(() => m.lock(0,1,'order',['david:leonidas']));
  const before = m.view(0);
  m.lock(1,1,'order',['leonidas']);
  assert.deepEqual(before,m.view(0));
  assert.deepEqual(choose(before,10),choose(m.view(0),10));
  m.lock(0,1,'order',[]);
  assert.deepEqual(m.view(0).hand.slice(0,2),v.hand.slice(1));
});

test('cell ties, rear exposure, empty clone targets and resting skills', () => {
  const b = position([['wukong','CF'],['robin','CR']],[['tin','LR'],['athena','RF',6]],3);
  const [w,robin] = b.teams[0].units, foes = b.teams[1].units;
  assert.equal(basicTarget(w,foes,3).id,'tin');
  assert.equal(basicTarget(w,foes,4).id,'athena');
  assert.ok(!orders(b,0).some(p => p.length === 2));
  const after = resolve(b,[['robin:athena'],[]]);
  assert.equal(after.teams[0].units.find(u => u.id === 'robin').ready,5);
  const single = position([['wukong','CF']],[['robin','CR']]);
  assert.deepEqual(orders(single,0),[[]]);
});

test('round two center pair targets the right Leonidas before Aegis absorbs three', () => {
  const state = position([['leonidas','CF'],['werewolf','CR']],[['athena','LF',6],['leonidas','RF']],2);
  const [ours, theirs] = state.teams.map(t => t.units);
  for (const u of ours) assert.equal(basicTarget(u,theirs,2),theirs[1]);
  for (const u of theirs) assert.equal(basicTarget(u,ours,2),ours[0]);
  const after = resolve(state,[[],['athena:leonidas']]);
  assert.equal(hp(after,0,'leonidas'),3);
  assert.equal(hp(after,0,'werewolf'),7);
  assert.equal(hp(after,1,'leonidas'),6);
  assert.equal(hp(after,1,'athena'),6);
});

test('seal prevents direct and piercing damage without interrupting lightning', () => {
  const b = position([['zeus','CF']],[['tin','LF'],['buddha','RF'],['robin','CF',3]]);
  const result = resolve(b,[['zeus:tin:R'],['buddha:robin:ally']]);
  assert.equal(hp(result,1,'robin'),3);
  assert.equal(hp(result,1,'tin'),6);
  assert.equal(hp(result,1,'buddha'),7);
  const sealed = position([['reaper','CF']],[['buddha','LF'],['robin','CR',2]]);
  assert.equal(hp(resolve(sealed,[['reaper:robin'],['buddha:robin:ally']]),1,'robin'),2);
});

test('Tin resists piercing first and the largest shield wins', () => {
  const b = position([['reaper','LF'],['wukong','RF']],[['tin','LF',3],['athena','RF']]);
  assert.equal(hp(resolve(b,[['reaper:tin','wukong'],['athena:tin']]),1,'tin'),0);
  const guard = position([['hercules','LF']],[['leonidas','LF'],['athena','LR']]);
  assert.equal(hp(resolve(guard,[['hercules'],['leonidas','athena:leonidas']]),1,'leonidas'),5);
});

test('healing keeps locked executions legal, marks land after Odin falls', () => {
  const b = position([['reaper','LF'],['david','LR']],[['wukong','RF',2],['nightingale','LF'],['athena','LR']]);
  const out = resolve(b,[['david:wukong','reaper:wukong'],['nightingale:wukong','athena:wukong']]);
  assert.equal(hp(out,1,'wukong'),2);
  const mark = position([['odin','CF',1],['tin','LR']],[['buddha','CF']]);
  const next = resolve(mark,[['odin:RF'],[]]);
  assert.equal(next.teams[0].mark,'RF');
  const moved = reveal(next,[[],['buddha:RF']]);
  assert.equal(hp(resolve(moved,[[],[]]),1,'buddha'),0);
});

test('early wipes, double KO, pulses, immediate win and round nine draw', () => {
  const duel = (a,b,r) => resolve(position([['odin','LF',a]],[['mulan','RF',b]],r),[[],[]]);
  assert.equal(duel(2,2,4).winner,null);
  assert.equal(duel(2,2,5).winner,-1);
  assert.equal(duel(3,2,7).winner,0);
  assert.equal(duel(3,3,7).winner,-1);
  assert.equal(duel(5,4,8).winner,0);
  assert.equal(duel(5,5,9).winner,-1);
});

test('regret matching mixes counters and rejects a dominated action', () => {
  const {mix} = equilibrium([[1,-1],[-1,1],[-3,-3]]);
  assert.ok(Math.abs(mix[0]-.5) < .02 && mix[2] === 0);
});

test('General plays every pairing from both seats with reproducible locks', () => {
  for (let i=0;i<6;i++) {
    const decks = [presets[i%3].deck, presets[(i+(i<3?1:2))%3].deck];
    const m = createMatch(decks, i), replay = createMatch(decks, i);
    const hands = [[], []];
    while (m.view(0).state.stage !== 'end') {
      const {state} = m.view(0);
      for (const s of seats) {
        if (state.stage === 'place') hands[s].push(m.view(s).hand);
        const plan = choose(m.view(s),state.round*16+s);
        m.lock(s,state.round,state.stage,plan);
        replay.lock(s,state.round,state.stage,plan);
      }
      assert.deepEqual(m.view(0),replay.view(0));
    }
    assert.ok(m.view(0).state.round <= 9);
    assert.deepEqual(m.history(),replay.history());
    const record = m.privateRecord();
    assert.deepEqual(record.deals,replay.privateRecord().deals);
    for (const s of seats) {
      assert.equal(record.deals[s][0],decks[s][0]);
      // The hand animation uses the last visible card, never the hidden deal.
      assert.deepEqual(hands[s][0],record.deals[s].slice(0,3));
      for (const [r, hand] of hands[s].entries()) {
        if (r >= 1 && r < 5) {
          assert.equal(hand.at(-1), record.deals[s][r+2]);
          assert.deepEqual(hand.slice(0,2), hands[s][r-1].filter(id => hand.includes(id)));
        }
        if (r >= 5) assert.equal(hand.length,2);
      }
      assert.ok(!m.view(s).state.teams[s].played.includes(record.deals[s][7]));
    }
  }
});

test('unknown hand probabilities stay fixed even if one deal is much worse', () => {
  // Each action column is a separate forced reply. The first row wins on average,
  // the second would win if the opponent could choose its own deal.
  const {mix,value} = equilibrium([[10,-4],[1,1]],48,2);
  assert.deepEqual(mix,[1,0]);
  assert.equal(value,3);
});

test('suppression spares the skill and a sealed caster keeps its mark', () => {
  const state = position([['hercules','CF']],[['medusa','CF']]);
  assert.equal(hp(resolve(state,[['hercules'],['medusa:hercules']]),1,'medusa'),4);
  const both = position([['buddha','LF']],[['buddha','LF']]);
  const sealed = resolve(both,[['buddha:buddha'],['buddha:buddha']]);
  for (const s of seats) assert.equal(hp(sealed,s,'buddha'),8);
  const delayed = position([['odin','LF']],[['buddha','LF']]);
  const marked = resolve(delayed,[['odin:LF'],['buddha:odin']]);
  assert.equal(hp(resolve(reveal(marked,[[],[]]),[[],[]]),1,'buddha'),2);
  const wiped = position([['odin','CF',1]],[['buddha','CF']],4);
  assert.equal(resolve(wiped,[['odin:CF'],[]]).teams[0].mark,null);
});

test('Ra pays only at 4 HP or higher, preserves cooldown and never adds another attack', () => {
  for (const id of ['nightingale','tin']) {
    const state = position([['robin','CR',1],['ra','CF']],[['robin','CF',4],[id,'CR']]);
    state.teams[0].sun = 'robin';
    const result = resolve(state,[['robin:robin'],['robin:robin']]);
    const revived = id === 'nightingale';
    assert.equal(hp(result,0,'robin'),revived ? 3 : 0);
    if (revived) assert.equal(result.teams[0].units.find(u=>u.id==='robin').ready,7);
    assert.equal(hp(result,0,'ra'),revived ? 1 : 3);
    assert.equal(hp(result,1,id),cards[id].hp);
  }
});
