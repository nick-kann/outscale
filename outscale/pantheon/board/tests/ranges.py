"""Check printed abilities against the board, including tap-only inspection."""
from playwright.sync_api import sync_playwright
from preview import base, launch


def check(browser, phone):
    size = dict(width=375, height=667) if phone else dict(width=1280, height=800)
    page = browser.new_page(viewport=size, has_touch=phone, is_mobile=phone, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(6500)
    page.goto(base+'play/')
    page.wait_for_function("document.querySelectorAll('#hit button').length===49")
    press = page.tap if phone else page.click

    def tile(k):
        press(f'#hit [data-k="{k}"]')

    def marked(label):
        return page.locator(f'#hit [aria-label*=", {label}"]').evaluate_all(
            'tiles=>tiles.map(t=>Number(t.dataset.k))')

    def has_icon(k, offset=0):
        # Sample the opaque glyph above the translucent floor tint.
        return page.evaluate("""([k,dx])=>{
            const [x,y]=mid(k).map(round)
            const pixels=ground.getImageData(x+dx-4,y-4,8,8).data
            return pixels.some((v,i)=>i%4===3&&v===255)
        }""", [k,offset])

    def setup(rows, round_no=7):
        page.evaluate("""([rows,n,phone])=>{
            clearMenu()
            arena(!phone)
            const s=createMatch([starter,starter],42)
            s.round=n
            s.teams[0].energy=9
            s.teams[0].hand=['nightingale','zeus','athena','david']
            for(const [id,k,foe,hp] of rows){
                const u=spawn(id,k,foe,hp)
                s.board[u.id]=u
            }
            enterRound(s);cancelLab()
        }""", [rows, round_no, phone])

    # Compare the UI geometry against independent legal orders on an open
    # board. Use one wounded ally or one wounded 7-energy enemy per trial.
    page.evaluate("""()=>{
        const support=new Set(['nightingale','genie','pegasus','joan','athena'])
        for(const [id,p] of Object.entries(skillPatterns)){
            if(id==='ra')continue // passive, no targeted orders
            for(const from of [8,24,40])for(const k of cells){
                if(k===from)continue
                const caster=spawn(id,from),v=spawn('buddha',k,!support.has(id),1)
                const board={[id]:caster,[v.id]:v}
                if(id==='athena'){
                    const other=neighbors[from].find(t=>t!==k)
                    board.tin=spawn('tin',other)
                }
                const canUse=legal(board,caster,7).some(o=>o.skill&&(o.k===k||o.targets?.includes(v.id)))
                if(canUse!==withinPattern(p,X(k)-X(from),Y(k)-Y(from)))throw Error([id,from,k])
            }
        }
    }""")

    # A skill preview changes the highlighted tiles, not the basic stats.
    setup([['david',20,True], ['jekyll',13,True,2]])
    page.evaluate("start['r-jekyll'].bonus=2")
    tile(20)
    stats = page.locator('#readStats b')
    labels = page.locator('#readStats small')
    assert labels.all_text_contents() == ['Health', 'Attack', 'Attack range']
    assert page.inner_text('#powerReach') == 'SKILL RANGE · 3 tiles'
    assert page.evaluate('''()=>{
        const size=el=>parseFloat(getComputedStyle(el).fontSize)
        return size($('powerReach'))>size($('powerInfo')) &&
            size($('powerReach').querySelector('b'))>size($('powerReach'))
    }''')
    assert 'Showing attack range' in page.inner_text('#desc')
    assert stats.all_text_contents() == ['3/3', '1', '2']
    assert 'HP' not in page.inner_text('#desc')
    assert marked('Attack range')
    tile(20)
    assert stats.all_text_contents() == ['3/3', '1', '2']
    assert labels.all_text_contents() == ['Health', 'Attack', 'Attack range']
    assert page.inner_text('#powerReach') == 'SKILL RANGE · 3 tiles'
    assert 'Showing skill range' in page.inner_text('#desc')
    assert marked('Giant Slayer range') and not marked('Attack range')
    tile(13)
    assert page.locator('#powerReach').is_hidden()
    assert stats.all_text_contents() == ['2/4', '3', '2']
    assert page.locator('#readStats .down').inner_text() == '2/4'
    assert page.locator('#readStats .up').inner_text() == '3'
    tile(20)
    assert not page.locator('#readStats :is(.up,.down)').count()

    # Every ability must fit between the stat strip and the footer.
    overflow = page.evaluate("""()=>{
        const box=id=>$(id).getBoundingClientRect()
        const footer=document.querySelector('footer').getBoundingClientRect()
        return Object.keys(fighters).filter(id=>{
            const u=spawn(id,20,true)
            abilityDetails(u.id,u)
            const strip=box('readStats'),reach=box('powerReach')
            if(reach.height && !wide && (reach.right>box('abilityDemo').left ||
                reach.height>1.5*parseFloat(getComputedStyle($('powerReach')).fontSize)))return true
            return strip.top<0 || strip.bottom>box('abilityDemo').top+1 ||
                strip.bottom>box('powerHeading').top || box('powerHeading').bottom>box('powerInfo').top+1 ||
                box('powerInfo').bottom>footer.top
        })
    }""")
    assert not overflow, overflow

    setup([])
    press('[data-card=nightingale]')
    tile(21)
    assert marked('Attack range') == [14, 22, 28]
    assert marked('Field Dressing range') == [7, 14, 15, 22, 23, 28, 29, 35]
    assert page.evaluate("!summons.length && slot===21")
    assert not has_icon(14) and not has_icon(14,15)  # Only the placement arrow
    assert has_icon(7)
    tile(21)
    assert page.evaluate("summons.length===1 && summons[0].k===21")
    tile(21)
    assert not marked('Field Dressing range')
    tile(21)
    assert 'SKILL RANGE · 2 tiles' in page.inner_text('#powerReach')
    assert len(marked('Field Dressing range')) == 8 and not marked('Attack range')
    tile(21)
    assert marked('Attack range') == [14, 22, 28]
    tile(24)
    assert page.evaluate("mode==='deal' && summons.length===1 && available()===8")

    # No target is required to see the entire pattern. The second tap only
    # toggles the currently inspected fighter. Switching fighters resets it.
    setup([['zeus', 24], ['medusa', 13, True], ['athena', 47]])
    tile(24)
    tile(24)
    assert len(marked('Chain Lightning range')) == 28
    assert has_icon(17) and has_icon(40)  # Above Zeus and Athena
    tile(13)
    assert not marked('Petrification range')
    tile(13)
    assert marked('Petrification range') == [11, 12]
    tile(24)
    assert marked('Attack range') == [i for i in range(49) if 0 < (i%7-3)**2 + (i//7-3)**2 <= 9]
    press('#tools .go')
    assert page.evaluate("!inspectSkill && inspectIds[inspecting]==='athena'")

    setup([['zeus', 21]], 13)
    press('#commands .skill')
    assert 'No eligible target' in page.inner_text('#desc')
    assert marked('Chain Lightning range') == [0, 7, 8, 9, 14, 15, 16, 22, 23, 24, 28, 29, 30, 35, 36, 37, 42]
    tile(21)
    assert page.evaluate("action!=='skill' && !pending && !orders.zeus")

    setup([['zeus', 21], ['tin', 22], ['mulan', 23, True], ['david', 9, True]], 13)
    assert marked('Attack target') == [9,23]  # Basic fire passes Tin, Chain Lightning cannot.
    press('#commands .skill')
    assert marked('Chain Lightning target') == [9]
    assert 23 not in marked('Chain Lightning range')
    tile(9)
    assert page.evaluate("pending?.skill && !orders.zeus")
    tile(9)
    assert page.evaluate("orders.zeus?.victim==='r-david'")

    setup([['robin',22],['hercules',24,True]],13)
    tile(17)
    assert page.evaluate("pending.tileShot && pending.k===17 && !orders.robin")
    assert 'D3' in page.inner_text('#desc')
    tile(17)
    assert page.evaluate("mode==='ready' && orders.robin.tileShot && orders.robin.k===17")

    # Healing crosses an intervening fighter, excludes full health allies and
    # reaches both the rear and the near diagonal.
    setup([['nightingale',24], ['mulan',23], ['david',22,False,1], ['robin',32,False,1]], 13)
    press('#commands .skill')
    assert marked('Field Dressing target') == [22,32]
    assert 'target with an arrow' in page.inner_text('#desc')
    assert len(marked('Field Dressing range')) == 10
    tile(22)
    tile(22)
    assert page.evaluate("orders.nightingale?.kind==='heal' && orders.nightingale.victim==='david'")
    assert not errors, errors
    page.close()
    print('Range previews passed',size,flush=True)


with sync_playwright() as p:
    browser = launch(p)
    check(browser, True)
    check(browser, False)
    browser.close()
