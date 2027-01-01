"""Build and run tests/performance.cjs first to supply the crowded positions."""
from preview import base, launch, dist
from playwright.sync_api import sync_playwright
import json

with sync_playwright() as pw:
    browser = launch(pw)
    for width, height in [(320, 568), (390, 844), (1280, 900)]:
        page = browser.new_page(viewport=dict(width=width, height=height),
                                has_touch=True, is_mobile=width<500, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        for arena in ['', 'valley']:
            page.goto(base+'practice.html?'+arena)
            page.wait_for_selector('#profiles button')
            page.get_by_text('Edit deck', exact=True).tap()
            assert page.locator('#grid [data-unit]').count()==90
            page.locator('[data-unit=zeus]').tap()
            page.get_by_text('Remove', exact=True).tap()
            page.locator('[data-unit=genie]').tap()
            page.get_by_text('Add to deck', exact=True).tap()
            page.get_by_text('Save deck', exact=True).tap()
            page.get_by_text('Edit deck', exact=True).tap()
            page.locator('#switchDeck').tap()
            page.locator('[data-unit=mulan]').tap()
            page.get_by_text('Remove', exact=True).tap()
            page.locator('[data-unit=odysseus]').tap()
            page.get_by_text('Add to deck', exact=True).tap()
            page.get_by_text('Make captain', exact=True).tap()
            page.get_by_text('Save deck', exact=True).tap()
            page.get_by_text('Start duel', exact=True).tap()
            page.wait_for_function('botPlan !== null')
            assert page.evaluate("state.teams[1].captain==='odysseus' && deck.includes('genie') && preview.dataset.modeOfSearch==='worker'")
            page.evaluate("""()=>{
              returnLobby();seed=825
              const s=createMatch([deck,starter],seed)
              s.round=9
              for(const [i,id] of ['genie','robin','thor','piper','odysseus','buddha','tin','mulan','invisible','tesla'].entries()){
               const u=spawn(id,[16,17,22,29,35,27,25,32,38,39][i],i>=5)
               if(i===1)u.hp=1
               s.board[u.id]=u
              }
              s.marks=[{kind:'palm',id:'r-buddha',foe:true,due:true}]
              enterRound(s);cancelLab()
            }""")
            page.locator('#commands .skill').tap()
            assert page.locator('#focusMark[data-fighter=genie]').is_visible()
            page.locator('#hit [data-k="17"]').tap()
            page.locator('#variants button').filter(has_text='Life').tap()
            page.locator('#hit [data-k="17"]').tap()
            assert page.evaluate("""()=>orders.genie.choice==='Life' && $('omens').textContent.includes('Palm · R9 Abilities')
              && active==='robin' && $('focusMark').dataset.fighter===active
              && $('order-genie').getAnimations().length===0
              && document.querySelectorAll('.palm').length===5 && $('hit').children.length===49 &&
              document.documentElement.scrollWidth===innerWidth && [...$('hit').children,$('tools')].every(el=>{
              const b=el.getBoundingClientRect()
              return b.x>=-1&&b.y>=0&&b.right<=innerWidth+1&&b.bottom<=innerHeight+1})""")
            page.screenshot(path=str(dist/f'crowd-{width}-{arena}.png'))
            page.evaluate("""()=>{
             const step=legal(start,start['r-invisible'],9).find(o=>o.skill)
             botPlan={orders:{'r-invisible':step},drops:[]}
             mode='ready';reveal();pauseFilm()
             for(beat=0;beat<film.length;beat++)paintBeat()
             if(scene.steps.some(m=>m.id==='r-invisible'))throw Error('private step')
             endRound();replay();endRound()
            }""")
            assert not errors, errors
            page.evaluate("localStorage.clear()")
            print(width, arena or 'strand', 'passed', flush=True)
        if width==390:
            session=page.context.new_cdp_session(page)
            session.send('Emulation.setCPUThrottlingRate', {'rate':6})
            results=page.evaluate("""async positions=>{
             const worker=new Worker(URL.createObjectURL(new Blob([labWorkerSource],{type:'text/javascript'})))
             const times=[]
             for(const [id,p] of positions.entries()){
              const reply=await new Promise((resolve,reject)=>{
               worker.onmessage=e=>resolve(e.data)
               worker.onerror=e=>reject(Error(e.message))
               worker.postMessage({id,args:['mcts',p.view,p.profile,p.seed,p.deck,null,672]})
              })
              if(id>=4)times.push(reply.time)
             }
             worker.terminate()
             return times.sort((a,b)=>a-b)
            }""",json.loads((dist/'crowded.json').read_text()))
            print('Crowded 6x Chromium worker (ms)',results,flush=True)
        page.close()
    browser.close()
