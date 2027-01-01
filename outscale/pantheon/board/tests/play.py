"""Check dist/play in Chromium. No external signaling service needed.

Only the PeerJS transport is substituted. Each page runs the real menu, engine,
seal/verify handshake, private draw, ticket flow, playback and rematch code.
"""
from playwright.sync_api import sync_playwright
from preview import base, launch

transport = """
class Events extends EventTarget {
 on(type,f){this.addEventListener(type,e=>f(e.detail))}
 emit(type,detail){this.dispatchEvent(new CustomEvent(type,{detail}))}
}
class Channel extends Events {
 constructor(id,guest){
  super()
  this.pipe=new BroadcastChannel(id)
  this.pipe.onmessage=({data})=>{
   if(data==='ready'){this.open=true;this.emit('open')}
   else this.emit('data',data)
  }
  if(!guest)queueMicrotask(()=>{this.send('ready');this.open=true;this.emit('open')})
 }
 send(msg){this.pipe.postMessage(msg)}
}
window.Peer=class extends Events {
 constructor(id){
  super()
  this.incoming=new BroadcastChannel('signal-'+id)
  this.incoming.onmessage=()=>this.emit('connection',this.channel=new Channel(id,false))
  queueMicrotask(()=>this.emit('open'))
 }
 connect(id){
  this.outgoing=new BroadcastChannel('signal-'+id)
  this.channel=new Channel(id,true)
  this.outgoing.postMessage('join')
  return this.channel
 }
 destroy(){this.incoming.close();this.outgoing?.close();this.channel?.pipe.close()}
}
"""


def button(page, text):
    el = page.locator("button:visible").and_(page.get_by_text(text, exact=True))
    el.dispatch_event('click')


def mode(page, state):
    page.wait_for_function("mode==='" + state + "' && $('sheet').hidden")


def lock(page, step=None):
    mode(page, 'deal')
    if step == 0:
        page.locator('[data-card=mulan]').click()
        assert page.inner_text('#powerInfo') == page.evaluate('cards.mulan[6]')
        assert page.evaluate('!summons.length && available()===3')
        for _ in range(2):
            page.locator('#hit [data-k="21"]').click()
        page.wait_for_function('summons.length===1')
    page.locator('#tools .go').click()
    if step:
        mode(page, 'plan')
        for _ in range(2):
            assert page.locator('#focusMark[data-fighter=mulan]').is_visible()
            assert page.locator('#hit button[aria-current=true]').count() == 1
            page.locator(f'#hit [data-k="{21+step}"]').click()
        mode(page, 'ready')
        assert page.locator('#focusMark').is_hidden()
        assert page.locator('#order-mulan').is_visible()
        button(page, 'Lock in')


def check_touch_preview(browser):
    phone = browser.new_page(viewport=dict(width=390, height=844), has_touch=True, is_mobile=True)
    phone.goto(base+'play/')
    phone.tap('[data-mode-choice=bot]')
    phone.tap('#tools .go')
    phone.tap('[data-pick="10"]')
    fighters = phone.locator('#deckStrip button')
    preview = phone.locator('#deckPreview')
    fighters.first.tap()
    assert 'Odysseus' in preview.inner_text()
    assert preview.get_attribute('data-rarity') == 'Rare'
    fighters.nth(1).tap()
    assert preview.get_attribute('data-rarity') == 'Mythic'
    fighters.last.tap()
    assert 'Alice' in preview.inner_text()
    fighters.last.tap()
    assert preview.is_hidden()
    fighters.first.tap()
    box = preview.bounding_box()
    phone.touchscreen.tap(box['x'] + box['width']/2, box['y'] + box['height']/2)
    assert preview.is_hidden() and phone.evaluate('deckPick===10')
    phone.tap('#begin')
    mode(phone, 'deal')
    check_pinned_picker(phone)
    phone.set_viewport_size(dict(width=320, height=568))
    phone.route("**/peerjs-1.5.5.min.js", lambda route: route.fulfill(
        content_type='application/javascript', body=transport))
    phone.reload()
    phone.tap('[data-mode-choice=friends]')
    phone.tap('[data-mode-choice=invite]')
    phone.tap('#selectedName')
    phone.wait_for_selector('#premades')
    assert phone.evaluate('!room.game')
    phone.close()


