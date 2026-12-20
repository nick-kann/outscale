import { hashSeed } from '../shared/game.js';
import { v16Catalog, draftStats, lineupRankLabel } from '../team-draft/team.js';

export const version = '2';
export const stats = draftStats('16');
const stages = [
  [
    ['391-kingpin','Kingpin',[0,2,3],'Ambush','−3 Defense unless one fighter has 5+ Tactics.',3,5,2,'#ffad41'],
    ['370-joker','Joker',[1,3,4],'Laughing gas','−3 Speed unless one fighter has 5+ Utility.',4,5,1,'#97ee63'],
    ['60-bane','Bane',[0,1,2],'Venom rush','−3 Power unless one fighter has 4+ Speed.',1,4,0,'#4ce0bc'],
  ],[
    ['423-magneto','Magneto',[1,4,3],'Magnetic field','−3 Speed if either fighter has 5+ Tech.',5,5,1,'#e183ff',true],
    ['414-loki','Loki',[0,3,4],'Mirror image','−3 Tactics unless one fighter has 5+ Utility.',4,5,3,'#9bde52'],
    ['216-deathstroke','Deathstroke',[1,2,3],'Dead aim','−3 Defense unless one fighter has 5+ Speed.',1,5,2,'#ff8749'],
  ],[
    ['680-ultron','Ultron',[0,2,5],'Adamantium shell','−3 Power unless combined Tech reaches 7.',5,7,0,'#ff535f',false,true],
    ['204-darkseid','Darkseid',[0,2,4],'Omega beams','−3 Utility unless combined Defense reaches 9.',2,9,4,'#ff6943',false,true],
    ['655-thanos','Thanos',[0,3,2],'Infinity crush','−3 Power unless combined Tactics reaches 9.',3,9,0,'#b296ff',false,true],
  ],
].map((rows,i) => rows.map(([id,name,tests,title,rule,check,limit,hit,color,invert=false,combined=false]) =>
  ({id,name,tests,title,rule,check,limit,hit,color,invert,combined,target:[24,30,37][i]})));

const passives = [
  ['Heavy hitter','+3 points with a faster partner.',1],
  ['Slipstream','+3 points with a stronger partner (Power).',0],
  ['Bodyguard','+3 points with a less durable partner (Defense).',2],
  ['Field command','+3 points with a higher Power partner.',0],
  ['Wild card','+3 points with a more tactical partner.',3],
  ['Overclock','+3 points with a faster partner.',1],
];
const specials = {
  '70-batman':['Prep time','+2 Tactics after sitting out a fight.'],
  '332-hulk':['Rage','+2 Power after a defeat.'],
  '149-captain-america':['Leadership','+1 Defense for the duo.'],
  '717-wolverine':['Regeneration','Can fight three times.'],
};
const heroes = v16Catalog.map(card => {
  const [ability,text,compare] = specials[card.id] || passives[card.stats.indexOf(Math.max(...card.stats))];
  return {...card,ability,text,compare,stamina:ability==='Regeneration'?3:2};
});

export function usesSpent(card, fights) {
  return fights.filter(fight => fight.duo.includes(card)).length;
}

export function remaining(card, fights, spent = usesSpent(card, fights)) {
  const rest = card.restForFinale;
  const reserve = rest && fights.length >= 4 && !fights[rest - 1].duo.includes(card);
  return card.stamina + Number(Boolean(reserve)) - spent;
}

export function fight(boss, duo, fights) {
  const sums = stats.map((_,i)=>duo[0].stats[i]+duo[1].stats[i]);
  const effects = [];
  let bonus = 0;
  duo.forEach((card,i)=>{
    const {ability,compare} = card;
    const last = fights.at(-1);
    if (compare !== undefined) {
      const diff = duo[1-i].stats[compare]-card.stats[compare];
      if (ability==='Bodyguard' ? diff>=0 : diff<=0) return;
      bonus+=3;
    } else if (ability==='Leadership') sums[2]++;
    else if (ability==='Rage' && last && !last.win) sums[0]+=2;
    else if (ability==='Prep time' && last && !last.duo.includes(card) && last.roster.includes(card)) sums[3]+=2;
    else return;
    effects.push(card.name+' · '+ability+' '+(compare!==undefined?'+3':card.text));
  });
  const value = boss.combined ? sums[boss.check] : Math.max(...duo.map(c=>c.stats[boss.check]));
  const hit = (value>=boss.limit)===boss.invert;
  if (hit) sums[boss.hit]=Math.max(0,sums[boss.hit]-3);
  effects.push(boss.title+(hit?' −3 '+stats[boss.hit]:' avoided'));
  const values = boss.tests.map(i=>sums[i]);
  const raw = values.reduce((a,b)=>a+b)+2*Math.min(...values)+bonus;
  const score = Math.max(0,Math.min(15,12+Math.floor((raw-boss.target)/2)));
  return {duo,values,effects,raw,score,win:score>=12};
}

