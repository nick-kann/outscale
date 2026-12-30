"""Regression review with Playwright. Run python build.py first."""
from pathlib import Path
import os, shutil, sys
from playwright.sync_api import sync_playwright

base=sys.argv[1].rstrip('/')+'/' if len(sys.argv)>1 else 'http://127.0.0.1:3000/ascend/'
root=Path(__file__).parent
myths='zeus odin ra reaper wukong buddha'.split()
sizes=[(320,568),(375,667),(390,844),(428,926),(360,740),(412,810),(768,1024),(844,390),(1280,800)]
def layout(page):
    for w,h in sizes:
        page.set_viewport_size(dict(width=w,height=h))
        d=page.evaluate("""()=>[document.documentElement.scrollWidth,
          Math.ceil(document.querySelector('aside').getBoundingClientRect().bottom),
          document.querySelector('.speed').getBoundingClientRect().right]""")
        assert d[0]<=w and d[1]<=h and d[2]<=w,(w,h,d)
    page.set_viewport_size(dict(width=390,height=844))
def whenReady(page):
    page.wait_for_selector('.hero:visible')
    page.wait_for_selector('#loading',state='hidden')
def trigger(page,selector):
    page.locator(selector).first.click()
    whenReady(page)
def seek(page,k):
    return page.eval_on_selector('#seek',"""(el,n)=>{
        el.value=n;el.dispatchEvent(new Event("input"))
        return document.querySelector('#field').toDataURL()
    }""",k)

def legends(page):
    page.goto(base+'?fighter=apollo')
    whenReady(page)
    layout(page)
    trigger(page,'#prev')
    trigger(page,'.athena')
    trigger(page,'#cast')
    assert page.inner_text('#phase').lower()=='divine phalanx'
    trigger(page,'#next')
    trigger(page,'.hades')
    trigger(page,'#trials button:nth-child(2)')
    trigger(page,'#options')
    page.uncheck('#crowd')
    page.check('#reduce')
    trigger(page,'#options')
    assert page.input_value('#seek')=='1000'
    page.goto(base+'?phase=cast&fighter=hercules&trial=collision')
    whenReady(page)
    assert page.inner_text('#trials [aria-pressed=true]')=='Collision'
    layout(page)
    trigger(page,'[data-rate="0.25"]')
    trigger(page,'#replay')
    page.wait_for_timeout(230)
    trigger(page,'#play')
    q=int(page.input_value('#seek'))
    assert 0<q<185,q
    trigger(page,'#skip')
    assert page.input_value('#seek')=='1000'
    # Exercise both viewer projections with the exact example and with ten characters.
    count=page.evaluate("""async()=>{
      const c=document.createElement('canvas')
      c.width=420;c.height=468
      const {createScene}=await import('ascend/scene')
      const render=await createScene(c)
      const {descriptions,skills,record}=await import('ascend/events')
      let n=0
      for(const day of [false,true]){
        for(const id in descriptions)for(let home=0;home<7;home++){
          const s={day,id,home,phase:'summon'}
          for(let time=0;time<=1200;time+=80){
            const v=render({...s,time:Math.min(time,1160)})
            if(v.units.length!==10)throw Error(id+' missing spectator')
            n++
          }
          render({...s,time:1160,reduced:true})
          render({...s,time:0,undo:true})
        }
        for(const id in skills)for(const trial of [0,1])for(const seat of [0,1])for(const crowd of [false,true]){
          const s={day,id,trial,crowd,phase:'cast'},end=skills[id].trials[trial][1]
          const view=record(id,trial,seat)
          for(let time=0;time<=end+64;time+=64){
            const v=render({...s,time:Math.min(time,end)},view)
            if(crowd&&v.units.length!==10)throw Error(id+' crowd')
            n++
          }
          render({...s,time:end,reduced:true},view)
        }
      }
      return n
    }""")
    print('Legendary sampled frames',count,flush=True)

def reel(page,route):
    page.goto(base+route)
    whenReady(page)
    layout(page)
    assert page.input_value('#draft')==''
    ends=[]
    prefix='Extended' if 'v2' in route else 'Original'
    for id in myths:
        trigger(page,'.'+id)
        page.fill('#draft',prefix+' '+id+'\nsecond line')
        for i in [0,1]:
            page.select_option('#arena',index=i)
            for home in [0,3,6]:
                page.select_option('#home',index=home)
                page.eval_on_selector('#seek',"""el=>{
                   for(let k=0;k<=1000;k+=20){
                     el.value=k;el.dispatchEvent(new Event('input'))
                   }
                }""")
            before=seek(page,440)
            trigger(page,'#undo')
            assert page.inner_text('#undo')=='Restore'
            trigger(page,'#undo')
            assert seek(page,440)==before,(route,id,'interruption')
            ends.append(seek(page,1000))
            trigger(page,'#options')
            page.check('#reduce')
            trigger(page,'#options')
            trigger(page,'#replay')
            assert page.input_value('#seek')=='1000'
            trigger(page,'#options')
            page.uncheck('#reduce')
            trigger(page,'#options')
        print(route,id,'passed',flush=True)
    page.reload()
    whenReady(page)
    assert page.input_value('#draft')==prefix+' zeus\nsecond line'
    trigger(page,'#review')
    summary=page.input_value('#allNotes')
    for id in myths:assert prefix+' '+id+'\nsecond line' in summary
    trigger(page,'#copyAgain')
    page.wait_for_timeout(100)
    assert page.evaluate('navigator.clipboard.readText()')==summary
    page.keyboard.press('Escape')
    return ends

if __name__=='__main__':
    errors=[]
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.getenv('CHROMIUM') or shutil.which('chromium'),args=['--no-sandbox'])
        context=b.new_context(viewport=dict(width=390,height=844),has_touch=True,permissions=['clipboard-write','clipboard-read'])
        page=context.new_page()
        page.set_default_timeout(15000)
        page.on('pageerror',lambda error: (errors.append(str(error)[:240]),print(errors[-1],flush=True)))
        legends(page)
        original=reel(page,'mythic/')
        new=reel(page,'mythic-v2/')
        assert original==new, [myths[i//2] for i,k in enumerate(new) if k!=original[i]]
        page.goto(base+'mythic/')
        whenReady(page)
        assert page.input_value('#draft').startswith('Original')
        context.set_offline(True)
        for path in ['','mythic','mythic-v2']:
            a=context.new_page()
            a.on('pageerror',lambda e:errors.append(str(e)[:200]))
            a.set_content((root/path/'index.html').read_text())
            whenReady(a)
            assert seek(a,420)!=seek(a,1000)
            a.close()
        assert not errors,errors[:3]
        b.close()
    print('All checks passed, including both maps, final-frame parity, notes and offline playback.')