def check_pinned_picker(phone):
    # Wait for the board's ResizeObserver after rotating or toggling the picker.
    def positions():
        return phone.evaluate("""async()=>{
            await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
            const root=document.scrollingElement
            if(scrollX||scrollY||root.scrollHeight>innerHeight||root.scrollWidth>innerWidth)
                throw Error('The battle page must fit without scrolling')
            return [...document.querySelectorAll(
                'nav,#watch,#reactions>button,.audioControls,#field,#hit button,#dock,#hand,footer'
            )].map(el=>el.getBoundingClientRect().toJSON())
        }""")

    for w,h in [(320,568),(390,844),(844,390),(768,1024),(1024,768)]:
        phone.set_viewport_size(dict(width=w, height=h))
        before = positions()
        phone.tap('#reactions>button')
        assert positions() == before, (w, h, 'open')
        choices = phone.locator('#reactionPicker button').evaluate_all('els=>els.map(el=>el.dataset.reaction)')
        assert choices == ['laugh', 'cry', 'mad', 'shock']
        for reaction in choices:
            phone.tap('[data-reaction='+reaction+']')
            assert positions() == before, (w, h, reaction)
        assert phone.evaluate("""()=>{
            const field=$('field').getBoundingClientRect()
            const bubble=document.querySelector('.reactionBubble').getBoundingClientRect()
            const bar=Math.round(foot(0)[1])-unitSize('robin')-6
            return bubble.bottom < field.top + bar*field.width/420
        }"""), (w, h, 'top row health')
        assert phone.locator('#reactionPicker').is_visible()
        phone.tap('#reactions>button')
        assert positions() == before, (w, h, 'close')
    print('Pinned reactions keep the board and hand fixed on touch screens', flush=True)


