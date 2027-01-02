"""Exercise the published board with real MP3 decoding and Web Audio playback."""
from playwright.sync_api import sync_playwright
from preview import base, launch

# Observe the actual clip selected, including starts from the decoded cache.
observe = """
{
const names = new WeakMap()
window.started = []
window.musicFiles = []
const bytes = Response.prototype.arrayBuffer
Response.prototype.arrayBuffer = async function(){
 const data = await bytes.call(this)
 names.set(data, this.url.split('/').pop().split('.')[0])
 if(this.url.includes('/music/'))musicFiles.push(names.get(data))
 return data
}
const decode = AudioContext.prototype.decodeAudioData
AudioContext.prototype.decodeAudioData = async function(data){
 const buffer = await decode.call(this, data)
 names.set(buffer,names.get(data))
 return buffer
}
window.ended = 0
const stop = AudioBufferSourceNode.prototype.stop
AudioBufferSourceNode.prototype.stop = function(when){
 if(names.get(this.buffer)==='midnight-opening')window.openingStop=when
 stop.call(this,when)
}
const play = AudioBufferSourceNode.prototype.start
AudioBufferSourceNode.prototype.start = function(...args){
 play.apply(this,args)
 started.push({name:names.get(this.buffer),loop:this.loop,duration:this.buffer.duration,when:args[0],offset:args[1]})
 window.audioClock=this.context
 if(names.get(this.buffer)==='after-hours')console.log('Lobby music queued')
 if(!this.loop)this.addEventListener('ended',()=>window.ended++)
}
}
"""


def check_blocked(page):
    page.set_default_timeout(6500)
    page.add_init_script(observe)
    # Evaluating JS through Playwright during startup can itself grant activation.
    for target in ['#audioSettings', '#arena']:
        with page.expect_event('console', predicate=lambda msg: msg.text == 'Lobby music queued'):
            page.goto(base+'play/')
        assert page.evaluate("audioClock.state==='suspended' && audioClock.currentTime===0")
        note = page.locator('nav [data-audio=music]')
        assert note.get_attribute('title') == 'Play music'
        page.tap(target)
        page.wait_for_function("audioClock.state==='running' && audioClock.currentTime>0")
        assert note.get_attribute('title') == 'Mute music'
        assert page.evaluate("started.length===1 && mode==='lobby' && !localStorage.getItem('pantheon.music')")
        assert page.locator('[data-mode-choice=bot]').is_visible()
    print('Blocked autoplay resumes with one tap on settings or the arena')
    page.tap('#audioSettings')
    music = page.locator('#soundSettings [data-audio=music]')
    effects = page.locator('#soundSettings [data-audio=effects]')
    music.tap()
    assert music.get_attribute('aria-pressed') == 'false'
    assert effects.get_attribute('aria-pressed') == 'true'
    effects.tap()
    page.tap('#soundSettings button[autofocus]')
    page.wait_for_selector('#soundSettings', state='detached')
    page.tap('#audioSettings')
    assert music.get_attribute('aria-pressed') == effects.get_attribute('aria-pressed') == 'false'
    page.touchscreen.tap(30, 400)
    page.wait_for_selector('#soundSettings', state='detached')
    page.set_viewport_size(dict(width=1280, height=800))
    assert not page.locator('#audioSettings').is_visible()
    assert page.locator('nav [data-audio][aria-pressed=false]:visible').count() == 2


