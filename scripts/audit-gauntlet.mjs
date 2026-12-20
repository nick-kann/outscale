import {dailyGauntlet,solve} from '../src/gauntlet/gauntlet.js';
for(const [start,count] of [['2027-01-01',365],['2028-01-01',120]]) {
  let runs=0,sweeps=0,maxAttempt=0,allOpen=0;
  for(let i=0;i<count;i++) {
    const day=dailyGauntlet(new Date(Date.parse(start)+86400000*i).toISOString().slice(0,10),process.argv[2]);
    const result=solve(day);
    if(result.best.wins!==3) throw Error(day.date);
    runs+=result.runs;
    sweeps+=result.sweeps;
    maxAttempt=Math.max(maxAttempt,day.attempt);
    allOpen+=Number(result.openings===3);
  }
  console.log({start,count,runs,sweeps,maxAttempt,allOpen});
}
