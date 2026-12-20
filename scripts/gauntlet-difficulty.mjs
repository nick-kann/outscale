import { dailyGauntlet, solve, replay, remaining } from '../src/gauntlet/gauntlet.js';
import assert from 'node:assert/strict';

// Equal probability at each decision, including when the finale is forced.
// The frame strategy prefers the highest visible border tier and breaks ties randomly.
const tier = c => Math.floor((c.price-1)/2);
function measure(day, first) {
  let random=0, frames=0, mass=0, harder=0, frameMass=0;
  const starts=new Set(), harderStarts=new Set();
  const sweepChoices=new Set();
  let forced=0;
  function walk(actions,p,q,forcedFinal=false) {
    const {roster,fights,wins}=replay(day,actions);
    if (fights.length===3) {
      mass+=p;
      frameMass+=q;
      if (wins===3) {
        starts.add(actions[0]);
        sweepChoices.add(forcedFinal);
        random+=p;
        frames+=q;
        if (fights.every((f,i)=>f.raw>=day.bosses[i].target+3)) {
          harder+=p;
          harderStarts.add(actions[0]);
        }
      }
      return;
    }
    const options=[];
    if (roster.length<fights.length+2) {
      day.packs[roster.length].forEach((c,i)=>{
        if (first===undefined || roster.length || i===first) options.push([i,tier(c)]);
      });
    } else {
      const available=roster.map((c,i)=>i).filter(i=>remaining(roster[i],fights));
      for(const i of available) for(const j of available) if(i<j)
        options.push([[i,j],tier(roster[i])+tier(roster[j])]);
    }
    const forcedPair=fights.length===2 && roster.length===4 && options.length===1;
    if (forcedPair) forced+=p;
    const high=Math.max(...options.map(o=>o[1]));
    const ties=options.filter(o=>o[1]===high).length;
    for(const [action,value] of options)
      walk([...actions,action],p/options.length,value===high?q/ties:0,forcedPair);
  }
  walk([],1,1);
  assert.ok(Math.abs(mass-1)<1e-8 && Math.abs(frameMass-1)<1e-8);
  return {random,frames,harder,forced,flexibleSweep:sweepChoices.has(false),open:starts.size,harderOpen:harderStarts.size};
}

for(const date of ['2026-12-17','2026-12-18']) {
  const day=dailyGauntlet(date,'1');
  console.log(date,day.bosses.map(b=>b.name),measure(day));
  day.packs[0].forEach((c,i)=>console.log(c.name,measure(day,i).random));
}

for(const [start,count] of [['2027-01-01',365],['2028-01-01',120]]) {
  const rows=[];
  for(let i=0;i<count;i++) {
    const date=new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10);
    const current=measure(dailyGauntlet(date,'1'));
    const day=dailyGauntlet(date);
    const screened=measure(day);
    assert.ok(screened.open>=2 && screened.random<=0.10);
    assert.ok(Math.abs(solve(day).probability-screened.random)<1e-8);
    const attempt=day.attempt+1;
    rows.push({...current,forced:screened.forced,flexibleSweep:screened.flexibleSweep,screened:screened.random,screenedFrames:screened.frames,attempt});
  }
  const mean=key=>rows.reduce((sum,row)=>sum+row[key],0)/count;
  console.log({start,count,random:mean('random'),frames:mean('frames'),harder:mean('harder'),
    noSweep:rows.filter(r=>!r.harderOpen).length,over20:rows.filter(r=>r.random>.2+1e-8).length,
    forced:mean('forced'),flexibleDays:rows.filter(row=>row.flexibleSweep).length,
    screened:mean('screened'),screenedFrames:mean('screenedFrames'),maxAttempts:Math.max(...rows.map(r=>r.attempt))});
}
