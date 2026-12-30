"""Run against a local copy of this study in a recent Chromium browser."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

url=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:3000/legends/'
def exercise(page):
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 else None)
    page.goto(url)
    page.wait_for_selector("#targets button")
    click=page.click
    def pixels():
        return page.evaluate("document.querySelector('#field').toDataURL()")
    def seek(value):
        page.eval_on_selector("#seek","(s,n)=>{s.value=n;s.dispatchEvent(new Event('input'))}",value)
    def layout():
        return page.evaluate("""()=>[document.documentElement.scrollWidth,
          Math.ceil(Math.max(...['#transport','#info'].map(id=>document.querySelector(id).getBoundingClientRect().bottom))),
          [...document.querySelectorAll('button')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+1).map(el=>el.textContent)]""")
    assert page.locator('.hero').count()==4
    click('#play')
    page.wait_for_timeout(145)
    assert 0<int(page.input_value('#seek'))<250
    click('.poseidon')
    click('#skill')
    seek(594)
    desktop=pixels()
    for w,h in [(320,568),(360,740),(375,667),(390,844),(393,852),(414,896),(768,1024),(1280,800),(1440,900),(844,390),(667,375),(568,320)]:
        page.set_viewport_size(dict(width=w,height=h))
        width,bottom,overflow=layout()
        print(w,h,'extents',width,bottom,overflow,flush=True)
        assert width<=w and bottom<=h and not overflow
        assert desktop==pixels()
        # Measure all choices on each screen without a timer-driven playback.
        lengths=page.evaluate('''async()=>{
            const {actors}=await import('./events.js')
            const p=document.querySelector('#note'),old=p.textContent
            let bottom=0
            for (const a of Object.values(actors))for (const [,label,note] of a.trials){
                p.textContent=note
                bottom=Math.max(bottom,document.querySelector('#info').getBoundingClientRect().bottom)
            }
            p.textContent=old
            return bottom
        }''')
        assert lengths<=h,(w,h,lengths)
    page.set_viewport_size(dict(width=390,height=844))
    cases={"poseidon":["Three","Blocked","Across","Dodge"], "hades":["Ally detour","Foe detour","Hold"],
           "anubis":["Leonidas","Robin","Hercules"],"athena":["Break","Absorb","Expire"]}
    def trial(label):
        page.locator('#trials').get_by_text(label,exact=True).click()
    def replay():
        seek(552)
        mid=pixels()
        click('#skip')
        end=pixels()
        assert end!=mid
        click('#replay')
        seek(552)
        assert pixels()==mid
        click('#skip')
        assert pixels()==end
        return end
    for arena in ('Ashen Strand','Laurel Falls'):
        page.select_option('#arena',arena)
        for actor,labels in cases.items():
            click('.'+actor)
            page.tap('#targets button:first-child')
            assert page.input_value('#home')=='0'
            still=replay()
            click('#undo')
            assert pixels()!=still
            click('#undo')
            click('#skip')
            assert pixels()==still
            page.select_option('#home','6')
            click('#skip')
            assert still!=pixels()
            click('#skill')
            end=replay()
            if actor in ('hades','athena'):
                assert 'Planning' in page.text_content('#phase')
                page.wait_for_timeout(250)
                assert pixels()==end
            for label in labels:
                trial(label)
                still=replay()
                assert not layout()[2]
                if label=='Blocked':
                    assert 'Hercules stays put' in page.text_content('#note')
            assert not errors,errors
            print(arena,actor,'passed',flush=True)
    click('[data-rate="0.25"]')
    click('#replay')
    page.wait_for_timeout(430)
    click('#play')
    assert 0<int(page.input_value('#seek'))<150
    click('.hades')
    click('#skill')
    seek(455)
    click('.anubis')
    seek(410)
    interrupted=pixels()
    click('#summon')
    seek(410)
    assert pixels()==interrupted
    click('#options')
    click('#reduce')
    click('#options')
    for hero in cases:
        click('.'+hero)
        click('#skill')
        assert page.input_value('#seek')=='1000'
        if hero in ('hades','athena'):
            trial(cases[hero][0])
        still=pixels()
        page.wait_for_timeout(130)
        assert pixels()==still
    assert not errors,errors
    print(page.evaluate("""async()=>{
        const {createScene}=await import('./scene.js')
        const {actors,length}=await import('./events.js')
        const canvas=document.createElement('canvas')
        canvas.width=420;canvas.height=468
        const render=await createScene(canvas)
        const costs=[]
        for(const day of [true,false]){
          for(const [id,trial] of Object.entries({poseidon:'crest',hades:'ally',anubis:'leonidas',athena:'break'})){
            for(const phase of ['summon','cast',...(actors[id].next?['next']:[])]){
              const s={day,id,trial,phase,home:3}
              for(let time=0;time<=length(s);time+=42){
                 const before=performance.now()
                 const v=render({...s,time})
                 if(v.units.length!==(id==='hades'&&phase==='next'?9:10))throw Error('crowd missing')
                 costs.push(performance.now()-before)
              }
            }
          }
        }
        costs.sort((a,b)=>a-b)
        return {frames:costs.length,medianDrawMs:costs[Math.floor(costs.length*.5)],
          p95DrawMs:costs[Math.floor(costs.length*.95)]}
    }"""),flush=True)
    if len(sys.argv)>2:
        def offline_samples():
            result=[]
            for arena in ('Ashen Strand','Laurel Falls'):
                page.select_option('#arena',arena)
                for hero in cases:
                    click('.'+hero)
                    seek(571)
                    result.append(pixels())
                    click('#skill')
                    seek(515)
                    result.append(pixels())
            return result
        page.reload()
        hosted=offline_samples()
        page.goto('about:blank')
        page.context.set_offline(True)
        page.set_content(Path(sys.argv[2]).read_text())
        assert hosted==offline_samples()
        print('Offline parity for all sixteen samples')
    assert not errors,errors
if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/chromium')
        exercise(browser.new_page(has_touch=True,reduced_motion='no-preference'))
        browser.close()
