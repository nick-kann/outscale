"""Check the main game's controls with deterministic positions and real resolution."""
from playwright.sync_api import sync_playwright
from preview import base, launch


# Set up a planning turn. Only the rival's decisions are substituted.
fixture = """([id,rank,xp,energy,extra,marks])=>{
 const deck=[id,...Object.keys(fighters).filter(k=>k!==id)].slice(0,10)
 const s=createMatch([deck,starter],77,'strand',captainRulesVersion)
 s.round=6
 const t=s.teams[0]
 Object.assign(t,{played:[id],rank,xp,energy,hand:['nightingale','robin']})
 for(const [key,k] of [[id,23],...extra]){
  const u=s.board[key]=spawn(key,k,key.startsWith('r-'))
  if(key===id){u.rank=rank;u.hp=maxHearts(u)}
 }
 s.marks=marks
 enterRound(s);cancelLab();botPlan={orders:{}}
}"""


def check(browser, width, height):
    touch = width < 500
    page = browser.new_page(viewport=dict(width=width, height=height),
                            is_mobile=touch, has_touch=touch, reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(15000)
    page.goto(base+'play/')
    tap = page.tap if touch else page.click
    read = page.evaluate
    tap('[data-rules=ascension]')
    tap('[data-mode-choice=bot]')
    tap('[data-level=easy]')
    tap('#tools .go')
    tap('[data-pick="2"]')
    tap('#begin')
    assert page.locator('[data-leader]').count() == 2
    assert read("state.teams[0].captain==='zeus' && hand[0]==='zeus'")
    tap('[data-leader=zeus]')
    tap('#captainCard button')
    tap('#startPlanning')
    page.wait_for_function('!!botPlan')
    assert read("inAscension() && !workerUnavailable && slotsLeft()===6")
    assert read("document.querySelectorAll('.handCrown').length===1")
    tap('#tools .go')
    page.wait_for_function("mode==='film'")
    tap('#tools .quiet')
    assert read("mode==='end' && nextState.version===captainRulesVersion")

    def setup(fighter, rank=1, xp=3, energy=9, extra=None, marks=None):
        read(fixture, [fighter, rank, xp, energy, extra or [], marks or []])

    def captain(side=0):
        page.locator('.captainBadge').nth(side).click()
        page.wait_for_selector('#captainCard[open]')

    def promote():
        captain()
        tap('#promoteCaptain')
        page.wait_for_selector('#captainCard', state='detached')

    setup('reaper', xp=0)
    captain()
    assert page.locator('#promoteCaptain').count() == 0
    tap('#captainCard button')
    # A missing energy point, a purchase and a queued order get distinct cues.
    setup('zeus', rank=3, energy=2)
    captain()
    assert page.locator('#promoteCaptain').is_disabled()
    assert 'Need 1 more energy' in page.inner_text('.captainStatus')
    assert not page.locator('.rankList [data-offer]').count()
    tap('.rankActions button:first-child')
    setup('zeus', rank=3, energy=3)
    captain()
    assert page.inner_text('.rankCost') == '3 energy'
    assert page.locator('[data-rank="4"][data-offer=ready]').is_visible()
    assert read("""()=>{
      const list=document.querySelector('.rankList'), b=$('promoteCaptain')
      const rank=list.querySelector('[data-rank="4"]').getBoundingClientRect()
      return rank.bottom<=list.getBoundingClientRect().bottom+1 && rank.top>=list.getBoundingClientRect().top &&
        b.scrollWidth<=b.clientWidth+1 && b.getBoundingClientRect().right<=innerWidth
    }""")
    if page.locator('.rankList summary').count():
        tap('.rankList summary')
        assert page.locator('.rankExample').is_visible()
    tap('#promoteCaptain')
    captain()
    assert page.locator('[data-rank="4"][data-offer=queued]').is_visible()
    assert page.inner_text('#promoteCaptain') == 'Cancel promotion'
    tap('#promoteCaptain')
    # Portrait and name stay separate tap targets, including during promotion.
    setup('reaper', rank=3, extra=[['r-mermaid', 27]])
    read('state.teams[1].losses=2; render()')
    assert page.locator('header .meter').count() == 0
    assert page.locator('header .ranks canvas:visible').count() == 2
    assert page.locator('header .losses:visible').count() == 0
    for target in ['#ownSide', '#theirSide']:
        tap(target)
        assert read("mode==='inspect'")
        assert page.locator('header .losses:visible').all_text_contents() == ['Lost 0', 'Lost 2']
        assert not page.locator('#rightBank').is_visible()
        tap('#tools .quiet')
        assert page.locator('#leftBank').inner_text().strip().startswith('9')
    setup('reaper', energy=2)
    captain(1)
    assert page.locator('#promoteCaptain').count() == 0
    tap('#captainCard button')
    promote()
    assert read("available()===0 && !possible('nightingale') && !state.teams[0].played.includes('nightingale')")
    promote()
    assert read("available()===2 && !currentPlan().promote")
    for rank, cost in [(1, 2), (2, 2), (3, 3)]:
        setup('reaper', rank, rank)
        promote()
        assert read("currentPlan().promote && available()") == 9-cost
        tap('#tools .go')
        tap('#commands .hold')
        tap('#commands .hold')
        assert read("mode==='ready' && !!currentPlan().promote")
        if rank == 2:
            promote()
            assert read("mode==='ready' && !currentPlan().promote && available()===9")
            promote()
        tap('#tools .go')
        assert read("mode==='film' && film.some(b=>b.type==='promotion')")
        tap('#tools .quiet')
        assert read("nextState.teams[0].rank") == rank+1
        assert read("scene.energy[0]") == 9-cost
        assert read("document.querySelector('#u-reaper').dataset.rank") == str(rank+1)
        tap('#tools .go')
        assert read("!promoteQueued && state.teams[0].rank") == rank+1
    setup('wukong')
    tap('#tools .go')
    tap('#commands .skill')
    tap('#hit [data-k="31"]')
    page.locator('#variants button').first.click()
    assert read("pending.kind==='monte' && pending.real!=null")
    tap('#hit [data-k="31"]')
    assert read("validate(state,0,currentPlan()).orders.wukong.real!=null")
    tap('#tools .go')
    assert read("!('real' in sceneFor(resolveRound(state,[currentPlan(),botPlan]).scene,1).orders.wukong)")
    tap('#tools .quiet')
    tap('#tools .go')
    assert read("mine(start,0).length===3 && slotsLeft()===5")
    assert page.locator('.realMonkey').count() == 1
    setup('monster', marks=[dict(kind='grave', k=16, id='reaper', foe=False),
                            dict(kind='grave', k=30, id='robin', foe=False)])
    tap('#tools .go')
    tap('#commands .hold')
    assert page.locator('#variants button').count() >= 2
    page.locator('#variants button').last.click()
    assert read("!!pending.part && pending.kind==='hold'")
    setup('achilles', extra=[['mulan', 1], ['reaper', 2], ['zeus', 3], ['athena', 4]],
          marks=[dict(kind='coffin', k=16, id='dracula', foe=False, pending=True)])
    assert read("slotsLeft()===0 && !canAdd()")
    assert not errors, errors
    page.close()
    print('Ascension planning, six slots, promotions and targeting passed', width, flush=True)


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = launch(pw)
        for size in [(320, 568), (390, 844), (1140, 720)]:
            check(browser, *size)
        browser.close()
