"""Confirm and revise formation orders using the real play screen."""
from playwright.sync_api import sync_playwright
from preview import base, launch


def check(browser, phone):
    size = dict(width=375, height=667) if phone else dict(width=1380, height=820)
    page = browser.new_page(viewport=size, has_touch=phone, is_mobile=phone, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(4500)
    page.goto(base+'play/')
    page.wait_for_function("document.querySelectorAll('#hit button').length===49")
    page.evaluate("""()=>{
        clearMenu()
        const s=createMatch([starter,starter],42)
        s.round=13
        for(const u of [spawn('mulan',24),spawn('robin',23),spawn('david',22),spawn('athena',36)])
          s.board[u.id]=u
        enterRound(s);cancelLab()
    }""")

    def press(selector):
        (page.tap if phone else page.click)(selector)

    def tile(k, twice=True):
        for _ in range(2 if twice else 1):
            press(f'#hit [data-k="{k}"]')

    assert page.locator('#commands .hit.unavailable').is_visible()
    tile(25)
    # Robin can still aim at empty tiles.
    assert page.locator('#commands .hit.unavailable').count() == 0
    assert page.evaluate("active==='robin' && choices(active,'walk').some(o=>o.follow==='mulan')")
    tile(24, False)
    assert 'Follow Mulan' in page.inner_text('#desc')
    assert page.evaluate("pending.follow==='mulan' && !orders.robin")
    # Selecting a leader to inspect it must not invalidate any order.
    press('#tools .backOrders')
    assert page.evaluate("active==='mulan' && orders.mulan.to===25")
    tile(23, False)
    tile(24)
    tile(23)
    assert page.evaluate("orders.robin.follow==='mulan' && orders.david.follow==='robin'")
    tile(24, False)
    assert page.evaluate("active==='mulan' && !choices(active,'walk').some(o=>o.follow==='robin')")
    tile(25)
    assert page.evaluate("orders.robin && orders.david && active==='athena'")
    tile(24, False)
    tile(17, False)
    assert page.evaluate("!!orders.david")
    tile(17, False)
    assert page.evaluate("!orders.robin && !orders.david && active==='robin' && orders.mulan.to===17")
    assert '2 follow orders cleared' in page.inner_text('#message')
    assert page.locator('.orderPin').count() == 1
    tile(24)
    tile(23)
    tile(36)
    assert page.evaluate("mode==='ready'")
    press('#tools .quiet')
    tile(23, False)
    tile(23)
    assert page.evaluate("orders.mulan.to===17 && orders.robin.kind==='hold' && !orders.david")
    tile(22)
    tile(36)
    assert page.evaluate("mode==='ready' && validate(state,0,{orders,drops:[]}).orders.david.kind==='hold'")
    # The last fighter to confirm was the follower. From ready, open the
    # leader through the follow preview and replace its step with Hold.
    page.evaluate("""()=>{
        const s=createMatch([starter,starter],43)
        s.round=13
        s.board={mulan:spawn('mulan',24),robin:spawn('robin',23)}
        enterRound(s);cancelLab()
    }""")
    tile(25)
    tile(24)
    # In review, choose the leader directly even when the last order was the follower.
    tile(24, False)
    assert page.evaluate("mode==='plan' && active==='mulan' && orders.robin.follow==='mulan'")
    tile(25)
    assert page.evaluate("mode==='ready' && orders.robin.follow==='mulan'")
    press('#events [data-edit=mulan]')
    assert page.evaluate("mode==='plan' && active==='mulan' && orders.robin.follow==='mulan'")
    tile(25)
    assert page.evaluate("mode==='ready' && orders.robin.follow==='mulan'")
    tile(23, False)
    tile(24)
    press('#tools .quiet')
    assert page.evaluate("active==='robin' && orders.robin.follow==='mulan'")
    tile(24, False)
    press('#tools .backOrders')
    assert page.evaluate("active==='mulan' && orders.robin.follow==='mulan'")
    tile(24)
    assert page.evaluate("active==='robin' && orders.mulan.kind==='hold' && !orders.robin")
    assert not page.evaluate("choices(active,'walk').some(o=>o.follow)")
    # The move into D4 shares the screen with the bar of the enemy on D5.
    page.evaluate("""()=>{
        const s=createMatch([starter,starter],44)
        s.round=13
        s.board={mulan:spawn('mulan',23),'r-hercules':spawn('hercules',31,true,2)}
        enterRound(s);cancelLab()
    }""")
    assert page.evaluate("""()=>{
        const [x,y]=mid(24).map(round)
        const opaque=c=>c.getImageData(x-6,y-17,12,25).data.some((v,i)=>i%4===3&&v===255)
        return opaque(ground)&&!opaque(ink)
    }""")
    tile(24, False)
    assert page.evaluate("""()=>{
        const cue=$('cue'),bar=$('u-r-hercules').querySelector('i')
        return !cue.hidden&&+getComputedStyle(cue).zIndex<+getComputedStyle($('bodies')).zIndex
            &&cue.getBoundingClientRect().top<bar.getBoundingClientRect().top
    }""")
    assert not errors, errors
    page.close()
    print('Formation orders passed', size, flush=True)


with sync_playwright() as p:
    browser = launch(p)
    check(browser, True)
    check(browser, False)
    browser.close()