export function summary(fights) {
  return {wins:fights.filter(f=>f.win).length,total:fights.reduce((n,f)=>n+f.score,0)};
}

// Replaying the committed actions also validates saved runs.
export function replay(day, actions) {
  const roster=[], fights=[];
  for (const action of actions) {
    if (fights.length===3) throw Error('Run finished');
    if (roster.length<fights.length+2) {
      if (![0,1,2].includes(action)) throw Error('Invalid pick');
      roster.push(day.packs[roster.length][action]);
    } else {
      if (!Array.isArray(action)||action.length!==2||action[0]===action[1]) throw Error('Invalid duo');
      const duo=action.map(i=>Number.isInteger(i)&&roster[i]);
      if (!duo.every(c=>c&&remaining(c,fights)>0)) throw Error('Unavailable');
      fights.push({...fight(day.bosses[fights.length],duo,fights),roster:[...roster]});
    }
  }
  return {roster,fights,...summary(fights)};
}

// Each win outranks the entire possible score range of 0–45.
const runScore = ({ wins, total }) => 46 * wins + total;

function enumerate(day, screening, scores) {
  let best, runs=0, sweeps=0, probability=0;
  const openings=new Set();
  function visit(actions, weight) {
    const state=replay(day,actions);
    const {roster,fights,wins,total}=state;
    // A loss rules out a sweep. Only the full results solver needs those branches.
    if (screening && wins<fights.length) return;
    if (wins===3) {
      sweeps++;
      openings.add(actions[0]);
      probability+=weight;
    }
    if (fights.length===3) {
      runs++;
      if (scores) {
        const score = runScore(state);
        scores.set(score, (scores.get(score) ?? 0) + 1);
      }
      if (!best||wins>best.wins||(wins===best.wins&&total>best.total)) best=state;
    } else if (roster.length<fights.length+2) {
      for(let i=0;i<3;i++) visit([...actions,i],weight/3);
    } else {
      const pairs=[];
      for(let i=0;i<roster.length;i++) for(let j=i+1;j<roster.length;j++)
        if (remaining(roster[i],fights)&&remaining(roster[j],fights)) pairs.push([i,j]);
      // A forced finale carries all of its parent's probability.
      for (const pair of pairs) visit([...actions,pair],weight/pairs.length);
    }
  }
  visit([],1);
  return {best,runs,sweeps,probability,openings:openings.size};
}

export function solve(day) {
  const scores = new Map();
  return { ...enumerate(day, false, scores), scores: [...scores] };
}

export function gauntletRankLabel({ scores }, result) {
  return lineupRankLabel({ benchmark: { threePhaseScores: scores } }, runScore(result));
}

export function generate(date, attempt) {
  // V2 screens the same candidate stream so only the acceptance rule changes.
  let seed=hashSeed('gauntlet/1/'+date+'/'+attempt);
  const pick = array => {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return array[Math.floor(seed/4294967296*array.length)];
  };
  const bosses=stages.map(pick);
  const used=new Set(bosses.map(b=>b.name));
  const packs=[[2,4],[3,5],[4,6],[6,7]].map(([min,max])=>{
    const pack=[];
    while(pack.length<3) {
      const card=pick(heroes.filter(c=>c.price>=min&&c.price<=max&&!used.has(c.name)));
      used.add(card.name);
      pack.push(card);
    }
    return pack;
  });
  return {date,attempt,bosses,packs};
}

export function dailyGauntlet(date, rules=version) {
  if (rules!=='1' && rules!==version) throw Error('Unknown Gauntlet version');
  for(let i=0;;i++) {
    const day=generate(date,i);
    const legacy=rules==='1';
    const {sweeps,runs,openings,probability}=enumerate(day,!legacy);
    if (openings>=2 && (legacy ? sweeps/runs<=0.32 : probability<=0.10)) return day;
  }
}
