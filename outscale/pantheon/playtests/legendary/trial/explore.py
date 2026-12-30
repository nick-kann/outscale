import csv,json,pathlib
from html import escape
from tables import calc,six,myth
t,names,totals=calc()
def get(file):return list(csv.reader(open(file+'.csv')))[1:]
def as_table(cols,rows):
 return '<table><thead><tr>'+''.join('<th>'+x+'</th>' for x in cols)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+escape(str(c))+'</td>' for c in row)+'</tr>' for row in rows)+'</tbody></table>'
def render():
 roll=get('before-after')
 before=as_table(['Legendary','Old','New','Change ± 95%'],[[r[0],r[1],r[2],f'{float(r[3]):+.2f} ± {r[4]}'] for r in roll])
 stats=get('heroes')
 leaders=as_table(['Fighter','Deck score','Used'],[[r[0],r[4],r[7]+'%'] for r in stats if r[0] in [names[k] for k in myth+six]])
 main=get('interaction')
 interaction=as_table(['Opening duo','Both','Extra ± 95%'],[[r[0]+' + '+r[1],r[2],f'{float(r[6]):+.2f} ± {r[7]}'] for r in main])
 title=f'{sum(totals.values()):,} games'
 page="""<!doctype html><html lang=en><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Pantheon | Legendary trial</title>
<style>
*{box-sizing:border-box}body{margin:auto;padding:24px 16px 60px;max-width:710px;font:16px/1.5 system-ui,sans-serif;color:#eee9db;background:#121824;font-variant-numeric:tabular-nums}
h1,h2{font-family:Georgia,serif;line-height:1.16;font-weight:500;margin:.4em 0}h1{font-size:clamp(34px,7vw,52px)}h2{font-size:27px} section{border-top:1px solid #405167;margin-top:2rem;padding-top:1rem}p{color:#b8c4d5;margin:.7em 0}strong{color:#f9ce8d}small,th{color:#9ed6db}table{width:100%;border-collapse:collapse;font-size:clamp(12px,3.5vw,15px)}td,th{border-bottom:1px solid #2b394c;text-align:right;padding:8px 3px}td:first-child,th:first-child{text-align:left}td:last-child{white-space:nowrap}th{font-size:.9em}input,select{font:inherit;padding:.55em .65em;border:1px solid #576a81;border-radius:5px;color:#fff;background:#202b3c;max-width:100%}label{display:block;margin:10px 0}summary{color:#f9ce8d;cursor:pointer}button{cursor:pointer}#duos th:first-child{width:42%}#duos td:first-child{white-space:normal}
</style>
<small>OUTSCALE &nbsp; / &nbsp; PANTHEON &nbsp; / &nbsp; BOARD 90</small>
<h1>Six Legendary reworks</h1><strong>__TOTAL__ · 90 fighters · 4,005 duos</strong>
<p>A win earns one point and a draw earns half. Scores are points per 100 games. The experiments use the shared board at 7d8efcd. The live rules are unchanged.</p>
<section><h2>Did the ability help?</h2>
<p>The same 1,800 deals per fighter, played from both seats with the old and new signature. The fighter led the deck in both versions. The other five reworks stayed active.</p>
__BEFORE__
<p>Change shows the estimated difference and the half-width of an approximate 95% interval across deals. If the interval includes zero, this comparison leaves the direction uncertain.</p></section>
<section><h2>Legendary and Mythic</h2><p>Each score includes every deck containing the fighter in the first 144,180 games. Used shows the share of deployments that spent the charge. The figures include passive triggers and misses.</p>__SCORES__</section>
<section><h2>How much did the duo add?</h2>
<p>Each pair replayed 432 fresh deals from both sides with four settings. Both shows the score with both charges available. Extra measures what combining the charges added beyond their separate contributions.</p>
__INTERACTIONS__<p>Extra = both − first alone − second alone + neither. Positive values can reflect chance. Intervals are approximate, with no multiple-comparison correction. All four settings keep both fighters in the deck.</p></section>
<section><h2>Find a pairing</h2><p>Select one fighter, then filter the 89 partners. Joint counts games in which both abilities were spent. Fresh shows the score with both available in the separate 864-game retest, where tested.</p>
<label>Fighter <select id="pick">__OPTIONS__</select></label>
<label>Partner <input id="term" type="search" placeholder="Search by name" size=16></label>
<table id=duos><thead><tr><th>Partner</th><th>Score</th><th>Joint</th><th>Fresh</th></tr></thead><tbody id=rows></tbody></table>
<p>Every duo received 36 screening games. Duos with one or more reworked fighters received 144 more. The two seats share a deal. Read short samples as leads only.</p></section>
<section><h2>Scope</h2><p>Fast scripted play covered the tournament and controlled trials. A smaller Hard sample used lookahead. Players may find different strategies. These results describe game mechanics and do not measure how impressive an ability feels.</p></section>
<script>
const pairs=__PAIRS__,select=document.querySelector('#pick'),term=document.querySelector('#term'),rows=document.querySelector('#rows')
function update(){
 rows.replaceChildren()
 const picked=select.value,search=term.value.toLowerCase().trim()
 for(const [a,b,n,score,field,used,other] of pairs){
  if(a!==picked&&b!==picked)continue
  const who=a===picked?b:a
  if(!who.toLowerCase().includes(search))continue
  const row=rows.insertRow()
  for(const col of [who,score,used+'/'+n,other||'—'])row.insertCell().textContent=col
 }
 if(!rows.children.length)rows.insertRow().insertCell().textContent='No match'
}
select.onchange=update;term.oninput=update;update()
</script></html>"""
 options=''.join('<option'+(' selected' if name=='Ares' else '')+'>'+escape(name)+'</option>' for name in sorted(names.values()))
 page=page.replace('__TOTAL__',title).replace('__BEFORE__',before).replace('__SCORES__',leaders).replace('__INTERACTIONS__',interaction).replace('__OPTIONS__',options).replace('__PAIRS__',json.dumps(get('all-pairs')))
 pathlib.Path('results.html').write_text(page)
render()
