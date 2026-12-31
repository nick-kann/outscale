"""Tap the Legendary orders on small and large screens, then play each reel."""
from playwright.sync_api import sync_playwright
from preview import base, launch

cases = [
    ('poseidon', [['poseidon',22],['r-robin',25]], 25, 'Pull · Vertical', "scene.final['r-robin'].k===24"),
    ('poseidon', [['poseidon',22],['r-robin',25]], 25, 'Push · Across', "scene.final['r-robin'].k===26"),
    ('hercules', [['hercules',23],['r-tin',24],['r-mulan',25]], 24, '', "scene.hits['r-tin'].hp===3 && scene.hits['r-mulan'].hp===2"),
    ('athena', [['athena',23],['robin',24],['tin',31]], 24, '', "scene.final.tin.aegis===2"),
    ('hermes', [['hermes',9],['hercules',10],['r-tin',17]], 30, '', "scene.final.hercules.k===31 && scene.final.hermes.k===30"),
    ('heimdall', [['heimdall',25],['r-tin',8]], 7, '', "scene.steps.length===2 && !scene.steps[0].clash && scene.steps[0].phase==='ability' && scene.steps[1].clash"),
    ('ares', [['ares',23],['r-tin',24],['r-mulan',16]], 16, 'Tin', "scene.orders.ares.targets.length===2 && scene.hits['r-tin'].hp===5"),
    ('hades', [['hades',8],['r-blackbeard',25],['r-werewolf',18]], 18, 'Robin', "scene.attacks.filter(a=>a.spirit).length===2"),
]
with sync_playwright() as pw:
    browser = launch(pw)
    for width,height in [(320,568),(390,844),(1280,900)]:
        page=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=width<500,reduced_motion='reduce')
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_default_timeout(5000)
        page.goto(base+'play/')
        page.wait_for_function("document.querySelectorAll('.animated').length===6")
        for who,rows,tile,variant,check in cases:
            page.evaluate("""([hero,rows])=>{
                const s=createMatch([starter,starter],42)
                s.round=13
                for(const [id,k] of rows)s.board[id]=spawn(id,k,id.startsWith('r-'))
                if(hero==='hades'){
                    s.marks=[{kind:'grave',foe:false,id:'robin',k:24},{kind:'grave',foe:false,id:'hercules',k:17}]
                    s.teams[0].dead=['robin','hercules']
                }
                enterRound(s);cancelLab()
                const reply=hero==='heimdall'?o=>o.to===7:hero==='ares'?o=>o.kind==='hit'&&!o.skill:null
                botPlan={orders:reply?{'r-tin':legal(start,start['r-tin'],13).find(reply)}:{},drops:[]}
            }""",[who,rows])
            page.locator('#commands .skill').tap()
            assert page.locator('#signature').is_visible()
            assert page.locator('#abilityDemo').is_visible()
            assert page.evaluate("""()=>{
                const r=document.createRange()
                r.selectNodeContents($('powerName'))
                const title=r.getBoundingClientRect(),demo=$('abilityDemo').getBoundingClientRect()
                // On desktop the example sits above the title. Mobile places it to the right.
                return wide ? demo.bottom<title.top : title.right<demo.left
            }"""),who
            assert page.inner_text('#powerInfo') == page.evaluate('cards[active][6]')
            page.locator('.backOrders').tap()
            assert page.locator('#abilityDemo').is_hidden()
            assert page.evaluate("mode==='plan' && action!=='skill' && !orders[active]")
            page.locator('#commands .skill').tap()
            target=page.locator('#hit [data-k="'+str(tile)+'"]')
            target.tap()
            if variant:
                page.locator('#variants button').filter(has_text=variant).last.tap()
            if who=='hercules':
                assert 'Tin −4 · Mulan −3' in page.inner_text('#desc')
            if who=='poseidon':
                assert page.evaluate("pending.choice")==variant
            assert page.evaluate("pending?.skill && document.documentElement.scrollWidth<=innerWidth"),who
            assert page.locator('.attackPin').count()==0
            target.tap()
            if who in ('hercules','ares'):
                assert page.locator('.attackPin[data-count="1"]').count()==2
            elif who in ('athena','hermes','heimdall'):
                assert page.locator('.attackPin').count()==0
            page.evaluate("""()=>{
                while(mode==='plan'){setAction('hold');if(mode==='plan'&&pending)accept()}
                reveal();pauseFilm()
                for(beat=0;beat<film.length;beat++)paintBeat()
                endRound()
            }""")
            assert page.locator('.attackPin').count()==0
            assert page.evaluate(check),who
            assert not errors,errors
            page.evaluate('returnLobby()')
        print(width,'Legendary orders passed')
        page.close()
    browser.close()
