"""Private server rooms. Start local Wrangler first or pass the deployed board URL."""
import re,sys
from playwright.sync_api import sync_playwright
from preview import base,launch
from play import button,mode,lock,check_reactions,check_battle_chat,send_chat,inspect_locked

url=sys.argv[1] if len(sys.argv)>1 else base+'play/'
with sync_playwright() as pw:
    browser=launch(pw)
    errors=[]
    def player():
        page=browser.new_context(viewport={'width':375,'height':667},has_touch=True,is_mobile=True).new_page()
        page.set_default_timeout(18000)
        page.on('pageerror',lambda e:(errors.append(str(e)),print(e)))
        return page
    host,guest=player(),player()
    host.goto(url)
    host.locator('[data-mode-choice=friends]').click()
    host.locator('[data-mode-choice=invite]').click()
    host.wait_for_selector('#inviteActions')
    invite=host.locator('#invite').input_value()
    code=invite.split('#')[-1]
    assert re.fullmatch('[A-HJ-NP-Z2-9]{8}',code)
    assert host.inner_text('#roomCode')==code and host.url==invite
    host.click('#editName')
    host.fill('#playerName','Selene')
    host.click('#nameForm button:first-of-type')
    host.wait_for_function("$('editName').textContent==='Selene'")
    host.click('[data-map=valley]')
    host.wait_for_function('valley')
    host.click('#browseDeck')
    host.click('[data-pick="0"]')
    host.click('#begin')
    host.click('#readyUp')
    host.wait_for_function("$('ownStatus').textContent==='Ready'")
    host.reload()
    host.wait_for_selector('#inviteActions')
    assert host.evaluate('valley')
    assert host.inner_text('#editName')=='Selene'
    assert host.locator('#selectedName').text_content()=='First Light'
    assert host.locator('#readyUp').text_content()=='Unready'
    host.click('#readyUp')
    host.wait_for_function("$('ownStatus').textContent==='Deck selected'")
    host.click('#browseDeck')
    assert host.locator('#invite').input_value()==invite
    declined=player()
    declined.goto(url)
    declined.click('[data-mode-choice=friends]')
    declined.fill('#joinCode',code.lower())
    declined.set_viewport_size({'width':375,'height':600})
    declined.wait_for_function("document.activeElement===$('joinCode') && $('joinCode').value.length===8")
    declined.press('#joinCode','Enter')
    declined.wait_for_selector('#admission')
    host.wait_for_function("$('requestLabel').textContent.includes('Guest')")
    host.click('#menuBack')
    host.click('#declineGuest')
    declined.get_by_text('The host declined your request.',exact=True).wait_for()
    declined.close()
    host.wait_for_selector('#inviteActions')
    guest.goto(invite)
    guest.wait_for_selector('#admission')
    assert guest.locator('#chatText').is_disabled()
    guest.click('#editName')
    guest.fill('#playerName','Atlas')
    guest.press('#playerName','Enter')
    host.wait_for_function("$('rivalName').textContent==='Atlas'")
    assert guest.inner_text('#rivalName')=='Opponent'
    guest.click('#nextDeck')
    assert guest.locator('#readyUp').is_disabled()
    guest.reload()
    guest.wait_for_selector('#admission')
    assert guest.inner_text('#editName')=='Atlas'
    host.wait_for_selector('#acceptGuest')
    assert guest.inner_text('#requestLabel').startswith(host.inner_text('#requestLabel'))
    host.click('#acceptGuest')
    host.click('#browseDeck')
    guest.wait_for_function("$('inviteState')?.textContent==='2 / 2 players'")
    assert guest.evaluate('valley')
    assert guest.locator('[data-map]:visible').count()==0
    assert guest.inner_text('#guestMap').lower()=='laurel falls'
    guest.locator('#lineup button').first.tap()
    assert 'Mulan' in guest.inner_text('#lineupPreview')
    guest.touchscreen.tap(185,300)
    assert guest.locator('#lineupPreview').is_hidden()
    assert guest.inner_text('#rivalName')=='Selene'
    guest.click('#editName')
    guest.fill('#playerName','Écho')
    guest.press('#playerName','Enter')
    guest.wait_for_function("$('editName').textContent==='Écho'")
    guest.fill('#chatText','Ready?')
    guest.press('#chatText','Enter')
    host.wait_for_function("$('messages').textContent.includes('Ready?')")
    assert host.locator('#messages b').text_content()=='Écho'
    assert host.locator('#premades').is_visible()
    host.click('[data-pick="0"]')
    host.click('#begin')
    host.click('#readyUp')
    guest.wait_for_function("$('otherStatus').textContent==='Ready'")
    assert guest.evaluate('!room.game')
    guest.click('#browseDeck')
    guest.click('[data-pick="1"]')
    guest.locator('#deckStrip button').first.tap()
    assert 'Mulan' in guest.inner_text('#deckPreview')
    host.click('[data-map=strand]')
    guest.wait_for_function('!valley')
    assert guest.evaluate("deckPick===1 && !$('deckPreview').hidden")
    guest.locator('#deckStrip button').first.tap()
    assert guest.locator('#deckPreview').is_hidden()
    host.click('[data-map=valley]')
    guest.wait_for_function('valley')
    host.click('#readyUp')
    guest.wait_for_function("$('otherStatus').textContent==='Ready'")
    guest.click('#begin')
    guest.click('#readyUp')
    for p in (guest,host):
        mode(p,'deal')
        assert p.evaluate("valley && $('strand').hidden && $('valley').disabled")
        assert p.evaluate('room.saved && room.match.teams[1-room.side].hand.length===0')
    assert host.inner_text('#ownSide')==guest.inner_text('#theirSide')=='Selene'
    assert guest.inner_text('#ownSide')==host.inner_text('#theirSide')=='Écho'
    print('Two authenticated seats, named requests and reload while inviting')
    check_reactions(host,guest)
    check_battle_chat(host,guest)
    # Simulate a dropped response, then retry the same ticket. A later
    # draft (even identical text) must survive either acknowledgment.
    guest.click('#battleChatButton')
    guest.evaluate("""()=>{
        const original=window.fetch
        window.fetch=async (url,options)=>{
            if(!options?.body||JSON.parse(options.body).type!=='chat')return original(url,options)
            window.fetch=original
            await original(url,options)
            await new Promise(done=>window.loseResponse=done)
            throw Error('lost response')
        }
    }""")
    send_chat(guest,'Slow reply')
    guest.fill('#battleText','Slow reply')
    guest.wait_for_function("window.loseResponse && document.querySelector('#battleLog .outgoing')")
    guest.evaluate("loseResponse()")
    guest.get_by_role('button',name='Retry',exact=True).click()
    guest.wait_for_selector('#battleLog .outgoing',state='detached')
    assert guest.input_value('#battleText')=='Slow reply'
    for page in (guest,host):
        page.wait_for_function("$('battleLog').textContent.includes('Slow reply')")
        assert page.locator('#battleLog p').filter(has_text='Slow reply').count()==1
    guest.click('#closeChat')
    guest.locator('[data-card=mulan]').click()
    for _ in range(2):
        guest.locator('#hit [data-k="21"]').click()
    guest.wait_for_function('summons.length===1')
    guest.locator('#watch').click()
    guest.locator('#saveExit').click()
    guest.locator('#resumeDuel').click()
    mode(guest,'deal')
    assert guest.evaluate("summons[0].id==='mulan' && summons[0].k===21")
    button(guest,'Undo')
    print('Save and exit restored the private draft')
    for i in range(7):
        lock(guest,i)
        guest.wait_for_function("mode==='waiting' && $('chapter').innerText.includes('Orders locked')")
        if i==0:
            assert guest.locator('#battleChat.docked').is_visible()
            send_chat(guest,'Your move')
            host.wait_for_function("$('battleLog').textContent.includes('Your move')")
            guest.click('#muteNotices')
            guest.reload()
            mode(guest,'waiting')
            assert guest.evaluate('valley && room.match.round===1')
            assert guest.inner_text('#ownSide')=='Écho'
            assert 'Your move' in guest.locator('#battleLog').text_content()
            assert guest.locator('#battleNotice').is_hidden()
            assert guest.locator('#muteNotices').get_attribute('aria-pressed')=='true'
            assert host.locator('#muteNotices').get_attribute('aria-pressed')=='false'
            guest.get_by_role('button',name='Cancel lock',exact=True).click()
            mode(guest,'deal')
            assert guest.evaluate("summons[0]?.k===21 && $('battleChat').hidden")
            guest.click('#tools .go')
            guest.wait_for_function("mode==='waiting' && room.canUnlock")
            print('Reload, cancel and relock retained the move')
        if i==4:
            inspect_locked(guest)
        if i==1:
            guest.context.set_offline(True)
        if i==2:
            # Close the page completely, preserving only the browser profile.
            ctx=guest.context
            spare=ctx.new_page()
            guest.close()
            guest=spare
            guest.on('pageerror',lambda e:errors.append(str(e)))
        lock(host)
        mode(host,'film')
        button(host,'Pause')
        if i==1:
            guest.context.set_offline(False)
            guest.evaluate("window.dispatchEvent(new Event('online'))")
        if i==2:
            guest.goto(url)
            guest.locator('#resumeDuel').click()
        if i==3:
            mode(guest,'film')
            button(guest,'Pause')
            host.reload()
        for p in (guest,host):
            mode(p,'film')
            button(p,'Skip')
            assert p.evaluate("mode==='end' && $('leftLost').textContent==='0' && $('rightLost').textContent==='0'")
            if i<6:
                button(p,'Next round')
                mode(p,'deal')
                assert p.evaluate('state.round')==i+2
        print('Round',i+1,'passed')
    assert host.evaluate('nextState.winner')==1
    assert guest.evaluate('nextState.winner')==0
    button(guest,'Rematch')
    guest.get_by_text('Waiting for opponent…',exact=True).wait_for()
    guest.reload()
    guest.get_by_text('Waiting for opponent…',exact=True).wait_for()
    button(host,'Rematch')
    for p in (host,guest):
        mode(p,'deal')
        assert 'Your move' in p.locator('#battleLog').text_content()
        assert p.evaluate('valley && room.game===2&&state.round===1')
    # Lock without a connection and recover from a reload before the ACK.
    guest.context.set_offline(True)
    lock(guest,0)
    mode(guest,'waiting')
    guest.context.set_offline(False)
    guest.reload()
    guest.wait_for_function("mode==='waiting' && $('chapter').innerText.includes('Orders locked')")
    lock(host)
    mode(host,'film')
    assert host.evaluate("nextState.round===2 && scene.final['r-mulan'].k===27")
    guest.evaluate('returnLobby()')
    host.get_by_text('This duel expired or your opponent left.',exact=True).wait_for()
    assert not errors,errors
    print('App return, closed tab, replay recovery, win, rematch and explicit exit passed')
    browser.close()
