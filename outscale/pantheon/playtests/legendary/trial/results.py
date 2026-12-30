import json, sys, math, csv
from pathlib import Path
from collections import Counter,defaultdict
six='hercules athena hermes heimdall ares hades'.split()
myth='zeus wukong buddha odin reaper ra'.split()
def load(name):
 t=defaultdict(Counter);m=defaultdict(Counter)
 n=0
 for i in range(4):
  data=json.loads(Path(f'raw/{name}.{i}.json').read_text())
  n+=data['games']
  for key,v in data['table'].items():t[key].update(v)
  for key,v in data['moments'].items():m[key].update(v)
 print(name,n,'games')
 return t,m
def rate(v):
 return round(100*(v['w']+.5*v['d'])/v['n'],2)
def use(v):
 return round(v['used']*100/max(1,v['field']),2)
def by(t):
 return sorted(t,key=lambda k:rate(t[k]),reverse=True)
def save(t,name):
 with open(name+'.csv','w') as f:
  w=csv.writer(f,lineterminator='\n');w.writerow(['group','games','wins','draws','points_per_100','mean_rounds','fielded','spent'])
  for k in by(t):
   v=t[k]
   w.writerow([k,v['n'],v['w'],v['d'],rate(v),round(v['r']/v['n'],2),v['field'],v['used']])
def delta(v):
 n=v['deals'];avg=v['sum']/n
 se=math.sqrt(max(0,v['sq']-n*avg*avg)/(n*(n-1)))
 return round(100*avg,2),round(196*se,2)
def top(t):
 pairs={k:v for k,v in t.items() if '+' in k}
 for i in six+['all']:
  keys=[k for k in by(pairs) if i in k.split('+') or i=='all' and not set(k.split('+')).intersection(six)]
  print(i,' '.join(f"{k} {rate(t[k])}/{t[k]['used']}" for k in keys[:5]))
 print('pair n',len(pairs),'zero joint',sum(v['used']==0 for v in pairs.values()))
 return pairs
if __name__=='__main__':
 for mode in sys.argv[1:]:
  t,m=load(mode)
  save(t,mode)
  if mode=='screen':
   print(t['all'])
   heroes={k:v for k,v in t.items() if '/' not in k and '+' not in k and k!='all'}
   assert len(heroes)==90
   print([(k,rate(heroes[k]),use(heroes[k])) for k in by(heroes)[:8]+by(heroes)[-5:]])
   for k in six+myth: print(k,rate(t[k]),use(t[k]),dict(m[k]))
   print('unused', [k for k in heroes if not heroes[k]['used']])
   print('styles',{k:rate(v) for k,v in t.items() if '/' in k and not k.startswith('captain')})
   top(t)
   Path('moments.json').write_text(json.dumps(m,indent=2)+'\n')
  elif mode=='extra':
   q,_=load('screen')
   for k in t:
    if '+' in k:t[k].update(q[k])
   p=top(t); save(p,'targeted')
  elif mode=='compare':
   for k in six:
    v=t[k];b=t[k+'/old']
    print(k,rate(b),rate(v),delta(v),use(b),use(v), v['field'],v['used'])
  elif mode in ['hard','stress','confirm','follow']:
   for k in by({k:v for k,v in t.items() if k.endswith('/0')}):
    key=k[:-2]
    print(key,[rate(t[key+'/'+a]) for a in (['0','1','2','3'] if mode=='confirm' else ['0'])], 'delta/CI' if mode=='confirm' else 'score/CI',delta(t[k]),'joint',t[k]['used'],'styles',[rate(t[key+'/'+a]) for a in ['rush','defense','build']])
  else:
   for k in by(t):print(k,rate(t[k]),t[k]['used'])
