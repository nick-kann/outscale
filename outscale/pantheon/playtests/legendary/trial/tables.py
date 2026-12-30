from results import *
import html
def write(name,header,rows):
 with open(name+'.csv','w') as f:
  w=csv.writer(f,lineterminator='\n')
  w.writerow(header.split(','))
  w.writerows(rows)
def calc():
 modes='screen extra compare lineup confirm hard stress relay follow'.split()
 x={k:load(k)[0] for k in modes}
 totals={k:sum(json.loads(Path(f'raw/{k}.{i}.json').read_text())['games'] for i in range(4)) for k in modes}
 assert len(x['screen'])>=4005 and sum(v['n'] for k,v in x['screen'].items() if '+' in k)==144180
 for k in modes:
  if k not in ['screen','extra']: assert sum(v['n'] for name,v in x[k].items() if (k in ['lineup','relay'] or (k=='compare' and name.count('/')<2 and name.split('/')[-1] not in ['build','rush','defense']) or (k in ['confirm','hard','stress','follow'] and name.split('/')[-1].isdigit())))==totals[k]
 print(totals,sum(totals.values()))
 names=json.loads(Path('names.json').read_text())
 s=x['screen'];p=x['compare']
 write('before-after','Fighter,old_score,new_score,difference,approx_95_half_width,old_used_pct,new_used_pct,games_each',[
  [names[k],rate(p[k+'/old']),rate(p[k]),*delta(p[k]),use(p[k+'/old']),use(p[k]),p[k]['n']] for k in six])
 write('heroes','Fighter,games_in_deck,wins,draws,points_per_100,fielded,spent,spent_pct',[
  [names[k],s[k]['n'],s[k]['w'],s[k]['d'],rate(s[k]),s[k]['field'],s[k]['used'],use(s[k])] for k in by({k:s[k] for k in names})])
 t=x['confirm']
 write('interaction','first,second,both,first_only,second_only,neither,excess,approx_95_half_width,fielded_together,spent_together,games_each',[
  [*[names[id] for id in k[:-2].split('+')],*[rate(t[k[:-1]+str(i)]) for i in range(4)],*delta(t[k]),t[k]['field'],t[k]['used'],t[k]['n']] for k in by({k:v for k,v in t.items() if k.endswith('/0')})])
 pairs={}
 for k,v in s.items():
  if '+' in k:
   row=v+x['extra'].get(k,Counter())
   duo=k.split('+');assert row['n']==(180 if set(duo)&set(six) else 36)
   pairs[k]=row
 assert len(pairs)==4005
 write('all-pairs','first,second,games,score,fielded_together,spent_together,validation,hard',[
  [*[names[id] for id in k.split('+')],pairs[k]['n'],rate(pairs[k]),pairs[k]['field'],pairs[k]['used'],*[
   next((rate(d[q+'/0']) for q in [k,'+'.join(reversed(k.split('+')))] if q+'/0' in d),'') for d in [t,dict(x['hard'],**x['follow'])]]] for k in by(pairs)])
 return x,names,totals
if __name__=='__main__':calc()
