"""Verify the in-game forecast, both events and targeting on phones and desktop."""
from playwright.sync_api import sync_playwright
from preview import base, launch


def check(browser, width, height, reduced):
    phone = width < 900
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=phone,
                            is_mobile=phone, reduced_motion='reduce' if reduced else 'no-preference')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base + 'play/')
    page.wait_for_function("document.querySelectorAll('#hit button').length===49")
    press = page.tap if phone else page.click
    for arena, title in [('strand', 'Ash Storm'), ('valley', 'Rising Ridge')]:
        page.evaluate("""map=>{
          clearMenu();arena(map==='valley')
          const s=createMatch([starter,starter],42,map)
          s.round=1
          s.board={zeus:spawn('zeus',23),'r-robin':spawn('robin',25,true),tin:spawn('tin',10),athena:spawn('athena',2)}
          enterRound(s);cancelLab()
        }""", arena)
        for turn, text in [(1, 'In 3'), (2, 'In 2'), (3, 'Next'), (4, 'Now'), (5, 'In 3')]:
            if turn > 1:
                page.evaluate("""()=>{
                  const result=resolveRound(state,[{},{}])
                  scene=sceneFor(result.scene,0);enterRound(result.next);cancelLab()
                }""")
            assert page.get_attribute('#forecast', 'data-time') == text
            assert page.is_visible('#terrain') == (turn == 4)
            assert page.evaluate("document.querySelector('nav').scrollWidth<=innerWidth")
            assert page.is_visible('#forecast')
            assert page.evaluate("""reduced=>{
              const animations=$('forecast').getAnimations()
              if(reduced)return animations.length===0
              const levels=animations[0].effect.getKeyframes().map(f=>Number(f.opacity))
              const dips=levels.filter((v,i)=>v>0 && v<levels[i-1] && v<levels[i+1])
              return dips.length===3 && levels.at(-1)===0 && !$('eventInfo').getAnimations().length
            }""",reduced)
            assert page.is_visible('#eventInfo')
            assert page.get_attribute('#eventInfo', 'data-count') == {1:'3',2:'2',3:'!',4:'',5:'3'}[turn]
            assert page.evaluate("document.querySelector('#mapTitle').tagName==='SPAN'")
            if turn == 1:
                assert page.evaluate("getComputedStyle($('goals')).clipPath!=='none'")
                page.wait_for_selector('#forecast', state='hidden', timeout=4500)
                assert page.evaluate("!$('goals').hidden && getComputedStyle($('goals')).clipPath==='none'")
                assert page.is_visible('#eventInfo')
            assert title in page.get_attribute('#eventInfo', 'aria-label')
            if turn in [1,2,5]:
                press('#eventInfo')
                assert text + ' rounds' in page.inner_text('#eventWhen')
                press('#eventCard button')
            if turn in [3,4]:
                assert page.evaluate("""()=>{
                  const r=$('forecast').getBoundingClientRect(),field=$('field').getBoundingClientRect()
                  return r.top>=document.querySelector('#rankTrim').getBoundingClientRect().bottom-1 &&
                    r.bottom<=field.top+topY*field.width/W &&
                    r.bottom<document.querySelector('#u-athena i').getBoundingClientRect().top &&
                    $("forecast").contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
                }""")
                if turn == 4:
                    page.wait_for_selector('#forecast', state='hidden', timeout=5500)
                    page.evaluate('sections()')
                    assert not page.is_visible('#forecast')
                    press('#eventInfo')
                else:
                    press('#forecast')
                assert page.inner_text('#eventName') == title
                assert 'Round 4' in page.inner_text('#eventWhen')
                assert page.is_visible('#eventDemo')
                if arena=='strand':
                    assert 'Neither side can use basic attacks, even on adjacent tiles.' == page.inner_text('#eventRule')
                    if reduced:
                        assert page.inner_text('#eventCaption') == 'No basic attacks, even up close'
                assert page.evaluate("""()=>{
                  const demo=$('eventDemo'),card=$('eventCard')
                  const pixels=demo.getContext('2d').getImageData(0,0,demo.width,demo.height).data
                  return card.scrollHeight<=card.clientHeight+1 &&
                    pixels.some((v,i)=>i%4===3&&v===255)
                }""")
                if turn == 3 and not reduced:
                    if arena == 'strand':
                        for caption in ['You can still move', 'No basic attacks, even up close']:
                            page.wait_for_function("text=>$('eventCaption').textContent===text", arg=caption)
                    else:
                        first = page.inner_text('#eventCaption')
                        page.wait_for_function("first=>$('eventCaption').textContent!==first",arg=first)
                    assert page.evaluate('state.round===3')
                if turn == 3:
                    press('#eventCard button')
                else:
                    page.keyboard.press('Escape')
                assert not page.is_visible('#eventCard')
                assert not page.is_visible('#forecast')
            if turn==4:
                page.wait_for_timeout(100 if reduced else 1600)
                assert page.evaluate("""()=>{
                  const c=$('terrain').getContext('2d')
                  return c.getImageData(180,topY,60,btm-topY).data.some(v=>v)
                }""")
                assert page.evaluate("state.board.tin.k") == (9 if arena=='valley' else 10)
                assert page.evaluate("""()=>{
                  rangeLabels.clear();attackRange('zeus',23)
                  return state.map==='strand'?rangeLabels.size===0:
                    !rangeLabels.has(25)&&rangeLabels.has(24)&&rangeLabels.has(21)
                }""")
                if arena=='strand':
                    page.evaluate('toOrders()')
                    assert page.is_disabled('#commands .hit')
                    assert page.evaluate("action==='walk' && choices('zeus','skill').some(o=>o.k===25)")
            if turn==5:
                assert page.evaluate("choices('zeus','hit').some(o=>o.k===25)")
                page.evaluate('toOrders()')
                assert page.is_enabled('#commands .hit')
        page.evaluate("returnLobby()")
        assert not page.is_visible('#forecast')
    assert not errors, errors
    print('Events passed', width, height, 'reduced motion' if reduced else 'animated')
    page.close()


with sync_playwright() as pw:
    browser=launch(pw)
    for w,h,reduced in [(390,844,False),(320,568,True),(1366,768,True)]:
        check(browser,w,h,reduced)
