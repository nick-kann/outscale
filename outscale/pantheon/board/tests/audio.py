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
const play = AudioBufferSourceNode.prototype.start
AudioBufferSourceNode.prototype.start = function(...args){
 play.apply(this,args)
 started.push({name:names.get(this.buffer),loop:this.loop})
 window.audioClock=this.context
 if(!this.loop)this.addEventListener('ended',()=>window.ended++)
}
}
"""


def check(page):
    page.set_default_timeout(6500)
    page.add_init_script(observe)
    errors = []
    music_requests = []
    page.on('request', lambda req: music_requests.append(req.url) if '/music/' in req.url else None)
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(base+'play/')
    page.wait_for_selector('[data-mode-choice=bot]')
    for width in [320, 375, 390, 412, 1280]:
        page.set_viewport_size(dict(width=width, height=800))
        assert page.evaluate("""[...document.querySelectorAll('nav button')].every(b=>{
          const r=b.getBoundingClientRect()
          return r.left>=0 && r.right<=innerWidth && b.scrollWidth<=b.clientWidth
        })"""), width
    page.wait_for_function("musicFiles.includes('after-hours')")
    assert page.evaluate("!started.length && musicFiles.length===1")
    page.click('[data-mode-choice=bot]')
    page.click('#tools .go')
    page.wait_for_function("started.some(s=>s.loop&&s.name==='after-hours')")
    page.wait_for_function("musicFiles.includes('midnight-crossing')")
    assert page.evaluate("started.length===1 && musicFiles.length===2")
    page.click('#alter')
    page.click('#watch')
    page.click('#begin')
    page.wait_for_function("started.some(s=>s.loop&&s.name==='midnight-crossing')")
    page.wait_for_function("musicFiles.includes('double-play')")
    assert page.evaluate('started.length') == 2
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
    assert page.evaluate('musicFiles') == ['after-hours', 'midnight-crossing', 'double-play']
    assert len(music_requests) == 3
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
    assert len(music_requests) == 3
    page.click('[data-audio=music]')
    page.wait_for_function("started.at(-1).name==='midnight-crossing'")
    page.wait_for_function("musicFiles.includes('double-play')")
    assert page.evaluate('musicFiles') == ['midnight-crossing','double-play']

    # A failed preload should leave the lobby usable and retry on demand.
    page.route('**/music/after-hours.mp3', lambda route: route.abort(), times=1)
    with page.expect_event('requestfailed', predicate=lambda req: req.url.endswith('after-hours.mp3')):
        page.reload()
    page.click('[data-mode-choice=bot]')
    page.wait_for_function("started.some(s=>s.name==='after-hours')")
    assert page.evaluate("musicFiles") == ['after-hours']
    assert not errors, errors
    print('Staged music, fallback, victory, rematch, battle effects and preferences passed')


if __name__ == '__main__':
    with sync_playwright() as playwright:
        browser = launch(playwright)
        try:
            check(browser.new_page())
        finally:
            browser.close()
