"""Exercise the mode picker and a complete exhibition in the playable build."""
from playwright.sync_api import sync_playwright
from preview import base, launch

with sync_playwright() as pw:
    browser = launch(pw)
    for width, height in [(320, 568), (390, 844), (900, 540), (1280, 800)]:
        touch = width < 500
        page = browser.new_page(viewport=dict(width=width, height=height), is_mobile=touch, has_touch=touch)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(base+'play/')
        page.wait_for_function("document.querySelectorAll('.animated').length===6")
        if width == 320:
            page.click('#valley')

        # Sample the real sheets and flight layer without waiting for a full loop.
        scene = page.evaluate("""()=>{
          const empty=()=>!air.getImageData(0,0,W,H).data.some(Boolean)
          const result={attacks:[],hits:[],moves:[],effects:[]}
          let time=0
          performance.now=()=>time
          render()
          for(;time<=12000;time+=50){
            fighterMotion.paint()
            for(const el of document.querySelectorAll('.pawn')){
              const name=el.querySelector('.poseSheet').dataset.pose
              const key={attack:'attacks',damage:'hits',walk:'moves'}[name]
              if(key&&!result[key].includes(el.id))result[key].push(el.id)
            }
            if([3400,4500,4900,5100,10050].includes(time))result.effects.push(!empty())
          }
          result.reset=empty()&&[...document.querySelectorAll('.pawn')].every(el=>!el.style.translate)
          time=16900
          fighterMotion.paint()
          delete performance.now
          return result
        }""")
        assert len(scene['attacks']) == 6 and len(scene['hits']) == 6, scene
        assert len(scene['moves']) == 5 and all(scene['effects']) and scene['reset'], scene
        page.emulate_media(reduced_motion='reduce')
        page.wait_for_function("""()=>[...document.querySelectorAll('.pawn')].every(el=>
          !el.style.translate && el.querySelector('.poseSheet').dataset.pose==='idle') &&
          !air.getImageData(0,0,W,H).data.some(Boolean)""")
        page.emulate_media(reduced_motion='no-preference')
        page.click('#watch')
        page.wait_for_timeout(250)
        frozen = page.locator('#bodies').inner_html()
        page.wait_for_timeout(650)
        assert frozen == page.locator('#bodies').inner_html()
        page.click('#watch')

        button = page.locator('[data-mode-choice=bot]')
        box = button.bounding_box()
        x, y = box['x']+box['width']/2, box['y']+box['height']/2
        if touch:
            client = page.context.new_cdp_session(page)
            client.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=[dict(x=x, y=y)]))
        else:
            page.mouse.move(x, y)
            page.mouse.down()
        page.wait_for_timeout(130)
        assert button.bounding_box()['y'] > box['y'] + 2, width
        if touch:
            client.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
        else:
            page.mouse.up()
        page.wait_for_selector('#profiles [data-level=hard][aria-pressed=true]')
        assert not page.locator('[data-style], #crest button, .is-pressed').count()
        assert page.evaluate("""async()=>{
          const icons=[...document.querySelectorAll('#profiles button img')]
          await Promise.all(icons.map(img=>img.decode()))
          const lines=[...document.querySelectorAll('#profiles button small')]
          return lines.length===4 && lines.every(line=>
            getComputedStyle(line).fontStyle==='italic' && line.innerText.trim() &&
            line.getBoundingClientRect().right<line.closest('button').getBoundingClientRect().right) &&
            new Set(icons.map(img=>img.src)).size===4 &&
            [...document.querySelectorAll('#profiles button,#tools button')].every(b=>{
              const r=b.getBoundingClientRect()
              return r.right<=innerWidth && r.bottom<=innerHeight && r.top>=0
            })
        }""")
        for key in ['easy', 'normal', 'hard', 'expert']:
            choice = page.locator('#profiles [data-level='+key+']')
            if touch:
                choice.tap()
            else:
                choice.click()
            assert choice.get_attribute('aria-pressed') == 'true'
            assert page.locator('#profiles [aria-pressed=true]').count() == 1
        page.click('#tools .quiet')
        page.click('[data-mode-choice=bot]')
        assert page.locator('[data-level=expert]').get_attribute('aria-pressed') == 'true'
        assert not errors, errors
        page.close()
    browser.close()
print('Home battle, reduced motion, covered board and pointer presses passed.')
