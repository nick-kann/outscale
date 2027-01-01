"""Check same-item shortcuts on real buttons in the published build."""
from playwright.sync_api import sync_playwright
from preview import base, launch


def check(browser, width, height):
    touch = width < 500
    page = browser.new_page(viewport=dict(width=width, height=height), has_touch=touch, is_mobile=touch)
    page.set_default_timeout(5000)
    page.goto(base+'play/')
    pick = page.tap if touch else page.click

    def twice(selector):
        item = page.locator(selector)
        if not touch:
            item.dblclick()
            return
        item.scroll_into_view_if_needed()
        box = item.bounding_box()
        for _ in range(2):
            page.touchscreen.tap(box['x']+box['width']/2, box['y']+box['height']/2)

    pick('[data-mode-choice=bot]')
    hard = '[data-level=hard]'
    # Hard is highlighted by default. Browsing between levels must still be safe.
    pick(hard)
    pick('[data-level=expert]')
    assert page.locator('[data-level=expert]').get_attribute('aria-pressed') == 'true'
    twice(hard)
    assert page.locator('#premades').is_visible()
    pick('#menuBack')
    assert page.locator(hard).get_attribute('aria-pressed') == 'true'
    page.press(hard, 'Enter')
    page.press(hard, 'Enter')
    assert page.locator('#premades').count() == 0
    twice(hard)

    pick('.custom')
    wolf = '[data-unit=wolf]'
    page.fill('#searchFighter', 'wolf')
    pick(wolf)
    assert 'Big Bad Wolf' in page.inner_text('#inspect') and page.evaluate('draft') == []
    page.wait_for_timeout(550)
    pick(wolf)
    assert page.evaluate('draft') == []
    page.locator(wolf).dispatch_event('pointercancel')
    pick(wolf)
    assert page.evaluate('draft') == []
    page.locator(wolf).dispatch_event('pointercancel')
    twice(wolf)
    assert page.evaluate('draft') == ['wolf']
    assert page.input_value('#searchFighter') == 'wolf'
    assert page.locator('#save').is_disabled()
    twice(wolf)
    assert page.evaluate('draft') == []
    pick('#back')

    shield = '[data-pick="7"]'
    pick(shield)
    page.locator('#premades').dispatch_event('scroll')
    pick(shield)
    assert page.evaluate("mode==='lobby' && deckPick===7")
    page.evaluate("$('premades').scrollTop=0")
    assert page.inner_text('#deckName') == 'Shield March'
    assert page.locator('#deckName').bounding_box()['y'] < page.locator('#deckStrip').bounding_box()['y']
    pick('#alter')
    page.fill('#searchFighter', 'wolf')
    twice(wolf)
    assert page.locator('#replacement [data-replace]').count() == 10
    pick('#cancelReplace')
    assert page.input_value('#searchFighter') == 'wolf'
    assert page.evaluate('draft.length===10 && !draft.includes("wolf")')
    pick('#toggle')
    page.keyboard.press('Escape')
    assert page.locator('#grid').is_visible() and page.locator('#replacement').count() == 0
    twice(wolf)
    pick('[data-replace=tin]')
    assert page.evaluate('draft.length===10 && draft.includes("wolf") && !draft.includes("tin")')
    assert page.evaluate('draft[0] === "tortoise"')
    pick('[data-captain=wolf]')
    assert page.locator('[data-captain=wolf]').get_attribute('aria-pressed') == 'true'
    assert page.evaluate('draft.length===10 && draft[0]==="wolf"')
    if touch:
        assert page.locator('[data-captain=wolf]').bounding_box()['width'] >= 36
    lineup = page.evaluate('draft')
    page.select_option('#reachFilter', 'chosen')
    pick('#resetDeck')
    assert page.evaluate('draft.length===0') and page.inner_text('#resetDeck') == 'Undo clear'
    pick('#resetDeck')
    assert page.evaluate('draft') == lineup
    assert page.input_value('#searchFighter') == 'wolf' and page.input_value('#reachFilter') == 'chosen'
    assert page.evaluate('detailId==="wolf"')
    page.select_option('#reachFilter', 'all')
    page.fill('#searchFighter', 'tin')
    twice('[data-unit=tin]')
    pick('[data-replace=wolf]')
    assert page.evaluate('draft[0]==="tin" && new Set(draft).size===10')
    assert page.evaluate('localStorage.getItem(storeKey)') is None
    pick('#back')
    twice(shield)
    assert page.evaluate("mode==='deal' && rivalLevel==='hard' && hand[0]==='tortoise'")
    page.close()
    print(width, 'quick picks passed', flush=True)


with sync_playwright() as pw:
    browser = launch(pw)
    for size in [(390, 844), (1280, 800), (320, 568)]:
        check(browser, *size)
    browser.close()