def play(browser):
    errors = []
    ctx = browser.new_context()
    host, guest = ctx.new_page(), ctx.new_page()
    for p in (host, guest):
        p.on('pageerror', lambda e: (errors.append(str(e)), print(e, flush=True)))
        p.set_default_timeout(5500)
    guest.set_viewport_size({'width': 375, 'height': 667})
    host.goto(base+'play/')
    host.wait_for_function("document.querySelectorAll('.animated').length===6")
    assert host.evaluate("""()=>presets.length===12&&new Set(presets.map(p=>p[0])).size===12&&
        presets.every(([,desc,list])=>desc&&createMatch([list,starter],0).teams[0].hand[0]===list[0])""")
    # Control only the independent rival roll. Keep normal deal randomness.
    host.evaluate("""()=>{
        const random=crypto.getRandomValues.bind(crypto)
        const rolls=[7,4,6,5]
        crypto.getRandomValues=values=>{
            random(values)
            if(values instanceof Uint32Array && values.length===2)values[1]=rolls.shift()
            return values
        }
    }""")
    for level, rival in [('easy','balanced'), ('normal','rush'), ('hard','build'), ('expert','defense')]:
        host.locator('[data-mode-choice=bot]').click()
        host.locator('[data-level='+level+']').click()
        button(host, 'Choose deck')
        if level == 'easy':
            for i in range(6,12):
                host.locator('[data-pick="'+str(i)+'"]').click()
                assert host.evaluate('''i=>deckPick===i&&$('deckStrip').querySelectorAll('button').length===10&&
                    $('deckStrip').querySelector('img').alt===heroName(presets[i][2][0])''',i)
            fighters = host.locator('#deckStrip button')
            preview = host.locator('#deckPreview')
            fighters.first.hover()
            assert 'Hermes' in preview.inner_text()
            assert preview.get_attribute('data-rarity') == 'Legendary'
            box = preview.bounding_box()
            assert box['y'] + box['height'] <= fighters.first.bounding_box()['y']
            fighters.nth(1).hover()
            assert preview.get_attribute('data-rarity') == 'Common'
            assert preview.locator('img').get_attribute('src') == host.evaluate('portraits.mulan')
            assert host.evaluate("""()=>{
                const [name,c,hp,atk,rng,skill,info]=cards.mulan, text=$('deckPreview').innerText
                return [name,c+' energy',hp+' HP',atk+' ATK','Range '+rng,skill,info].every(s=>text.includes(s))
            }""")
            host.locator('#alter').hover()
            assert preview.is_hidden()
            fighters.first.focus()
            host.keyboard.press('Tab')
            assert 'Mulan' in preview.inner_text()
            host.keyboard.press('Escape')
            assert preview.is_hidden() and fighters.first.is_visible()
            host.locator('[data-pick="0"]').click()
            host.locator('.custom').click()
            assert host.locator('#grid [data-unit]').count() == 90
            for tier, count in [('Common', 45), ('Rare', 24), ('Legendary', 15), ('Mythic', 6)]:
                host.locator('#reachFilter').select_option(tier)
                assert host.locator('#grid [data-unit]:visible').count() == count
            host.locator('[data-unit=zeus]').click()
            assert host.locator('#inspect [data-rarity=Mythic]').is_visible()
            host.locator('#reachFilter').select_option('1')
            host.locator('#searchFighter').fill('mulan')
            assert host.locator('#grid [data-unit]:visible').count() == 1
            button(host, 'Cancel')
            button(host, 'Customize')
            host.locator('[data-unit=robin]').click()
            button(host, 'Make captain')
            button(host, 'Save deck')
        button(host, 'Start duel')
        mode(host, 'deal')
        assert host.evaluate("rivalLevel") == level
        assert host.evaluate("""rival=>profile===rival && state.teams[1].captain===styles[rival].deck[0] &&
            $('theirSide').textContent===styles[rival].name.slice(4)""", rival)
        if level == 'easy':
            assert host.evaluate("hand[0]") == 'robin'
        if level == 'expert':
            assert host.evaluate('labBudget') == 672
        host.locator('#tools .go').click()
        button(host, 'Skip')
        button(host, 'Next round')
        assert host.evaluate('profile') == rival
        button(host, 'Guide')
        button(host, 'Leave duel')
        button(host, 'Confirm exit')
    host.evaluate("delete crypto.getRandomValues")
    print("All difficulties, random rivals and deck builder passed",flush=True)
    # Count each confirmed attacker once, including the last order at ready.
    # Revising one order leaves the other fighter's check and sword intact.
    host.evaluate("""()=>{
        const s=createMatch([starter,starter],42)
        s.round=13
        for(const u of [spawn('leonidas',23),spawn('robin',38,false,1),spawn('tin',24,true)])s.board[u.id]=u
        enterRound(s);cancelLab()
    }""")
    # A wounded fighter occupies one slot, just like a full-health fighter.
    assert host.locator('header .fighters').all_text_contents() == ['Fighters 2/5', 'Fighters 1/5']
    target = host.locator('#hit [data-k="24"]')
    swords = host.locator('#attacks-r-tin')
    target.click()
    assert host.inner_text('#powerInfo') == host.evaluate('cards.tin[6]')
    assert host.evaluate("pending.victim==='r-tin' && !orders.leonidas")
    assert host.text_content('#desc b').startswith('Leonidas → Tin')
    assert host.text_content('#desc span').startswith('Target HP ')
    host.locator('.backOrders').click()
    assert host.evaluate("action==='hit' && !pending && !orders.leonidas")
    target.click()
    assert host.locator('.orderPin, .attackPin').count() == 0
    target.click()
    assert host.locator('#order-leonidas').is_visible()
    assert swords.get_attribute('data-count') == '1'
    assert 'Order set' in host.locator('#hit [data-k="23"]').get_attribute('aria-label')
    host.wait_for_selector('#actorPose:visible')
    assert host.evaluate("""()=>{
        const tile=$('u-robin').querySelector('.poseSheet')
        return active==='robin' && tile.dataset.pose==='wounded' && tile.toDataURL()===$('actorPose').toDataURL()
    }""")
    target.click()
    assert swords.get_attribute('data-count') == '1'
    target.click()
    assert swords.get_attribute('data-count') == '2'
    button(host, 'Edit')
    assert swords.get_attribute('data-count') == '1'
    assert host.locator('#order-leonidas').is_visible()
    host.locator('#hit [data-k="23"]').click()
    assert host.locator('.orderPin, .attackPin').count() == 0
    host.evaluate("returnLobby()")
    print("Order confirmation, portrait and revision passed", flush=True)
    host.locator('[data-mode-choice=friends]').click()
    host.locator('[data-mode-choice=local]').click()
    host.locator('[data-pick="0"]').dblclick()
    assert host.locator('#proceed').is_visible() and host.locator('#premades').count()==0
    button(host, 'Choose deck')
    host.locator('[data-pick="2"]').click()
    button(host, 'Start duel')
    button(host, 'Ready')
    lock(host, 0)
    assert not host.locator('#hand').is_visible()
    button(host, 'Ready')
    assert host.inner_text('#theirSide') == 'Opponent'
    assert host.evaluate("hand[0]") == 'zeus'
    lock(host)
    button(host, 'Skip')
    assert host.evaluate("scene.final['r-mulan'].k") == 27
    button(host, 'Pass device')
    button(host, 'Watch round')
    button(host, 'Skip')
    button(host, 'Next round')
    assert host.evaluate("state.board.mulan.k") == 21
    lock(host, 1)
    button(host, 'Ready')
    lock(host)
    button(host, 'Skip')
    button(host, 'Pass device')
    button(host, 'Watch round')
    button(host, 'Skip')
    assert host.evaluate("scene.final.mulan.k") == 22
    print("Private pass and play passed",flush=True)
    ctx.route("**/peerjs-1.5.5.min.js", lambda route: route.fulfill(
        content_type='application/javascript', body=transport))
    host.reload()
    host.locator('[data-mode-choice=friends]').click()
    host.locator('[data-mode-choice=invite]').click()
    host.wait_for_selector("#inviteActions")
    guest.goto(base+'play/#duel='+'1'*32)
    guest.get_by_text('Invite expired', exact=True).wait_for()
    button(guest, 'Back to lobby')
    link=host.locator('#invite').input_value()
    assert '#p=' in link and len(link.split('#p=')[1])==22
    guest.goto(link)
    lobby(host,guest)
    check_reactions(host,guest)
    check_battle_chat(host,guest)
    complete_duel(host, guest)
    assert not errors, errors


