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
        page.locator('#trickList summary').tap()
        tap('build Trojan')
        assert 'Mulan' in page.locator('#strategy').inner_text()
        assert 'Trojan Horse' in page.locator('#card').inner_text()
        for name in ['Fishhook', 'Icebox', 'Vanish', 'Duel', 'Mirrors', 'Keelhaul', 'Tripwire', 'Shellgame', 'Broadside', 'Stowaway', 'Flankers', 'Breakaway', 'Phalanx']:
            page.locator('#preset').select_option(name)
            assert page.locator('#strategy').inner_text()
            settled()
        assert 'Achilles’ Heel' in page.locator('#card').inner_text()
        tap('build Breakaway')
        tap('start')
        page.evaluate("""() => {
            duel.round = 6
            duel.board.achilles = spawn('achilles', 17, false)
            duel.board['r-aladdin'] = spawn('r-aladdin', 16, true)
            duel.board['r-achilles'] = spawn('r-achilles', 33, true)
            duel.board.aladdin = spawn('aladdin', 34, false)
            for (const team of duel.teams) team.played.push('achilles','aladdin')
            battle()
        }""")
        settled()
        assert page.locator('.tile.heel').count() == 2
        assert 'Heel C3' in page.locator('.heelHint').first.inner_text()
        assert 'lethal basic' in page.locator('.heelHint').last.inner_text()
        tap('tile 34')
        tap('mode Attack')
        tap('tile 33')
        assert page.locator('[data-do="clear aladdin"]').count() == 1
        tap('exit')
        tap('quit')
        page.locator('#preset').select_option('Workshop')
        assert 'once on awakening' in page.locator('#card').inner_text()
        assert 'linked basic' in page.locator('#card').inner_text()
        tap('results')
        assert 'Who guards the heel?' in page.locator('dialog').inner_text()
        assert 'Hercules' in page.locator('dialog').inner_text()
        assert 'Does the trick help?' in page.locator('dialog').inner_text()
        assert 'Tripwire' in page.locator('dialog').inner_text()
        assert '640 Hard games' in page.locator('dialog').text_content()
        assert 'Who should lead?' in page.locator('dialog').inner_text()
        assert 'Periscope' in page.locator('dialog').inner_text()
        page.locator('dialog summary').first.tap()
        assert '3,656' in page.locator('dialog').inner_text()
        assert 'How do Commons fit?' in page.locator('dialog').inner_text()
        assert page.locator('dialog').evaluate('d => d.scrollWidth <= d.clientWidth')
        page.locator('dialog form button').tap()
        page.locator('#revised').check()
        assert page.locator('#catalog button').count() == 3
        page.locator('#revised').uncheck()
        page.locator('#supportOnly').check()
        assert page.locator('#catalog button').count() == 11
        tap('view bigfoot')
        page.get_by_text('Mixed deck results', exact=True).tap()
        assert 'of 16 games' in page.locator('#card').inner_text()
        page.locator('#supportOnly').uncheck()
        page.locator('#preset').select_option('Periscope')
        assert 'Athena' in page.locator('#strategy').inner_text()
        tap('build Regatta')
        assert page.locator('#preset').input_value() == 'Regatta'
        assert 'midfield' in page.locator('#strategy').inner_text()
        page.locator('#rival').select_option('Hunters')
        page.locator('#preset').select_option('Relief')
        tap('start')
        settled()
        tap('exit')
        tap('quit')
        page.locator('#rival').select_option('Warband')
        page.locator('#preset').select_option('Harvest')
        page.locator('#changed').check()
        assert page.locator('#catalog button').count() == 34
        page.locator('#search').fill('Florence')
        tap('view nightingale')
        assert 'On a step or basic' in page.locator('#card').inner_text()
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
        # A plan with no orders still previews passive support. Compare
        # the grants with the actual log after locking the round.
        page.locator('#preset').select_option('Infirmary')
        tap('start')
        page.evaluate("""() => {
            duel.round = 6
            for(const [id,k] of [['nightingale',15],['mulan',16],['tin',17]]){
                const v=duel.board[id]=spawn(id,k,false)
                if(id==='mulan')v.hp=1
                duel.teams[0].played.push(id)
            }
            battle()
        }""")
        settled()
        preview = page.locator('#support').inner_text()
        assert '1 shield' in preview and '+1 HP' in preview
        tap('lock')
        settled()
        actual = page.locator('main details[open]').inner_text()
        assert '1 shield' in actual and '+1 HP' in actual
        tap('exit')
        tap('quit')
        page.locator('#preset').select_option('Crossfire')
        assert 'Siren Song' in page.locator('#card').inner_text()
        tap('start')
        page.evaluate("""() => {
            duel.round = 6
            for(const [id,k] of [['mermaid',8],['robin',16],['leonardo',22],['r-monster',19]]){
                const foe=id.startsWith('r-')
                const v=duel.board[id]=spawn(id,k,foe)
                if(id==='robin')v.hp=1
                duel.teams[+foe].played.push(baseId(id))
            }
            battle()
        }""")
        settled()
        tap('tile 8')
        tap('mode Skill')
        tap('tile 8')
        assert '+2 HP' in page.locator('#support').inner_text()
        tap('tile 22')
        tap('mode Skill')
        tap('tile 16')
        assert 'Hold' in page.locator('dialog').inner_text()
        page.locator('dialog [data-do^="choice"]').filter(has_text='Attack').first.tap()
        settled()
        assert '2 shield' in page.locator('#support').inner_text()
        assert 'Attack' in page.locator('[data-do="clear leonardo"]').inner_text()
        page.close()
        print(w, 'passed', flush=True)
    browser.close()
