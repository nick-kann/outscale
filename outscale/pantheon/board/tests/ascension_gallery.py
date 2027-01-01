"""Exercise the private gallery through the mobile controls."""
from playwright.sync_api import sync_playwright
from preview import base, launch


def review(browser, width, height, reduced):
    errors = []
    page = browser.new_page(viewport={'width': width, 'height': height}, is_mobile=width < 500,
                            has_touch=True, reduced_motion='reduce' if reduced else 'no-preference')
    page.on('pageerror', lambda error: errors.append(error.stack))
    page.set_default_timeout(12000)
    page.goto(base + 'ascensions/')

    def ready():
        page.wait_for_selector('#theatre[aria-busy=false]')
        assert page.evaluate("document.body.scrollWidth<=innerWidth")

    def tap(selector):
        page.tap(selector)
        ready()

    ready()
    assert page.inner_text('#galleryPower') == 'Death Sentence'
    assert page.inner_text('#running') == ('Play' if reduced else 'Pause')
    if not reduced:
        tap('#running')
    # Scrub backward across contact. The actor, crown and auras rebuild.
    page.fill('#seek', '800')
    assert page.evaluate("!film[beat].beforeContact")
    page.fill('#seek', '100')
    assert page.evaluate("film[beat].beforeContact")
    tap('#switchClip')
    assert page.evaluate("!$('example').hidden && $('viewport').hidden")
    assert 'clip=ability' in page.url
    page.reload()
    ready()
    assert page.is_visible('#example')
    tap('[data-form="1"]')
    assert page.inner_text('#galleryPower') == 'Soul Harvest'
    tap('#browse')
    assert page.locator('#galleryResults button').count() == 90
    assert page.evaluate("""()=>[...$('galleryResults').children].every(b=>
        b.scrollWidth<=b.clientWidth+1 && b.scrollHeight<=b.clientHeight+1)""")
    tap('#galleryFilter button:text-is("Reworked")')
    assert page.locator('#galleryResults button').count() == 37
    page.fill('#findHero', 'Mermaid')
    tap('#galleryResults button')
    assert 'Siren Song' in page.inner_text('#galleryPower')
    assert '/ 37' in page.inner_text('#galleryTier')
    for rank in (2, 3, 4):
        tap(f'[data-form="{rank}"]')
        assert page.evaluate("film[beat].board.mermaid.rank") == rank
    tap('#nextHero')
    assert 'Mermaid' not in page.inner_text('#galleryHero')
    tap('#previousHero')
    assert 'Mermaid' in page.inner_text('#galleryHero')
    if width == 390:
        tap('#cycle')
        page.wait_for_function("!$('galleryHero').textContent.includes('Mermaid')")
        ready()
    assert not errors, errors
    page.close()
    print('Gallery passed', width, 'reduced motion' if reduced else 'full motion', flush=True)


with sync_playwright() as pw:
    browser = launch(pw)
    for size in [(320, 568, True), (390, 844, False), (1140, 720, True)]:
        review(browser, *size)
    browser.close()