def lobby(host, guest):
    for p in (host,guest):
        p.locator('#inviteState').get_by_text('2 / 2 players').wait_for()
        assert p.evaluate("!room.game && $('duelLobby').open")
        assert p.locator('#readyUp').text_content() == 'Select First Light'
    guest.click('#editName')
    guest_name='The Lightning Challenger'
    assert guest.locator('#playerName').evaluate('el=>el.maxLength')==len(guest_name)==24
    guest.fill('#playerName',guest_name)
    guest.press('#playerName','Enter')
    host.wait_for_function("name=>$('rivalName').textContent===name",arg=guest_name)
    portrait = host.locator('#lineup button').first
    portrait.hover()
    assert 'Mulan' in host.inner_text('#lineupPreview')
    portrait.click()
    host.mouse.move(20,20)
    assert host.locator('#lineupPreview').is_visible()
    host.keyboard.press('Escape')
    host.wait_for_selector('#lineupPreview',state='hidden')
    assert host.locator('#readyUp').text_content()=='Select First Light'
    host.click('#selectedName')
    guest.fill('#chatText','<b>Good luck!</b>')
    guest.press('#chatText','Enter')
    host.wait_for_function("""$('messages').textContent.includes('<b>Good luck!</b>')""")
    assert host.locator('#messages b').text_content()==guest_name
    guest.wait_for_function("$('messages').textContent.includes('Good luck!') && !$('messages').querySelector('small')")
    assert host.locator('#premades').is_visible()
    host.locator('[data-pick="0"]').dblclick()
    assert host.locator('#readyUp').text_content()=='Ready up'
    assert host.locator('#ownStatus').text_content()=='Deck selected'
    host.click('#readyUp')
    host.wait_for_selector('#selectedName:disabled')
    guest.wait_for_function("$('otherStatus').textContent==='Ready'")
    assert guest.evaluate('!room.game')
    host.click('#readyUp')
    guest.wait_for_function("$('otherStatus').textContent==='In lobby'")
    guest.click('#browseDeck')
    host.click('[data-map=valley]')
    guest.wait_for_function('valley')
    assert guest.locator('#premades').is_visible()
    guest.click('[data-pick="1"]')
    guest.click('#begin')
    guest.click('#readyUp')
    host.wait_for_function("$('otherStatus').textContent==='Ready'")
    host.click('[data-map=strand]')
    guest.wait_for_function("!valley && $('ownStatus').textContent==='Deck selected'")
    host.click('[data-map=valley]')
    guest.wait_for_function('valley')
    guest.click('#readyUp')
    host.wait_for_function("$('otherStatus').textContent==='Ready'")
    host.click('#readyUp')
    for p in (host, guest):
        mode(p,'deal')
        assert p.evaluate("valley && $('strand').hidden && $('valley').disabled")
        assert p.locator('#duelLobby').count()==0
    for p,side in [(host,'theirSide'),(guest,'ownSide')]:
        label=p.locator(f'#{side} bdi')
        assert label.text_content()==guest_name
        assert label.evaluate('el=>el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight')
    print('Lobby chat, deck selection and mutual readiness passed',flush=True)


