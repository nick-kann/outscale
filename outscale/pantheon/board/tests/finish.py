"""Check the opening hint, crossing outcomes and replay controls in both seats."""
from playwright.sync_api import sync_playwright
from preview import base, launch


def check(browser, width, height, side, reduced):
    page = browser.new_page(viewport=dict(width=width, height=height),
                            is_mobile=width < 500, has_touch=width < 500,
                            reduced_motion='reduce' if reduced else 'no-preference')
    errors = []
    page.on('pageerror', lambda error: errors.append(error.stack))
    page.goto(base+'play/')
    page.wait_for_function("document.querySelectorAll('#hit button').length===49")
    pick = page.tap if width < 500 else page.click
    pick('#watch')
    assert page.locator('#rules > p').count() == 3
    assert page.locator('#rules details[open]').count() == 0
    pick('#rules details:first-of-type summary')
    assert 'Pass round' in page.inner_text('#rules')
    pick('#back')
    page.evaluate("""side=>{
        clearMenu()
        arena(!!side)
        enterRound(seats.position(createMatch([starter,starter],48),side))
        cancelLab()
        const flags=$('goals'),c=flags.getContext('2d')
        const marked=k=>{
            const [x,y]=mid(k).map(round)
            return c.getImageData(x-10,y-10,20,20).data.some((n,i)=>i%4===3&&n)
        }
        if(flags.hidden||cells.some(k=>marked(k)!==(X(k)===6)))throw Error('Wrong goal edge')
        const y=round((56+topY)/2)
        const banner=c.getImageData(80,y-7,240,14).data
        if(flags.getAttribute('aria-label')!=='Reach the flags to win'||
           !banner.some((n,i)=>i%4===0&&n>220))throw Error('Missing pixel instruction')
        const [pulse]=flags.getAnimations()
        if(abridge.matches){
            if(pulse)throw Error('Motion preference')
        }else{
            if(!pulse||pulse.effect.getTiming().iterations!==Infinity)throw Error('Goal timeout')
            pulse.pause()
            const opacity=phase=>{
                pulse.currentTime=phase*pulse.effect.getTiming().duration
                return +getComputedStyle(flags).opacity
            }
            const [peak,fall,low,rise,again]=[4.1,4.4,4.61,4.8,5].map(opacity)
            if(!(peak>fall&&fall>low&&low>0&&low<.5&&low<rise&&rise<again&&again===peak))
                throw Error('Expected repeating fade on flags and lettering')
            pulse.play()
        }
        selectCard(hand.find(possible))
        selectSlot(24)
        const hint=$('summonHint')
        if(!hint||!$('message').hidden||!$('desc').innerText.includes('Summon on the left edge'))
            throw Error('Expected placement help in the footer')
        const [flash]=hint.getAnimations()
        if(abridge.matches?flash:flash?.effect.getTiming().iterations!==2)
            throw Error('Expected two gold pulses or a steady hint')
        if(flags.hidden||flags.getAnimations()[0]!==pulse)throw Error('Misplaced tap interrupted goals')
        selectSlot(home()[0])
        if($('summonHint')||$('desc').querySelector('.summonWarning'))throw Error('Stale hint')
        if(flags.hidden||flags.getAnimations()[0]!==pulse)throw Error('Preview interrupted hint')
    }""", side)
    page.wait_for_function("slot!=null&&!lift")
    page.evaluate("""side=>{
        const goals=$('goals')
        if(goals.hidden)throw Error('Hint missing after placement preview')
        selectSlot(slot)
        if(!summons.length||!goals.hidden)throw Error('Hint after summon')
        undo()
        if(!goals.hidden)throw Error('Undo restarted hint')
        const fresh=()=>{enterRound(seats.position(createMatch([starter,starter],48),side));cancelLab()}
        fresh()
        if(goals.hidden)throw Error('Missing rematch hint')
        selectCard(hand.find(possible))
        selectSlot(24)
        selectCard(null)
        if($('summonHint'))throw Error('Hint after returning to hand')
        // Passing skips summoning and carries unused energy into the next round.
        if($('tools').innerText!=='Pass round'||!$('desc').innerText.includes('6 next round'))
            throw Error('Missing pass explanation')
        $('tools').querySelector('.go').click()
        if(!goals.hidden)throw Error('Hint after passing')
        fresh()
        returnLobby()
        if(!goals.hidden)throw Error('Hint in lobby')
        const expect=text=>{
            if(!goals.hidden||$('verdict').hidden!==!text||$('finish').hidden!==!text||
               text&&$('verdict').textContent!==text)throw Error('Expected '+text+' in '+mode)
        }
        // Live playback stays compact. A paused player can read every order
        // without losing their place, even when ten fighters move together.
        const crowded=(attack)=>{
            const s=createMatch([starter,starter],43),plans=[{orders:{}},{orders:{}}]
            s.round=13
            for(const [i,id] of ['mulan','leonidas','athena','tin','david'].entries()){
                for(const foe of [false,true]){
                    const k=(i+1)*7+(attack?(foe?4:3):(foe?2:4))
                    const u=spawn(id,k,foe,1)
                    s.board[u.id]=u
                }
            }
            for(const u of units(s.board)){
                const to=u.k+(u.foe?-1:1)
                plans[+u.foe].orders[u.id]=legal(s.board,u,s.round)
                    .find(o=>!o.skill&&(attack?o.kind==='hit'&&o.k===to:o.to===to))
            }
            enterRound(seats.position(s,side));cancelLab()
            showResult(resolveRound(s,plans),side)
        }
        const panel=$('events')
        const fits=()=>panel.scrollHeight<=panel.clientHeight+1&&panel.scrollWidth<=panel.clientWidth+1
        crowded(false)
        if(panel.children.length>2||panel.textContent.includes('→')||!fits())throw Error('Crowded movement')
        pauseFilm()
        if(panel.children.length!==10||!panel.textContent.includes('→'))throw Error('Missing pause details')
        panel.scrollTop=200
        pauseFilm()
        if(panel.scrollTop||panel.children.length>2)throw Error('Highlights after reading')
        endRound()
        if(panel.children.length>3||!panel.textContent.includes('One step')||!fits())throw Error('Edge recap')
        crowded(true)
        if(panel.textContent.includes('Fell to'))throw Error('Spoiled a knockout')
        endRound()
        if(!panel.textContent.includes('5 allies')||!panel.textContent.includes('5 rivals')||!fits())
            throw Error('Grouped defeats')
        returnLobby()
        const cross=(count,round)=>{
            const s=createMatch([starter,starter],48),plans=[{orders:{}},{orders:{}}]
            s.round=round
            const runners=[['leonidas',26,false],['mulan',8,true],['robin',47,false]]
            for(const [id,k,foe] of runners.slice(0,count)){
                const u=spawn(id,k,foe)
                s.board[u.id]=u
                plans[+foe].orders[u.id]=legal(s.board,u,round).find(o=>o.to===k+(foe?-1:1))
            }
            enterRound(seats.position(s,side));cancelLab()
            expect('')
            showResult(resolveRound(s,plans),side)
            pauseFilm()
            expect('')
            // The number of stages before the crossing varies by rules version.
            const score=film.findIndex(b=>b.type==='score')
            if(score<1)throw Error('Missing crossing')
            if(film[beat].type!=='move')throw Error('Empty stage played before movement')
            changeBeat(1)
            if(beat!==score)throw Error('Next should skip the empty ranged stage')
        }
        const result=side?'Defeat':'Victory'
        cross(1,6)
        expect(result)
        changeBeat(-1)
        expect('')
        endRound()
        expect(result)
        replay()
        expect('')
        pauseFilm();changeBeat(1);changeBeat(1)
        expect(result)
        cross(3,6)
        expect(result)
        const c=$('finish').getContext('2d')
        for(const u of scene.crossings){
            const y=round(mid(u.k)[1])
            const crown=c.getImageData(0,y-6,W,12).data.some((n,i)=>i%4===3&&n)
            if(crown!==(+u.foe===side))throw Error('Wrong winner marked')
        }
        endRound()
        cross(2,6)
        expect('Tied crossing')
        endRound()
        expect('')
        cross(2,20)
        expect('Draw')
        endRound()
        expect('Draw')
    }""", side)
    before = page.evaluate('JSON.stringify([scene,nextState])')
    assert 'Round 20' not in page.inner_text('#chapter') and 'Round 20' not in page.inner_text('#desc')
    if width < 500:
        assert page.locator('#tools button').first.bounding_box()['width'] >= 40
    pick('#tools button:text-is("Log")')
    pick('.log section:has-text("Breakthrough") .event:first-of-type')
    pick('#filmTap')
    assert page.evaluate("mode==='film' && paused && film[beat].type==='score'")
    assert page.locator('#filmTap').get_attribute('aria-label') == 'Resume replay'
    pick('#filmTap')
    assert page.evaluate('!paused')
    pick('#watch')
    assert page.evaluate('paused') and page.locator('#filmTap').is_hidden()
    assert page.locator('.log [data-beat="0"] button').is_hidden()
    pick('.log summary')
    page.press('.log [data-beat="0"] button', 'Enter')
    assert page.evaluate("mode==='film' && !paused && beat===0 && $('verdict').hidden")
    pick('#tools button:text-is("Skip")')
    assert page.evaluate("mode==='end' && $('verdict').textContent==='Draw'")
    assert page.evaluate('JSON.stringify([scene,nextState])') == before
    page.evaluate('returnLobby()')
    assert page.evaluate("$('verdict').hidden && $('goals').hidden && $('finish').hidden")
    assert not errors, errors
    page.close()
    print(width, 'goal flags and crossing outcomes passed for seat', side)


with sync_playwright() as pw:
    browser = launch(pw)
    check(browser, 320, 568, 0, True)
    check(browser, 390, 844, 1, False)
    check(browser, 1280, 850, 0, False)
    browser.close()
