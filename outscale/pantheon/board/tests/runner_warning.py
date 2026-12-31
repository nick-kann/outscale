"""Exercise the last summon opportunity on both local perspectives."""
from playwright.sync_api import sync_playwright
from preview import base, launch


def check(browser, guest):
    size = dict(width=1340, height=810) if guest else dict(width=375, height=667)
    page = browser.new_page(viewport=size, has_touch=not guest, is_mobile=not guest,
                            reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_default_timeout(7000)
    page.goto(base+'play/')
    page.wait_for_function("document.querySelectorAll('#hit button').length===49")
    page.evaluate("""guest=>{
        clearMenu()
        arena(guest)
        const s=createMatch([starter,starter],43)
        s.round=8
        s.teams[+guest].energy=9
        s.teams[+guest].hand=['mulan','david','robin','leonidas']
        for(const [id,k,foe] of [['tin',23,true],['athena',35,false],['werewolf',44,true],
                               ['leonidas',8,true],['hercules',31,true]]){
           const u=spawn(id,guest?k+6-2*X(k):k,guest?!foe:foe)
           s.board[u.id]=u
        }
        enterRound(seats.position(s,+guest));cancelLab()
    }""", guest)

    def press(selector):
        (page.click if guest else page.tap)(selector)

    def marked():
        return page.locator('#hit [aria-label*="Runner two steps"]').evaluate_all(
            'tiles=>tiles.map(t=>Number(t.dataset.k))')

    assert marked() == [21, 42]
    assert 'Summon on red' in page.inner_text('#detail')
    assert page.evaluate("!home().includes(7) && home().includes(21)")
    assert page.evaluate("""()=>{
        const [x,y]=mid(21).map(round)
        return ink.getImageData(x-8,y-9,16,18).data.some((n,i)=>i%4===3&&n)
    }""")
    press('[data-card=mulan]')
    press('#hit [data-k="24"]')
    assert page.evaluate("""()=>{
        const c=$('summonHint').getContext('2d')
        return cells.filter(k=>X(k)===0).every(k=>{
            const [x,y]=view(1,Y(k)+.5).map(round)
            const arrow=c.getImageData(x-16,y-3,16,6).data.some((v,i)=>i%4===3&&v===255)
            const [cx,cy]=mid(k).map(round)
            const gold=c.getImageData(cx-12,cy-11,4,4).data.some((v,i)=>i%4===3&&v)
            return arrow===home().includes(k) && gold===(home().includes(k)&&!runnerWarnings().includes(k))
        })
    }""")
    assert marked() == [21, 42]
    press('#hit [data-k="21"]')
    assert page.evaluate("slot===21 && !summons.length")
    press('#hit [data-k="21"]')
    assert marked() == [42]
    assert page.evaluate("summons[0].k===21")
    press('#tools .quiet')
    assert marked() == [21, 42]
    press('#tools .go')
    assert marked() == []
    press('#tools .quiet')
    assert marked() == [21, 42]

    # Check planned reservations, costs, blocked paths and the last round.
    page.evaluate("""()=>{
        orders.athena={kind:'walk',k:42,to:42}
        render()
    }""")
    assert marked() == [21]
    page.evaluate("orders={};state.marks=[{kind:'wall',k:22},{kind:'wall',k:42}];render()")
    assert marked() == []
    page.evaluate("""()=>{
        state.marks=[]
        start['r-tin'].frozen=true
        start.robin=spawn('robin',43)
        render()
    }""")
    assert marked() == []
    page.evaluate("""()=>{
        delete start.robin
        delete start['r-tin'].frozen
        state.teams[0].energy=0
        render()
    }""")
    assert marked() == []
    page.evaluate("state.teams[0].energy=9;state.round=12;render()")
    assert marked() == [21, 42]
    page.evaluate("state.round=13;render()")
    assert marked() == []
    assert not errors, errors
    page.close()
    print('Runner warnings passed', size, flush=True)


with sync_playwright() as p:
    browser = launch(p)
    check(browser, False)
    check(browser, True)
    browser.close()
