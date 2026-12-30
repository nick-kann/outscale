"""Check the continuous arena, shared controls and pointer geometry across breakpoints."""
from playwright.sync_api import sync_playwright
from preview import base, launch


def center(locator):
    box = locator.bounding_box()
    return box['x'] + box['width']/2, box['y'] + box['height']/2


def resize(page, width, height, desktop):
    page.set_viewport_size(dict(width=width, height=height))
    page.evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
    page.wait_for_function('expected => wide===expected', arg=desktop)
    assert page.evaluate("""()=>{
        const a=$('arena').getBoundingClientRect(),d=$('dock').getBoundingClientRect()
        return (wide ? a.right<d.left && a.top===d.top : a.left===d.left && a.top<d.top)
            && Math.round(d.bottom)<=innerHeight && Math.round(d.right)<=innerWidth && Math.round(a.left)>=0
    }"""), (width, height)


def check_scenery(page):
    assert page.evaluate("""()=>{
        if(!wide)return $('vista').hidden && getComputedStyle($('world')).visibility==='visible'
        const art=$('vista').getBoundingClientRect(), dock=$('dock').getBoundingClientRect()
        const field=$('arena').getBoundingClientRect()
        return art.left<=field.left && art.right>=dock.right && art.bottom>=dock.bottom-.5 &&
            getComputedStyle($('dock')).backgroundImage==='none' &&
            getComputedStyle($('arena')).boxShadow==='none' && getComputedStyle($('dock')).boxShadow==='none'
    }""")


def check_board(page):
    check_scenery(page)
    # Test both button hits and the independent projection used on drag.
    misses = page.evaluate("""()=>{
        const buttons=Array.from($('hit').children)
        return buttons.filter(el=>{
            const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
            return document.elementFromPoint(x,y)!==el ||
                squareUnder(...localPoint({clientX:x,clientY:y}))!==+el.dataset.k
        }).map(el=>el.dataset.k)
    }""")
    assert page.locator("#hit button").count()==49 and not misses, (page.viewport_size, misses)


with sync_playwright() as pw:
    browser = launch(pw)
    page = browser.new_page(viewport=dict(width=1366, height=768))
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.set_default_timeout(6000)
    page.goto(base+'play/')
    page.click('[data-mode-choice=bot]')
    page.click('#tools .go')
    assert page.evaluate("$('premades').scrollHeight<=$('premades').clientHeight")
    page.click('#begin')
    card = page.locator('[data-card=mulan]')
    card.hover()
    assert 'Mulan' in page.inner_text('#detail')
    for arena, tile in [('strand', 0), ('valley', 42)]:
        page.click('#'+arena)
        check_board(page)
        page.mouse.move(*center(card))
        page.mouse.down()
        page.mouse.move(*center(page.locator(f'#hit [data-k="{tile}"]')), steps=8)
        assert page.evaluate("lift.k") == tile
        assert page.evaluate("lift.layer.getBoundingClientRect().right>$('dock').getBoundingClientRect().left")
        page.mouse.up()
        assert page.evaluate("summons[0].k") == tile
        page.click('#tools .quiet')
        assert page.evaluate('summons.length===0')

    # Keep a summon preview and a planned move across changes of orientation.
    page.wait_for_function('performance.now()>ignoreClickUntil')
    card.click()
    assert page.locator('#abilityDemo').is_visible()
    page.click('#hit [data-k="0"]')
    resize(page, 390, 844, False)
    check_scenery(page)
    assert page.evaluate("card==='mulan' && slot===0 && !lift")
    page.emulate_media(reduced_motion='reduce')
    for w,h in [(900,540),(1024,840),(2048,1088)]:
        resize(page, w, h, w>=900)
        check_board(page)
        assert page.evaluate("card==='mulan' && slot===0")
        assert page.evaluate("$('powerInfo').getBoundingClientRect().bottom<=document.querySelector('footer').getBoundingClientRect().top")
    page.keyboard.press('Escape')
    page.evaluate("""()=>{
        const s=createMatch([starter,starter],42)
        s.teams[0].hand=['mulan','leonidas','zeus','athena','thor']
        s.board.robin=spawn('robin',21)
        s.board['r-mulan']=spawn('r-mulan',27,true)
        enterRound(s);cancelLab()
    }""")
    resize(page, 900, 540, True)
    assert page.evaluate("""()=>Array.from($('hand').children).every(el=>{
        const r=el.getBoundingClientRect()
        return r.top>=$('handTop').getBoundingClientRect().bottom &&
               r.bottom<=$('detail').getBoundingClientRect().top
    })""")
    page.click('#tools .go')
    page.click('#commands .walk')
    page.click('#hit [data-k="22"]')
    page.click('#theirSide')
    page.wait_for_function("mode==='inspect'")
    page.keyboard.press('Escape')
    page.click('#watch')
    page.click('#back')
    for w,h in [(390,844),(1440,900)]:
        resize(page, w, h, w>=900)
        assert page.evaluate("mode==='plan' && active==='robin' && pending?.to===22")
        assert page.locator('#commands button .glyph:visible').count() == 1
        assert page.locator('#commands .walk .glyph').is_visible()
        assert page.locator('#commands canvas:not(.glyph)').count() == 0
        assert page.evaluate("""()=>getComputedStyle(document.querySelector('#commands .skill'),':before').content==='"i"' """)
    page.keyboard.press('ArrowRight')
    page.wait_for_function("mode==='ready' && orders.robin.to===22")
    assert not errors, errors
    browser.close()
    print('Desktop and mobile layout, board hits, summons, inspection and orders passed.')
