"""Check the two edges, crossing outcomes and replay controls in both seats."""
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
    page.evaluate("""side=>{
        clearMenu()
        arena(!!side)
        enterRound(seats.position(createMatch([starter,starter],48),side))
        cancelLab()
        const flags=$('finish'),c=flags.getContext('2d')
        const marked=k=>{
            const [x,y]=mid(k).map(round)
            return c.getImageData(x-10,y-10,20,20).data.some((n,i)=>i%4===3&&n)
        }
        if(flags.hidden||cells.some(k=>marked(k)!==(X(k)===6)))throw Error('Wrong goal edge')
        const [pulse]=flags.getAnimations()
        const flash=pulse.effect.getKeyframes().some(frame=>+frame.opacity<1)
        if(flash===abridge.matches)throw Error('Motion preference')
        pulse.finish()
    }""", side)
    page.wait_for_function("$('finish').hidden")
    page.evaluate("""side=>{
        const expect=text=>{
            if($('verdict').hidden!==!text||$('finish').hidden!==!text||
               text&&$('verdict').textContent!==text)throw Error('Expected '+text+' in '+mode)
        }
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
            changeBeat(1)
            if(film[beat].type!=='score')throw Error('Missing crossing')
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
        returnLobby()
        expect('')
    }""", side)
    assert not errors, errors
    page.close()
    print(width, 'goal flags and crossing outcomes passed for seat', side)


with sync_playwright() as pw:
    browser = launch(pw)
    check(browser, 320, 568, 0, True)
    check(browser, 390, 844, 1, False)
    check(browser, 1280, 850, 0, False)
    browser.close()
