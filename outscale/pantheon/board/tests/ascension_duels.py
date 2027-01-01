"""Run against dist/play built for either local Wrangler or offline peer play."""
from playwright.sync_api import sync_playwright
from preview import base, launch
from play import button, mode, transport


def captains(page, mine):
    page.wait_for_selector('#startPlanning')
    expected = ['zeus', 'mulan'] if mine == 'zeus' else ['mulan', 'zeus']
    assert page.evaluate("state.teams.map(t=>t.captain)") == expected
    assert page.evaluate("inAscension() && state.teams.every(t=>t.rank===1 && t.xp===0)")
    assert page.evaluate("state.teams[1].hand.length===0 && !state.teams.some(t=>t.pile.length)")
    assert page.locator('[data-leader]').evaluate_all("els=>els.map(el=>el.dataset.leader)") == expected
    page.click('#startPlanning')
    mode(page, 'deal')


def choose(page, opponent):
    page.click('[data-rules=ascension]')
    page.click('[data-mode-choice=friends]')
    page.click(f'[data-mode-choice={opponent}]')


def lock(page, step=None):
    mode(page, 'deal')
    if step == 0:
        page.click('[data-card=mulan]')
        for _ in range(2):
            page.click('#hit [data-k="21"]')
    page.click('#tools .go')
    if step:
        mode(page, 'plan')
        for _ in range(2):
            page.click(f'#hit [data-k="{21+step}"]')
        mode(page, 'ready')
        button(page, 'Lock in')


def pass_game(page):
    choose(page, 'local')
    page.locator('[data-pick="2"]').dblclick()
    button(page, 'Choose deck')
    page.click('[data-pick="0"]')
    button(page, 'Start duel')
    button(page, 'Ready')
    captains(page, 'zeus')
    lock(page)
    assert not page.locator('#hand').is_visible()
    button(page, 'Ready')
    captains(page, 'mulan')
    lock(page, 0)
    button(page, 'Skip')
    button(page, 'Pass device')
    button(page, 'Watch round')
    button(page, 'Skip')
    button(page, 'Next round')
    assert page.evaluate("state.board['r-mulan'].rank===1 && state.board['r-mulan'].k===27")
    print('Private pass-and-play setup, both reveals and first round passed', flush=True)


def online(host, guest, saved):
    choose(host, 'invite')
    host.wait_for_selector('#inviteActions')
    guest.goto(host.input_value('#invite'))
    if saved:
        guest.wait_for_selector('#admission')
        assert guest.evaluate('ascensionSelected()')
        host.click('#acceptGuest')
    for p in (host, guest):
        p.wait_for_function("ascensionSelected() && $('inviteState').textContent==='2 / 2 players'")
        assert p.inner_text('#duelTitle').lower() == 'ascension'
    host.click('#browseDeck')
    host.click('[data-pick="2"]')
    host.click('#begin')
    host.click('#readyUp')
    guest.wait_for_function("$('otherStatus').textContent==='Ready'")
    assert guest.evaluate('!room.match && !room.rivalCaptain')
    guest.click('#readyUp')
    guest.click('#readyUp')
    captains(host, 'zeus')
    captains(guest, 'mulan')
    for i in range(7):
        if i == 4:
            guest.locator('.captainBadge').first.click()
            guest.click('#promoteCaptain')
            assert guest.evaluate("promoteQueued && available()===7")
        lock(guest, i)
        guest.wait_for_function("mode==='waiting' && room.canUnlock")
        if i == 4:
            if saved:
                guest.reload()
                guest.wait_for_function("mode==='waiting' && room.canUnlock")
            button(guest, 'Cancel lock')
            mode(guest, 'ready')
            assert guest.evaluate("promoteQueued && available()===7")
            button(guest, 'Lock in')
            mode(guest, 'waiting')
            assert host.evaluate('!promoteQueued && state.teams[1].rank===1')
        lock(host)
        for p in (guest, host):
            mode(p, 'film')
            button(p, 'Skip')
            if i == 4:
                assert p.evaluate("Object.values(scene.final)[0].rank===2")
            if i < 6:
                button(p, 'Next round')
                mode(p, 'deal')
    assert guest.evaluate('nextState.winner===0')
    assert host.evaluate('nextState.winner===1')
    button(host, 'Rematch')
    button(guest, 'Rematch')
    captains(host, 'zeus')
    captains(guest, 'mulan')
    guest.evaluate('returnLobby()')
    assert guest.evaluate('!ascensionSelected()')
    print(('Saved' if saved else 'Peer')+' duel, cancel, promotion, win and rematch passed', flush=True)


with sync_playwright() as pw:
    browser = launch(pw)
    errors = []
    def player(ctx):
        p = ctx.new_page()
        p.set_default_timeout(12000)
        p.on('pageerror', lambda e: (errors.append(str(e)), print(e, flush=True)))
        p.route('**/peerjs-1.5.5.min.js', lambda r: r.fulfill(content_type='application/javascript', body=transport))
        p.route('**/mqtt-5.14.1.js', lambda r: r.abort())
        return p
    ctx = browser.new_context(viewport={'width': 375, 'height': 667}, reduced_motion='reduce')
    host = player(ctx)
    host.goto(base+'play/')
    saved = host.evaluate('roomOrigin')
    assert not saved or saved.startswith(('http://127.0.0.1:', 'http://localhost:'))
    pass_game(host)
    host.reload()
    guest = player(browser.new_context(viewport={'width': 390, 'height': 844}) if saved else ctx)
    online(host, guest, saved)
    browser.close()
    assert not errors, errors