def send_chat(page,text):
    page.fill('#battleText',text)
    page.press('#battleText','Enter')
    page.wait_for_function("!$('battleText').value")


def check_battle_chat(host,guest):
    for page in (host,guest):
        assert page.locator('#battleLog p').count()==1
        assert page.locator('#battleNotice').is_hidden()
    host.click('#battleChatButton')
    send_chat(host,'<b>First</b>')
    guest.wait_for_selector('#battleNotice')
    guest.wait_for_timeout(1250)
    send_chat(host,'Second')
    guest.wait_for_function("$('battleNotice').querySelectorAll('.notices bdi').length===2")
    assert guest.locator('#battleNotice .notices bdi').all_text_contents()==['<b>First</b>','Second']
    assert not guest.locator('#battleLog b').count()
    guest.wait_for_function("$('battleNotice').querySelector('.notices bdi')?.textContent==='Second'")
    guest.wait_for_selector('#battleNotice',state='hidden')
    assert guest.locator('#battleChatButton.unread').count()==1
    for i in range(5):
        send_chat(host,'Quick '+str(i))
    guest.wait_for_function("$('battleNotice').textContent.includes('Quick 4')")
    assert guest.locator('#battleNotice .notices bdi').all_text_contents()==['Quick 3','Quick 4']
    assert guest.inner_text('#battleNotice small')=='+3 more'
    assert guest.evaluate("""()=>{
        const box=$('battleNotice').getBoundingClientRect(),field=$('field').getBoundingClientRect()
        return box.left>=field.left && box.right<=field.right &&
            box.bottom<=field.top+topY*field.width/420 && mode==='deal'
    }""")
    guest.click('#battleNotice')
    assert guest.locator('#battleChat').is_visible()
    assert guest.locator('#battleLog p').count()==8
    assert not guest.locator('#battleChatButton.unread').count()
    guest.click('#muteNotices')
    guest.click('#closeChat')
    send_chat(host,'Quiet')
    guest.wait_for_function("$('battleLog').textContent.includes('Quiet')")
    assert guest.locator('#battleNotice').is_hidden()
    guest.click('#battleChatButton')
    guest.click('#muteNotices')
    send_chat(guest,'Got it')
    host.wait_for_function("$('battleLog').textContent.includes('Got it')")
    host.wait_for_function("$('battleNotice').textContent.includes('Got it')")
    guest.wait_for_selector('#battleNotice .mine')
    assert guest.locator('#battleNotice .mine bdi').inner_text()=='Got it'
    for page in (host,guest):
        page.click('#closeChat')
    print('Battle chat history, independent fades, bursts, mute and reply passed',flush=True)


