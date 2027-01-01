"""Exercise deck edits, manual and assisted orders, promotion and replay."""
from preview import base, launch
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = launch(pw)
    for w, h in [(320, 568), (390, 844), (1140, 900)]:
        page = browser.new_page(viewport=dict(width=w, height=h), has_touch=True,
                                is_mobile=w < 500, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.add_init_script("Math.random = () => 0.000085107")
        page.goto(base + 'captains/')

        def tap(key):
            page.locator(f'[data-do="{key}"]:visible').first.tap()
            assert not errors, errors

        def settled():
            page.wait_for_function('!document.querySelector("main").inert')
            assert not page.locator('dialog[open]').count()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert not errors, errors

        settled()
        assert page.locator('#catalog button').count() == 90
        tap('results')
        assert '1,508' in page.locator('dialog').inner_text()
        page.locator('dialog form button').tap()
        page.locator('#changed').check()
        assert page.locator('#catalog button').count() == 28
        page.locator('#search').fill('Florence')
        tap('view nightingale')
        assert 'Whenever you Hold' in page.locator('#card').inner_text()
        tap('replace')
        tap('swap pigs')
        tap('captain')
        page.locator('#level').select_option('easy')
        tap('start')
        settled()
        tap('hand nightingale')
        tap('tile 21')
        tap('lock')
        settled()
        tap('tile 21')
        tap('mode Hold')
        tap('reset')
        tap('inspect r-ares')
        page.locator('dialog form button').tap()
        tap('replay 0')
        for step in range(5):
            tap('replay 0 ' + str(step))
            assert page.locator('dialog .tile').count() == 49
        page.locator('dialog form button').tap()
        for _ in range(19):
            if not page.locator('[data-do="lock"]').count():
                break
            tap('suggest')
            settled()
            promote = page.locator('[data-do="promote"]')
            if promote.count() and promote.is_enabled():
                tap('promote')
                settled()
                tap('promote')
            tap('lock')
            settled()
        assert page.locator('[data-do="lock"]').count() == 0
        tap('exit')
        assert page.locator('#catalog button').count() == 1
        page.close()
        print(w, 'passed', flush=True)
    browser.close()
