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
    if not touch:
        page.hover(hard)
    pick(hard)
    assert 'again' in page.inner_text('#desc')
    pick('[data-level=expert]')
    assert page.locator('[data-level=expert]').get_attribute('aria-pressed') == 'true'
    pick(hard)
    page.wait_for_timeout(700)
    page.focus('#tools .go')
    pick(hard)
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
    assert 'again to add' in page.inner_text('.pickHint')
    # A canceled gesture does not act. Hiding a fighter clears its selection.
    page.locator(wolf).dispatch_event('pointercancel')
    assert page.evaluate('draft') == []
    page.fill('#searchFighter', 'zeus')
    page.fill('#searchFighter', 'wolf')
    pick(wolf)
    assert page.evaluate('draft') == []
    page.wait_for_timeout(700)
    pick(wolf)
    assert page.evaluate('draft') == ['wolf']
    assert page.input_value('#searchFighter') == 'wolf'
    assert page.locator('#save').is_disabled()
    pick(wolf)
    assert 'again to remove' in page.inner_text('.pickHint')
    page.wait_for_timeout(700)
    pick(wolf)
    assert page.evaluate('draft') == []
    pick('#back')

    shield = '[data-pick="7"]'
    pick('[data-pick="0"]')
    assert page.evaluate("mode==='lobby' && deckPick===0")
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
    page.locator('#replacement').wait_for(state='detached')
    assert page.locator('#grid').is_visible()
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
    # Inspect a portrait and scroll away. Coming back to the same selection
    # should still confirm, even well beyond the old double-click interval.
    pick(shield)
    assert 'again to start' in page.inner_text('.pickHint')
    pick('#deckStrip button:first-child')
    assert page.locator('#deckPreview').is_visible()
    pick('#deckDismiss')
    page.evaluate("$('premades').scrollTop=0")
    page.wait_for_timeout(700)
    pick(shield)
    assert page.evaluate("mode==='deal' && rivalLevel==='hard' && hand[0]==='tortoise'")
    page.close()
    print(width, 'quick picks passed', flush=True)


with sync_playwright() as pw:
    browser = launch(pw)
    for size in [(390, 844), (1280, 800), (320, 568)]:
        check(browser, *size)
    browser.close()
