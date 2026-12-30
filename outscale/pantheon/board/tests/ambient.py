"""Compare renderer main-thread work with ten idle fighters. Optional baseline filename in dist."""
from preview import base, launch
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys

with sync_playwright() as pw:
    browser = launch(pw)
    runs = [('updated', base+'practice.html')]
    if len(sys.argv)>1:
        runs.insert(0, ('original', base+Path(sys.argv[1]).name))
    for arena in ['strand','valley']:
        for name,url in runs:
            page = browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
            page.goto(url+'?'+arena)
            page.wait_for_selector('#profiles button')
            page.evaluate("""()=>{
              const s=createMatch([starter,starter],43)
              s.round=14
              for(const seat of [0,1])for(const [i,id] of starter.slice(0,5).entries()){
                const u=spawn(id,at(seat?4:2,i+1),!!seat)
                s.board[u.id]=u
              }
              seed=43
              enterRound(s);cancelLab()
            }""")
            cdp=page.context.new_cdp_session(page)
            cdp.send('Performance.enable')
            def metrics():
                return {d['name']:d['value'] for d in cdp.send('Performance.getMetrics')['metrics']}
            page.wait_for_timeout(1000)
            start=metrics()
            frames=page.evaluate("""()=>new Promise(resolve=>{
              let n=0,start=performance.now()
              function tick(t){n++;if(t-start<4000)requestAnimationFrame(tick);else resolve(n)}
              requestAnimationFrame(tick)
            })""")
            end=metrics()
            seconds=end['Timestamp']-start['Timestamp']
            print(name,arena,'fps',round(frames/seconds,1),'task ms/s',round(1000*(end['TaskDuration']-start['TaskDuration'])/seconds,1),flush=True)
            page.close()
    browser.close()