def check(page):
    page.set_default_timeout(6500)
    page.add_init_script(observe)
    errors = []
    music_requests = []
    page.on('request', lambda req: music_requests.append(req.url) if '/music/' in req.url else None)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base+'play/')
    page.wait_for_selector('[data-mode-choice=bot]')
    page.wait_for_function("window.audioClock?.currentTime>0 && started[0].name==='after-hours'")
    assert page.evaluate("started.length===1 && started[0].loop && musicFiles.length===1")
    assert page.evaluate("!performance.getEntriesByType('resource').some(e=>e.name.includes('/sounds/'))")
    for width in [320, 375, 390, 412, 1280]:
        page.set_viewport_size(dict(width=width, height=800))
        assert page.evaluate("""[...document.querySelectorAll('nav button')].every(b=>{
          const r=b.getBoundingClientRect()
          return r.left>=0 && r.right<=innerWidth && b.scrollWidth<=b.clientWidth
        })"""), width
    page.click('[data-mode-choice=bot]')
    page.click('#tools .go')
    page.wait_for_function("started.some(s=>s.loop&&s.name==='after-hours')")
    page.wait_for_function("musicFiles.includes('midnight-opening')")
    assert page.evaluate("started.length===1 && musicFiles.length===2")
    page.click('#alter')
    page.click('#watch')
    page.click('#begin')
    page.wait_for_function("started.some(s=>s.loop&&s.name==='midnight-crossing')")
    page.wait_for_function("musicFiles.includes('double-play')")
    lobby, opening, full = page.evaluate('started')
    assert page.evaluate('openingStop') == full['when']
    assert opening['name']=='midnight-opening' and opening['loop']
    assert 19.9 < opening['duration'] < 20.1 and 109 < full['duration'] < 111
    assert abs(full['offset'] - (full['when'] - opening['when']) % opening['duration']) < .0001
    page.click('[data-card=mulan]')
    for _ in range(2):
        page.click('#hit [data-k="21"]')
    page.wait_for_function('summons.length===1')
    page.click('#tools .go')
    page.wait_for_function("started.some(s=>s.name==='summon')")
    assert page.evaluate("started.filter(s=>s.name==='lock-orders').length") == 1
    page.get_by_role("button", name="Pause", exact=True).click()
    page.wait_for_function("ended===2", timeout=1200)
    page.evaluate("boardAudio.effect('summon')")
    page.get_by_role("button", name="Skip", exact=True).click()
    page.wait_for_function("ended===3", timeout=1200)
    page.evaluate("nextState.winner=0;endRound()")
    page.wait_for_function("started.some(s=>s.loop&&s.name==='double-play')")
    page.get_by_role("button", name="Rematch").click()
    page.wait_for_function("started.at(-1).name==='midnight-crossing'")
    assert page.evaluate('musicFiles') == ['after-hours', 'midnight-opening', 'midnight-crossing', 'double-play']
    assert len(music_requests) == 4
    # Exercise the remaining grouped effects, including a repaint, a rescue
    # and a delayed hit whose impact is still hidden.
    page.evaluate('''()=>{
        const board={a:{k:0},b:{k:1,hp:0},c:{k:2,hp:3}}
        const hit={type:'attack',board,data:[{source:'a',v:'b'},{source:'a',v:'c'}]}
        boardAudio.filmCue(hit,1)
        boardAudio.filmCue(hit,1)
        boardAudio.filmCue({...hit,data:[{source:'a',v:'c'}]},1)
        boardAudio.filmCue({...hit,data:[{skill:true}]},1)
        boardAudio.filmCue({type:'damage',board,data:['c']},1)
        const late={type:'delayed',board,data:[{target:'b'}],beforeContact:true}
        boardAudio.filmCue(late,0)
        late.beforeContact=false
        boardAudio.filmCue(late,1)
        boardAudio.filmCue({type:'score'},1)
    }''')
    assert page.evaluate('started.slice(-5).map(s=>s.name)') == [
        'shield', 'arrow', 'thunderbolt', 'knockout', 'crossing']
    page.evaluate("window.dispatchEvent(new Event('pagehide'))")
    page.wait_for_function("audioClock.state==='suspended'")
    page.evaluate("window.dispatchEvent(new Event('pageshow'))")
    page.wait_for_function("audioClock.state==='running'")
    page.click('[data-audio=music]')
    assert page.get_attribute('[data-audio=effects]','aria-pressed') == 'true'
    page.click('[data-audio=effects]')
    page.reload()
    page.click('[data-mode-choice=bot]')
    assert page.evaluate("!started.length && !performance.getEntriesByType('resource').some(e=>e.name.endsWith('.mp3'))")
    page.click('[data-audio=effects]')
    page.evaluate("boardAudio.effect('confirm')")
    page.wait_for_function("started.some(s=>s.name==='confirm')")
    page.click('#tools .go')
    page.click('#begin')
    page.wait_for_function("mode==='deal'")
    assert page.evaluate("!musicFiles.length && !started.some(s=>s.loop)")
    assert len(music_requests) == 4
    page.click('[data-audio=music]')
    page.wait_for_function("started.at(-1).name==='midnight-crossing'")
    page.wait_for_function("musicFiles.includes('double-play')")
    assert page.evaluate('musicFiles') == ['midnight-opening','midnight-crossing','double-play']

    toggle = page.locator('#reactions>button')
    toggle.click()
    assert page.locator('#reactionPicker button:visible').count() == 4
    before = page.evaluate('ended')
    page.click('[data-reaction=mad]')
    page.wait_for_function("started.at(-1).name==='mad'")
    for name in ['mad', 'cry', 'laugh', 'shock']:
        page.click('[data-reaction='+name+']')
        page.wait_for_function('name=>started.at(-1).name===name', arg=name)
        if name == 'mad':
            page.wait_for_function("started.filter(s=>s.name==='mad').length===2")
            page.wait_for_function("n=>ended===n+1", arg=before, timeout=900)
        page.wait_for_function("Number(document.querySelector('.reaction i')?.style.getPropertyValue('--frame'))>=7")
        page.wait_for_selector('.reaction i', state='detached')
    page.emulate_media(reduced_motion='reduce')
    page.click('[data-audio=effects]')
    count = page.evaluate('started.length')
    assert page.locator('#reactionPicker').is_visible()
    page.click('[data-reaction=cry]')
    assert page.evaluate("""document.querySelector('.reaction i').style.getPropertyValue('--frame') ===
                            document.querySelector('[data-reaction=cry] i').style.getPropertyValue('--frame')""")
    page.wait_for_selector('.reaction i', state='detached')
    assert page.evaluate('started.length') == count
    toggle.click()
    assert page.locator('#reactionPicker').is_hidden()

    # A failed preload should leave the lobby usable and retry on demand.
    page.route('**/music/after-hours.mp3', lambda route: route.abort(), times=1)
    with page.expect_event('requestfailed', predicate=lambda req: req.url.endswith('after-hours.mp3')):
        page.reload()
    page.click('[data-mode-choice=bot]')
    page.wait_for_function("started.some(s=>s.name==='after-hours')")
    assert page.evaluate("musicFiles") == ['after-hours']
    # A failed full track leaves the short loop running. Re-enabling music
    # after the network recovers retries the handoff.
    page.route('**/music/midnight-crossing.mp3', lambda route: route.abort(), times=2)
    page.click('#tools .go')
    with page.expect_event('requestfailed', predicate=lambda req: req.url.endswith('midnight-crossing.mp3')):
        page.click('#begin')
    page.wait_for_function("started.at(-1).name==='midnight-opening' && started.at(-1).loop")
    page.wait_for_function("performance.getEntriesByType('resource').filter(e=>e.name.endsWith('midnight-crossing.mp3')).length===2")
    assert page.evaluate("window.openingStop===undefined")
    page.click('[data-audio=music]')
    page.click('[data-audio=music]')
    page.wait_for_function("started.at(-1).name==='midnight-crossing'")
    assert not errors, errors
    print('Staged music, fallback, victory, rematch, battle effects and preferences passed')


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = launch(playwright, args=['--autoplay-policy=document-user-activation-required'])
        try:
            check_blocked(browser.new_page(has_touch=True, viewport=dict(width=390, height=800)))
        finally:
            browser.close()
        browser = launch(playwright, args=['--autoplay-policy=no-user-gesture-required'])
        try:
            check(browser.new_page())
        finally:
            browser.close()
