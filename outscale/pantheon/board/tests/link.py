"""Opt-in network smoke test. Uses two isolated browser profiles and a fresh invite."""
import sys
from playwright.sync_api import sync_playwright
from preview import base, launch
from play import button, complete_duel, lock, mode

with sync_playwright() as engine:
    browser = launch(engine)
    errors = []
    host, guest = [browser.new_page(viewport={'width': 390, 'height': 844},
                                    has_touch=True, is_mobile=True) for _ in range(2)]
    for page in (host, guest):
        page.on('pageerror', lambda e: (errors.append(str(e)), print(e)))
        page.set_default_timeout(45000)
    guest.add_init_script("""
        window.RTCPeerConnection = undefined
        window.WebSocket = class extends WebSocket {
          constructor(...args) {
            super(...args)
            if(this.url.endsWith('/mqtt')){
              window.linkSocket = this
              this.addEventListener('message',e=>{
                if(window.suspended)e.stopImmediatePropagation()
              })
            }
          }
          send(data){if(!window.suspended)super.send(data)}
        }
    """)
    host.goto(sys.argv[1] if len(sys.argv)>1 else base+'play/')
    host.locator('[data-mode-choice=friends]').click()
    host.locator('[data-mode-choice=invite]').click()
    button(host, 'Create link')
    host.wait_for_selector('#inviteActions')
    guest.goto(host.locator('#invite').input_value())
    guest.locator('[data-pick="1"]').click()
    button(guest, 'Join duel')
    for page in (guest, host):
        mode(page, 'deal')
    print('Joined with WebRTC blocked')
    guest.evaluate('linkSocket.close()')
    complete_duel(host, guest)
    # Mobile browsers can suspend timers while leaving a dead socket open.
    # Advance both wall clocks beyond the previous 75 s active-game cutoff.
    guest.evaluate("""()=>{
        window.suspended=true
        window.oldSocket=linkSocket
        Object.defineProperty(document,'hidden',{configurable:true,value:true})
        document.dispatchEvent(new Event('visibilitychange'))
    }""")
    lock(host)
    mode(host, 'waiting')
    button(host, 'Leave')
    button(host, 'Stay')
    host.wait_for_function('room.sealed')
    host.evaluate('window.savedLock=room.secret')
    for page in (guest,host):
        page.evaluate('()=>{const now=Date.now;Date.now=()=>now()+120000}')
    host.locator('.linkStatus').wait_for(timeout=8000)
    assert host.evaluate("room.game===2 && mode==='waiting' && room.secret===savedLock")
    guest.evaluate("""()=>{
        window.suspended=false
        delete document.hidden
        document.dispatchEvent(new Event('visibilitychange'))
    }""")
    guest.wait_for_function('oldSocket!==linkSocket && room.theirs')
    host.locator('.linkStatus').wait_for(state='hidden')
    assert host.evaluate('room.secret===savedLock')
    lock(guest,0)
    for page in (guest,host):
        button(page, 'Skip')
        button(page, 'Next round')
        mode(page, 'deal')
        assert page.evaluate('room.game===2 && state.round===2')
    print('Suspended tab recovered the same locked round after two simulated minutes')
    guest.evaluate('returnLobby()')
    host.get_by_text('Your opponent left the duel.', exact=True).wait_for()
    assert not errors, errors
    print('Reconnect, rematch and exit passed')
    browser.close()
