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


def check_ranks(page, fighters, energy):
    assert page.locator('header .side').count() == 2
    for i, side in enumerate(page.locator('header .side').all()):
        assert side.locator('.ranks canvas').count() == 5
        assert side.locator('.ranks .lit').count() == fighters[i]
        assert side.locator('.fighters').text_content() == f'Fighters {fighters[i]}/5'
        if energy[i] is None:
            assert side.locator('small').inner_text() == 'Concealed'
            assert side.locator('.meter').count() == 0
        else:
            assert side.locator('.meter i').count() == 9
            assert side.locator('.meter .lit').count() == energy[i]
            assert side.locator('small').text_content() == f'{energy[i]} energy'


with sync_playwright() as pw:
    browser = launch(pw)
    page = browser.new_page(viewport=dict(width=1366, height=768))
    errors = []
    page.on('pageerror', lambda exc: errors.append(str(exc)))
    page.set_default_timeout(6000)
    page.goto(base+'play/')
    page.click('#valley')
    page.click('[data-mode-choice=bot]')
    page.click('#tools .go')
    assert page.evaluate("$('premades').scrollHeight<=$('premades').clientHeight")
    for control in ['#alter','#back']:
        sheet = page.locator('#sheet').bounding_box()
        assert abs(sheet['x'])<1 and abs(sheet['width']-page.viewport_size['width'])<1
        page.click(control)
    page.click('#begin')
    assert page.evaluate("valley && $('strand').hidden && $('valley').hidden")
    assert page.inner_text('#arenaName')=='Laurel Falls'
    page.evaluate('arena(false)')
    assert page.evaluate('valley')
    check_ranks(page, [0, 0], [3, 3])
    # Widen just the scenery, then switch layouts with a reaction showing.
    page.click('#reactions>button')
    for w,h,desktop in [(900,540,True),(900,740,True),(1512,824,True),(1920,824,True),(390,844,False),(1366,768,True)]:
        resize(page,w,h,desktop)
        page.click('[data-reaction=mad]')
        bubble = page.locator('.reaction:not(.foe) .reactionBubble')
        bubble.evaluate('el=>Promise.all(el.getAnimations().map(a=>a.finished))')
        x = bubble.bounding_box()['x']
        if desktop:
            assert page.evaluate("""x=>{
                const picker=$('reactionPicker'),bounds=picker.getBoundingClientRect()
                const buttons=[...picker.children].map(el=>el.getBoundingClientRect())
                return bounds.left<5 && bounds.top>=$('reactions').firstChild.getBoundingClientRect().bottom &&
                    bounds.right<=x && bounds.right<=$('hit').firstChild.getBoundingClientRect().left &&
                    buttons.every((r,i)=>!i || r.top>=buttons[i-1].bottom)
            }""", x), (w,h,x)
        else:
            assert x>page.locator('#field').bounding_box()['x']
    page.click('#reactions>button')
    card = page.locator('[data-card=mulan]')
    card.hover()
    assert 'Mulan' in page.inner_text('#detail')
    # A missed drag gives a temporary footer hint while the goal pulse continues.
    instruction = page.inner_text('#desc')
    pulse = page.evaluate_handle("$('goals').getAnimations()[0]")
    page.mouse.down()
    page.mouse.move(*center(page.locator('#hit [data-k="24"]')), steps=8)
    page.mouse.up()
    assert page.inner_text('#desc span') == 'Summon on the left edge'
    assert page.evaluate("""pulse=>!summons.length && $('message').hidden && $('summonHint') &&
        !$('goals').hidden && $('goals').getAnimations()[0]===pulse""", pulse)
    page.wait_for_selector('#summonHint', state='detached')
    assert page.inner_text('#desc') == instruction
    for tile in [0,42]:
        check_board(page)
        page.mouse.move(*center(card))
        page.mouse.down()
        page.mouse.move(*center(page.locator(f'#hit [data-k="{tile}"]')), steps=8)
        assert page.evaluate("lift.k") == tile
        assert page.evaluate("lift.layer.getBoundingClientRect().right>$('dock').getBoundingClientRect().left")
        page.mouse.up()
        assert page.evaluate("summons[0].k") == tile
        check_ranks(page, [1, 0], [1, 3])
        page.click('#tools .quiet')
        assert page.evaluate('summons.length===0')
        check_ranks(page, [0, 0], [3, 3])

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
        assert page.evaluate('''()=>{
            const labels=Array.from($('readStats').querySelectorAll('small'))
            return labels.every(el=>el.offsetHeight===labels[0].offsetHeight && el.offsetWidth<=el.parentElement.offsetWidth)
        }'''), (w,h)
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
        check_ranks(page, [1, 1], [3, 3])
        assert page.evaluate("mode==='plan' && active==='robin' && pending?.to===22")
        assert page.locator('#commands button .glyph:visible').count() == 1
        assert page.locator('#commands .walk .glyph').is_visible()
        assert page.locator('#commands canvas:not(.glyph)').count() == 0
        assert page.evaluate("""()=>getComputedStyle(document.querySelector('#commands .skill'),':before').content==='"i"' """)
    # Stress the sky space and navigation without changing an unconfirmed move.
    assert not page.locator('#battleChatButton').count()
    page.evaluate("""()=>{
        room={side:0,game:1,names:['Lyra','W'.repeat(24)]}
        room.sends=[]
        room.chat=mountBattleChat(room,[],message=>new Promise(done=>room.sends.push({message,done})))
    }""")
    for w,h in [(320,568),(390,844),(900,540),(1440,900)]:
        resize(page,w,h,w>=900)
        page.evaluate("""()=>{
            for(let i=0;i<5;i++)room.chat.add({side:1,text:'W'.repeat(240)})
        }""")
        assert page.evaluate("""()=>{
            const box=$('battleNotice').getBoundingClientRect(),field=$('field').getBoundingClientRect()
            const bar=foot(0)[1]-unitSize('robin')-6
            return box.width>0 && box.left>=field.left && box.right<=field.right &&
                box.bottom<=field.top+bar*field.width/420+1 &&
                (wide ? $('reactions').firstChild.getBoundingClientRect().right<=$('battleChatButton').getBoundingClientRect().left :
                    $('battleChatButton').getBoundingClientRect().right<=$('reactions').firstChild.getBoundingClientRect().left+1)
        }"""), (w,h)
        if w < 900:
            assert page.evaluate("""()=>{
                const icons=['#battleChatButton canvas','#reactions>button i','#audioSettings canvas']
                    .map(sel=>document.querySelector(sel))
                const rects=icons.map(el=>el.closest('button').getBoundingClientRect())
                return icons.every(el=>el.offsetWidth>=20 && el.offsetWidth<=24) &&
                    rects.every((r,i)=>r.width>=40 && r.right<=innerWidth && (!i||r.left>=rects[i-1].right-1))
            }""")
            page.click('#battleChatButton')
            assert page.get_attribute('#battleChatButton','aria-label')=='Chat'
        else:
            page.click('#battleNotice')
        page.fill('#battleText','Keep moving')
        page.press('#battleText','ArrowRight')
        page.press('#battleText','Escape')
        assert page.locator('#battleChat').is_hidden()
        assert page.evaluate("mode==='plan' && active==='robin' && pending?.to===22")
    # Preserve both a running preview and an incoming message while away.
    page.evaluate("""()=>{
        room.names[1]='The Lightning Challenger'
        room.chat.add({side:1,text:'Hello'})
        Object.defineProperty(document,'hidden',{configurable:true,value:true})
        document.dispatchEvent(new Event('visibilitychange'))
        room.chat.add({side:0,text:'Back soon'})
    }""")
    page.wait_for_timeout(4100)
    page.evaluate("""()=>{
        delete document.hidden
        document.dispatchEvent(new Event('visibilitychange'))
    }""")
    assert page.locator('#battleNotice .notices bdi').all_text_contents()==['Hello','Back soon']
    assert page.locator('#battleNotice strong').first.evaluate('el=>el.scrollWidth<=el.clientWidth')
    page.wait_for_selector('#battleNotice',state='hidden')
    # The waiting panel must never obscure the lock status or the controls.
    page.evaluate("room.canUnlock=true;waitForOpponent(true)")
    for w,h in [(390,844),(320,568),(900,540),(1440,900)]:
        resize(page,w,h,w>=900)
        assert page.evaluate("""()=>{
            const panel=$('battleChat').getBoundingClientRect()
            return panel.height>0 && panel.top+1>=$('events').getBoundingClientRect().bottom &&
                panel.bottom<=document.querySelector('footer').getBoundingClientRect().top+1
        }"""), (w,h)
    # Simulate two sends on a slow connection. Only one request should
    # be in flight, and neither response may change the next draft.
    for text in ['First','Second']:
        page.fill('#battleText',text)
        page.press('#battleText','Enter')
        assert page.input_value('#battleText')==''
    page.fill('#battleText','Next draft')
    assert page.evaluate("room.sends.length===1 && room.sends[0].message.text==='First'")
    for i in range(2):
        page.evaluate("""i=>{
            const {message,done}=room.sends[i]
            room.chat.update([{...message,side:0,seq:i+1}])
            done()
        }""",i)
    assert page.input_value('#battleText')=='Next draft'
    assert page.locator('#battleLog .outgoing').count()==0
    assert page.locator('#battleLog p bdi:last-child').all_text_contents()[-2:]==['First','Second']
    page.evaluate("mode='plan';render()")
    page.evaluate('leaveRoom()')
    assert not page.locator('#battleChatButton').count()
    page.keyboard.press('ArrowRight')
    page.wait_for_function("mode==='ready' && orders.robin.to===22")
    # A hidden Trojan Horse passenger must not leak through either meter.
    page.evaluate("""()=>{
        const s=createMatch([starter,starter],42)
        s.round=10
        s.teams[0].energy=9
        s.teams[1].hand=['mulan']
        const u=spawn('odysseus',25,true)
        s.board[u.id]=u
        enterRound(s);cancelLab()
        const horse=legal(start,u,s.round,planIndex()).find(o=>o.passenger==='mulan')
        botPlan={orders:{[u.id]:horse},drops:[]}
        reveal();pauseFilm()
    }""")
    check_ranks(page, [0, 1], [9, None])
    page.evaluate('endRound()')
    check_ranks(page, [0, 1], [9, None])
    page.evaluate('enterRound(nextState);cancelLab()')
    check_ranks(page, [0, 2], [9, 4])
    assert not errors, errors
    browser.close()
    print('Desktop and mobile layout, board hits, summons, inspection and orders passed.')
