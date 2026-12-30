"""Local QA. Run while serving this folder at http://127.0.0.1:3000."""
from playwright.sync_api import sync_playwright

def exercise(page):
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.goto("http://127.0.0.1:3000")
    page.wait_for_selector("#targets button")
    click=page.click
    def pixels():
        return page.evaluate("document.querySelector('#field').toDataURL()")
    def seek(value):
        page.eval_on_selector("#seek","(s,n)=>{s.value=n;s.dispatchEvent(new Event('input'))}",value)
    for width,height in [(320,568),(375,667),(390,844),(414,896),(768,1024),(1280,800),(1440,900),(844,390)]:
        page.set_viewport_size(dict(width=width,height=height))
        bounds=page.evaluate("""()=>[document.body.scrollWidth,
        Math.round(Math.max(...['#transport','#info'].map(id=>document.querySelector(id).getBoundingClientRect().bottom)))]""")
        print(width,height,'extents',bounds,flush=True)
        assert bounds[0]<=width
        if width in (320,390):
            assert bounds[1]<=height
    page.set_viewport_size(dict(width=390,height=844))
    for arena in ("Ashen Strand","Laurel Falls"):
        page.select_option('#arena',arena)
        click('[data-effect="cast"]')
        click('#skip')
        warning=pixels()
        page.wait_for_timeout(550)
        assert warning==pixels()
        click("#targets button")
        assert pixels()!=warning
        click("#advance")
        seek(420)
        click("#kill")
        click("#skip")
        assert 'Canceled' in page.text_content("#phase")
        click("#advance")
        click("#skip")
        click("#advance")
        seek(510)
        descent=pixels()
        seek(610)
        burst=pixels()
        assert len({descent,burst,warning})==3
        click("#replay")
        seek(510)
        assert pixels()==descent
        seek(610)
        assert pixels()==burst
        assert page.is_disabled("#kill")
        click("#skip")
        assert 'Impact' in page.text_content("#phase")
        for clip in ('lotus','arrival'):
            click('[data-effect="'+clip+'"]')
            for row in (0,6):
                page.select_option('#home',str(row))
                seek(550)
                mid=pixels()
                click('#skip')
                still=pixels()
                assert still!=mid
                click('#undo')
                assert pixels()!=still
                click('#undo')
                click('#skip')
                assert pixels()==still
        click('[data-effect="vanish"]')
        for trial in ('shot','area','block'):
            click('[data-trial="'+trial+'"]')
            seek(640)
            assert 'Movement' in page.text_content('#phase')
            hidden=pixels()
            click('#skip')
            end=pixels()
            click('#replay')
            seek(640)
            assert pixels()==hidden
            click('#skip')
            assert pixels()==end
    click('[data-rate="0.25"]')
    click('#replay')
    page.wait_for_timeout(520)
    click('#play')
    assert 0<int(page.input_value('#seek'))<150
    click('#options')
    click('#reduce')
    click('#options')
    click('[data-effect="cast"]')
    assert 'Planning' in page.text_content('#phase')
    click('#advance')
    assert 'Impact' in page.text_content('#phase')
    assert not errors,errors
    print(page.evaluate("""async()=>{
        const {createScene,loadFrames}=await import('./scene.js')
        const {sample}=await import('./events.js')
        const {duration}=await import('./effects.js')
        const canvas=document.createElement('canvas')
        canvas.width=canvas.height=576
        const render=createScene(canvas,await loadFrames())
        const costs=[]
        const {stoneHand}=await import('./palm.js')
        const stamp=document.createElement('canvas')
        stamp.width=stamp.height=576
        const ctx=stamp.getContext('2d')
        ctx.imageSmoothingEnabled=false
        stoneHand(ctx,{cast:1,down:1,breakup:0,after:0},false)
        const coverage=ctx.getImageData(36,166,504,378).data
        const ranks=Array(7).fill(0),files=Array(7).fill(0)
        for(let i=0;i<504*378;i++)if(coverage[4*i+3]){
          ranks[Math.floor(i/(504*54))]++
          files[Math.floor(i%504/72)]++
        }
        if(Math.min(...ranks,...files)<=0)throw Error('missed arena edge')
        const percentCovered=Math.round(100*ranks.reduce((a,b)=>a+b)/(504*378))
        for(const day of [true,false]){
          const state={day,home:3,holds:new Set(['athena']),trial:'shot'}
          const {skyState}=await import('./scene.js')
          // A canceled strike, even one frame before contact, leaves no
          // debris, HUD forecasts, stone or shadow in the next settled view.
          const cancel={...state,clip:'cancel',time:duration.cancel}
          const view=sample(cancel)
          render({...state,clip:'arrival',time:0},view)
          const clean=canvas.toDataURL()
          for(const [phase,time] of [['cast',1200],['resolve',1319]]){
            render({...cancel,interrupted:skyState(phase,time)})
            if(canvas.toDataURL()!==clean)throw Error('residual canceled effect')
          }
          for(const [clip,total] of Object.entries(duration)){
            for(let time=0;time<=total;time+=42){
              const s={...state,clip,time}
              const before=performance.now()
              render(s)
              costs.push(performance.now()-before)
            }
          }
          for(const time of [0,475,810,1190,1590,1829,2220]){
            const s={...state,clip:'vanish',time}
            const frames=[[3,2],[2,3],[4,3],[3,4]].map(v=>{
              render(s,sample(s,v))
              return canvas.toDataURL()
            })
            if(new Set(frames).size!==(time<1830?1:4))throw Error('visibility at '+time)
          }
        }
        costs.sort((a,b)=>a-b)
        return {percentCovered,frames:costs.length,medianDrawMs:costs[Math.floor(costs.length*.5)],
          p95DrawMs:costs[Math.floor(costs.length*.95)]}
    }"""))

if __name__=="__main__":
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/chromium')
        exercise(browser.new_page(has_touch=True))
        browser.close()