def check_reactions(host, guest):
    # Reactions can overlap while both players are still drafting.
    for page in (host, guest):
        page.evaluate("reactions.receive(room,'react:42:mad');reactions.receive(room,'react:1:unknown')")
        assert not page.locator('.reaction i').count()
    for sender, receiver, name, label in [(host, guest, 'mad', 'Angry'), (guest, host, 'shock', 'Surprised')]:
        sender.click('#reactions>button')
        sender.click('[data-reaction='+name+']')
        sender.get_by_role('img', name='You · '+label).wait_for()
        receiver.get_by_role('img', name='Opponent · '+label).wait_for(timeout=3000)
        assert sender.locator('#reactionPicker').is_visible()
        receiver.evaluate("window.previousIcon=document.querySelector('.reaction.foe i')")
        sender.click('[data-reaction='+name+']')
        receiver.wait_for_function("!previousIcon.isConnected", timeout=1000)
        receiver.get_by_role('img', name='Opponent · '+label).wait_for(timeout=1000)
        sender.click('#reactions>button')
        assert sender.locator('#reactionPicker').is_hidden()
    # The first two-second clip can expire during the other seat's picker
    # and replay checks. Start a fresh pair together and observe both seats.
    for page in (host, guest):
        page.click('#reactions>button')
        page.wait_for_function("!document.querySelector('.reaction i')")
    host.dispatch_event('[data-reaction=mad]', 'click')
    guest.dispatch_event('[data-reaction=shock]', 'click')
    for page in (host, guest):
        page.wait_for_function("document.querySelectorAll('.reaction i').length===2")
        assert page.evaluate("""()=>{
            const [mine,theirs]=[...document.querySelectorAll('.reactionBubble')].map(el=>el.getBoundingClientRect())
            const field=$('field').getBoundingClientRect(),center=field.left+field.width/2
            return mine.right<center && theirs.left>center
        }""")
        assert page.evaluate("mode==='deal' && state.round===1 && !summons.length")
    for page in (host, guest):
        page.click('#reactions>button')
    print('Both seats see simultaneous Kraken reactions', flush=True)


def inspect_locked(page, rival=False):
    mode(page, 'waiting')
    assert page.locator('#battleChat.docked').is_visible()
    page.fill('#battleText','Draft while waiting')
    snapshot = page.evaluate('JSON.stringify([orders,summons,room.secret])')
    tile = page.locator('#hit button[aria-label*="Mulan"]')
    tile.click()
    mode(page, 'inspect')
    assert page.inner_text('#powerInfo') == page.evaluate('cards.mulan[6]')
    assert page.locator('#battleChat').is_hidden()
    assert ('Rival' in page.text_content('#identity')) == rival
    assert page.locator('#commands').is_hidden()
    page.locator('#tools .quiet').click()
    mode(page, 'waiting')
    assert 'Orders locked' in page.inner_text('#chapter')
    assert page.locator('#battleChat.docked').is_visible()
    assert page.input_value('#battleText')=='Draft while waiting'
    page.locator('#hit [data-k="0"]').click()
    mode(page, 'waiting')
    page.click('#theirSide' if rival else '#ownSide')
    mode(page, 'inspect')
    page.keyboard.press('Escape')
    mode(page, 'waiting')
    assert page.evaluate('JSON.stringify([orders,summons,room.secret])') == snapshot
    # Leave the card open when the other player locks.
    tile.click()
    mode(page, 'inspect')


def complete_duel(host, guest):
    for i in range(7):
        print("Link round",i+1,flush=True)
        if i == 2:
            lock(host)
            inspect_locked(host, rival=True)
            lock(guest, i)
        else:
            lock(guest, i)
            mode(guest, 'waiting')
            assert guest.inner_text('#theirSide') == 'Opponent'
            assert guest.inner_text('#events') == 'Waiting for opponent…'
            host.wait_for_function('room.theirs')
            assert host.evaluate('room.match.teams[1].hand') == []
            if i in (0, 1):
                before = guest.evaluate('JSON.stringify([summons,orders])')
                seal = host.evaluate('room.theirs')
                guest.get_by_role('button', name='Cancel lock', exact=True).click()
                mode(guest, 'deal' if i == 0 else 'ready')
                assert guest.evaluate('JSON.stringify([summons,orders])') == before
                assert guest.evaluate('!room.secret && !room.sealed')
                assert host.evaluate('!room.theirs && !room.sent')
                button(guest, 'Lock in')
                mode(guest, 'waiting')
                host.wait_for_function('room.theirs')
                assert host.evaluate('room.theirs') != seal
            if i == 1:
                inspect_locked(guest)
            lock(host)
        for p in (guest, host):
            button(p, 'Skip')
            if i < 6:
                button(p, 'Next round')
    assert host.evaluate('nextState.winner') == 1
    assert guest.evaluate('nextState.winner') == 0
    for p in (guest,host):
        button(p, 'Rematch')
    for p in (guest,host):
        mode(p, 'deal')
        assert p.evaluate('room.game===2 && state.round===1')
    print("Link protocol, complete duel, win and rematch passed")


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = launch(playwright)
        try:
            check_touch_preview(browser)
            play(browser)
        finally:
            browser.close()
