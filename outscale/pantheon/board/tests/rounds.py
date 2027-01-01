from preview import base, launch
from playwright.sync_api import sync_playwright
from pathlib import Path
import json
reports=[]
with sync_playwright() as pw:
 b=launch(pw)
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 for key in ['easy','normal','hard','expert&budget=84','expert&budget=168','expert&budget=336','expert']:
  page.goto(base+'practice.html?valley&level='+key)
  page.wait_for_selector('#profiles button')
  assert page.evaluate('rivalLevel') == key.split('&')[0]
  if key=='expert':assert page.evaluate('labBudget===672')
  page.locator('#levelChoice [data-level=normal]').tap()
  assert page.evaluate("rivalLevel==='normal' && labMethod==='tactics'")
  page.locator('#levelChoice [data-level='+key.split('&')[0]+']').tap()
  if key=='hard':page.screenshot(path='dist/tiers.png')
  report=page.evaluate("""async()=>{
    profile='defense';seed=490049;deck=starter.slice()
    enterRound(createMatch([deck,styles[profile].deck],seed))
    const waitFor=async(fn)=>{
      let start=performance.now()
      while(!fn()){
        if(performance.now()-start>15000)throw Error('timeout '+mode+' '+state.round)
        await new Promise(resolve=>setTimeout(resolve,5))
      }
    }
    const button=selector=>document.querySelector(selector).click()
    const tile=k=>button('#hit [data-k="'+k+'"]')
    let checks=0
    for(let i=1;i<=20;i++){
      const left=chooseBot(publicView(state,0),'rush',709*i)
      const right=chooseLevel(labMethod,publicView(state,1),profile,seed+state.round*371,styles[profile].deck,null,labBudget)
      const target=resolveRound(state,[left,right]).next
      if(mode==='deal'){
        for(const u of left.drops){
          button('[data-card="'+u.id+'"]');tile(u.k);tile(u.k)
        }
        button('#tools .go')
      }
      for(let j=0;j<roster.length;j++){
        // Follow targets only light once their leader has committed a step.
        while(left.orders[active].follow&&!orders[left.orders[active].follow]){
          const leader=left.orders[active].follow
          tile(start[leader].k)
          if(active!==leader)throw Error('Could not select leader '+leader)
        }
        const o=left.orders[active],a=o.skill?'skill':o.kind
        if(action!==a)button('[data-action="'+a+'"]')
        if(!pending)tile(o.k)
        // A target can have several legal partners, e.g. Athena's second shield.
        // Confirm the worker's actual choice before tapping the target again.
        if($('variants')){
          const choice=[...$('variants').children].find(el=>el.textContent===orderDetail(active,o))
          if(!choice)throw Error('Missing variant '+optionKey(o))
          choice.click()
        }
        tile(o.k)
      }
      if(mode==='ready')button('#tools .go')
      await waitFor(()=>mode==='film')
      if(preview.dataset.modeOfSearch!=='worker'||JSON.stringify(target)!==JSON.stringify(nextState))throw Error('Round '+i+' diverged')
      checks++
      endRound()
      if(nextState.winner!==null)return {bot:labMethod,budget:labMethod==="mcts"?labBudget:null,rounds:checks,winner:nextState.winner}
      button('#tools .go')
    }
    throw Error('Match still running')
  }""")
  assert not errors,errors
  reports.append(report)
  print(report,flush=True)
 b.close()
Path('dist/worker-games.json').write_text(json.dumps(reports,indent=2))
