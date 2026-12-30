"""Run after build.py. Pass the served URL or use the offline build."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

def exercise(page, url):
    errors=[]
    page.on('pageerror',lambda err:errors.append(str(err)))
    if url:
        page.goto(url)
    else:
        page.context.set_offline(True)
        page.set_content(Path(__file__).with_name('index.html').read_text())
    ready='#stage[aria-busy=false]'
    page.wait_for_selector(ready)
    def seek(ms):
        page.eval_on_selector('#seek','(el,t)=>{el.value=t;el.dispatchEvent(new Event("input"))}',ms)
    def snapshot():
        return page.evaluate("Array.from(document.querySelectorAll('article canvas'),el=>el.toDataURL())")
    assert page.locator('#fighter option').count()==15
    for i in range(15):
        page.select_option('#fighter',str(i))
        page.wait_for_selector(ready)
        for arena in ['Ashen Strand','Laurel Falls']:
            page.select_option('#arena',label=arena)
            seek(500)
            base=snapshot()
            assert len(set(base))==3
            seek(1000)
            midway=snapshot()
            seek(1660)
            final=snapshot()
            assert all(x!=y for x,y in zip(base,midway))
            assert final[0]==midway[0] and final[1]!=midway[1] and final[2]!=midway[2]
            seek(500)
            assert base==snapshot()
        print(page.inner_text('h2'),flush=True)
    page.select_option('#fighter','8')
    page.wait_for_selector(ready)
    seek(500)
    ref=snapshot()
    for w,h in [(320,568),(375,667),(390,844),(440,956),(768,1024),(844,390),(1280,800),(1440,900)]:
        page.set_viewport_size(dict(width=w,height=h))
        assert page.evaluate("document.documentElement.scrollWidth")<=w
        assert page.locator('article:visible').count()==(1 if w<760 else 3)
        assert snapshot()==ref
    page.set_viewport_size(dict(width=390,height=844))
    page.locator('#tabs button').last.click()
    assert page.inner_text('article.focus span')=='Ra'
    page.select_option('#home','0')
    assert snapshot()!=ref
    page.select_option('#home','6')
    assert snapshot()!=ref
    page.click('[data-rate=".25"]')
    page.click('#replay')
    page.wait_for_timeout(200)
    page.click('#play')
    assert 0<int(page.input_value('#seek'))<400
    page.check('#reduce')
    page.click('#next')
    page.wait_for_selector(ready)
    assert page.is_disabled('#replay') and page.input_value('#seek')=='1660'
    page.uncheck('#reduce')
    page.click('[data-rate="1"]')
    page.click('#replay')
    page.wait_for_function("document.getElementById('seek').value==='1660'")
    assert not errors,errors
    print('15 synchronized trios, two arenas, 8 viewports, controls and replay OK')
if __name__=='__main__':
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        exercise(browser.new_page(viewport=dict(width=390,height=844),has_touch=True),sys.argv[1] if len(sys.argv)>1 else None)
        browser.close()
