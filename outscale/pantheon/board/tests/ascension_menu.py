"""Run against the main board build. Exercise both deck formats in the same browser."""
from playwright.sync_api import sync_playwright
from preview import base, launch


def check(browser, width, height):
    touch = width < 500
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch, is_mobile=touch)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(5000)
    page.goto(base + 'play/')
    pick = page.tap if touch else page.click

    def decks():
        pick('[data-mode-choice=bot]')
        pick('#tools .go')

    def home():
        pick('#menuBack')
        pick('#tools .quiet')

    # An existing Beta deck is not imported into the experimental collection.
    page.wait_for_selector('[data-rules=beta][aria-pressed=true]')
    decks()
    pick('#alter')
    pick('[data-captain=robin]')
    pick('#save')
    beta = page.evaluate('localStorage.getItem(storeKey)')
    assert page.evaluate("personal[0]==='robin' && !localStorage.getItem(ascensionDeckKey)")
    home()
    pick('[data-rules=ascension]')
    assert page.evaluate('ascensionSelected() && !personal')
    pick('#watch')
    assert 'Field up to six' in page.inner_text('#rules')
    pick('#watch')
    decks()
    pick('#deckStrip button:nth-child(2)')
    assert page.locator('#captainCard [data-rank]').count() == 4
    pick('.rankActions button:last-child')
    assert 'Robin' in page.inner_text('#captainLabel')
    pick('#alter')
    assert page.evaluate("draft[0]==='robin' && starter[0]==='mulan'")
    pick('#back')
    assert 'Robin' in page.inner_text('#captainLabel')
    pick('#alter')

    # Check the full collection including the longest names and abilities.
    assert page.locator('#grid [data-unit]').count() == 90
    assert page.evaluate("""()=>{
      const fits=node=>node.scrollWidth<=node.clientWidth+1
      const onScreen=node=>{
        const r=node.getBoundingClientRect()
        return r.left>=0 && r.top>=0 && r.right<=innerWidth && r.bottom<=innerHeight
      }
      return [...$('grid').querySelectorAll('[data-unit]')].every(button=>{
        const id=button.dataset.unit
        inspectDeckFighter(button)
        const dialog=showCaptainCard('r-'+id)
        const ok=dialog.querySelector('h2').textContent===heroName(id) &&
          dialog.querySelector('.rankList').lastElementChild.dataset.rank==='4' &&
          dialog.querySelector('[data-rank="1"] p').textContent===ascensionText(id) &&
          ['awaken','ascend'].every((form,i)=>dialog.querySelectorAll('[data-rank] p')[i+2].textContent.includes(fighterKits[id][form])) &&
          fits(dialog) && fits(dialog.querySelector('.rankList')) && fits($('inspect')) &&
          onScreen($('viewRanks')) && onScreen(dialog.querySelector('button'))
        dialog.close()
        if(!ok)throw Error('Card mismatch or overflow for '+id)
        return true
      })
    }""")
    page.select_option('#reachFilter', 'Commander')
    assert page.evaluate("""()=>{
      const visible=[...document.querySelectorAll('.deckSlot:not([hidden]) [data-unit]')]
      return visible.length>0 && visible.length<90 && visible.every(b=>fighterKits[b.dataset.unit].class==='Commander')
    }""")
    page.select_option('#reachFilter', 'all')
    page.fill('#searchFighter', 'wukong')
    pick('[data-unit=wukong]')
    pick('#viewRanks')
    assert 'Three-Card Monte' in page.inner_text('#captainCard')
    page.keyboard.press('Escape')
    assert page.input_value('#searchFighter') == 'wukong'
    pick('#toggle')
    pick('[data-replace=robin]')
    assert page.evaluate("draft[0]==='wukong' && !localStorage.getItem(ascensionDeckKey)")
    pick('#save')
    assert page.evaluate('localStorage.getItem(storeKey)') == beta
    assert page.evaluate("JSON.parse(localStorage.getItem(ascensionDeckKey))[0]==='wukong'")
    home()
    pick('[data-rules=beta]')
    assert page.evaluate("personal[0]==='robin'")
    page.reload()
    page.wait_for_selector('[data-rules=beta][aria-pressed=true]')
    pick('[data-rules=ascension]')
    assert page.evaluate("personal[0]==='wukong'")
    pick('[data-mode-choice=friends]')
    pick('[data-mode-choice=local]')
    pick('.custom')
    assert page.locator('#deckStrip .captainSlot img').first.get_attribute('alt') == 'Sun Wukong'
    pick('#begin')
    pick('#proceed')
    assert page.evaluate("!personal && deckPick===0 && ascensionSelected()")
    assert 'Mulan' in page.inner_text('#captainLabel')
    assert not errors, errors
    page.close()
    print(width, 'Ascension menu passed', flush=True)


with sync_playwright() as pw:
    browser = launch(pw)
    for size in [(320, 568), (390, 844), (900, 540), (1280, 800)]:
        check(browser, *size)
    browser.close()
