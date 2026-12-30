from preview import base, launch
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=launch(pw)
 for width,height in [(390,844),(320,568)]:
  p=b.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=True,device_scale_factor=1)
  p.set_default_timeout(12000)
  errors=[]
  def catch(err):
   print(str(err.stack)[:500])
   errors.append(str(err))
  p.on('pageerror',catch)
  p.goto(base+'round.html?cluster')
  p.wait_for_function("document.querySelectorAll('#bodies .pawn').length === 10")
  assert p.evaluate('document.documentElement.scrollWidth===innerWidth')
  p.goto(base+'round.html?showcase=zeus&valley')
  p.wait_for_function("mode === 'showcase' && exhibit === 'zeus' && valley")
  assert p.evaluate("sequence.length") == 5
  p.goto(base+'expert-lab.html?mulan')
  p.wait_for_selector('#scene')
  p.evaluate("document.fonts.ready")
  def tap(s):p.locator(s).first.tap()
  def snap(name):p.screenshot(path='dist/'+name+str(width)+'.png',full_page=True)
  assert p.evaluate("document.documentElement.scrollWidth===innerWidth")
  snap('start')
  tap('#next')
  snap('after')
  tap('#normalPath')
  tap('#next')
  assert 'fails' in p.inner_text('#outcome')
  tap('#hardPath')
  assert 'wins' in p.inner_text('#outcome')
  tap('#testTab')
  snap('trial')
  assert p.evaluate("pick==='672' && recommendation===672")
  for rate in [1,6,4]:
   tap('button[data-rate="'+str(rate)+'"]')
   assert p.evaluate('mode')==str(rate)
  tap('#test')
  tap('#test')
  assert p.evaluate('!runner')
  if width==390:
   tap('#test')
   p.wait_for_function("mode==='local' && !runner",timeout=120000)
   assert p.evaluate("Object.values(profiles.local).every(d=>d.p95>=d.median&&d.median>=0)")
   snap('device')
   print('On-device test passed',p.inner_text('#note'),flush=True)
  for key in (['lookahead','84','168','336','672'] if width==390 else ['336']):
   tap('#row-'+key)
   tap('#play')
   p.wait_for_selector('#profiles button')
   if key=='336':snap('lobby')
   assert p.evaluate("labMethod")==('mcts' if key!='lookahead' else key)
   if key!='lookahead':assert p.evaluate('labBudget')==int(key)
   assert p.evaluate("labWorker===null && labPending===null")
   if key=='672':
    assert p.evaluate("""()=>{
     startDuel()
     const busy=labWorker && labPending
     returnLobby()
     return !!busy && !labWorker && !labPending
    }""")
   tap('#profiles [data-style=defense]')
   assert p.evaluate("profile==='defense'")
   tap('#tools .go')
   p.wait_for_function("botPlan!==null")
   assert p.evaluate("preview.dataset.modeOfSearch")=='worker'
   assert p.evaluate("moveKey(chooseLevel(labMethod,publicView(state,1),profile,seed+state.round*371,styles[profile].deck,null,labBudget))===moveKey(botPlan)")
   p.evaluate("""()=>{returnLobby();startDuel();toOrders()}""")
   p.wait_for_selector('[data-mode=film]')
   assert p.evaluate("!$('dock').inert")
   tap('#tools button:text("Skip")')
   tap('#watch');tap('#quit');tap('#quit')
   tap('#watch');tap('.labLink')
   p.wait_for_selector('#row-lookahead')
   print(width,key,'passed',flush=True)
  # When a browser disallows workers, the same planner still runs locally.
  p.goto(base+'practice.html?valley&level=expert')
  p.wait_for_selector('#profiles button')
  assert p.evaluate("""()=>{
   window.Worker=class {constructor(){throw Error('Workers blocked')}}
   startDuel()
   const direct=chooseLevel('mcts',publicView(state,1),profile,seed+state.round*371,styles[profile].deck,null,672)
   return labBudget===672 && preview.dataset.modeOfSearch==='fallback' &&
    JSON.stringify(direct)===JSON.stringify(botPlan)
  }""")
  assert not errors,errors
  p.close()
 b.close()
