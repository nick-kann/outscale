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
        page.goto(base + 'captains/?deck=Flankers&rival=Phalanx')
        assert page.locator('#preset').input_value() == 'Flankers'
        assert page.locator('#rival').input_value() == 'Phalanx'
        page.locator('#rival').select_option('Warband')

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
        assert 'one of your six slots' in page.locator('#card .form').first.inner_text()
        for name in ['Highway', 'Parts', 'Monte', 'Coffin', 'Fishhook', 'Icebox', 'Vanish', 'Duel', 'Mirrors', 'Keelhaul', 'Tripwire', 'Shellgame', 'Broadside', 'Stowaway', 'Flankers', 'Breakaway', 'Phalanx']:
            page.locator('#preset').select_option(name)
            assert page.locator('#strategy').inner_text()
            settled()
        assert 'Achilles’ Heel' in page.locator('#card').inner_text()
        assert 'Spear' not in page.locator('#card').inner_text()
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
        assert page.locator('.tile.heel').count() == 6
        assert 'Blocks straight ahead' in page.locator('.heelHint').first.inner_text()
        assert 'Heel C3' in page.locator('.heelHint').first.inner_text()
        assert 'lethal basic' in page.locator('.heelHint').last.inner_text()
        page.evaluate("() => {duel.board.achilles.rank=3; battle()}")
        assert 'Blocks all front angles' in page.locator('.heelHint').first.inner_text()
        page.evaluate("() => {duel.board.achilles.rank=4; battle()}")
        assert 'Only hits from behind hurt' in page.locator('.heelHint').first.inner_text()
        tap('tile 17')
        assert page.locator('[data-do="mode Skill"]').is_disabled()
        assert 'Passive' in page.locator('[data-do="inspect achilles"].cap').inner_text()
        tap('tile 34')
        tap('mode Attack')
        tap('tile 33')
        assert page.locator('[data-do="clear aladdin"]').count() == 1
        tap('exit')
        tap('quit')
        # Crafted midgame positions exercise the private picker and the same
        # support forecast that runs on every edit, even with hidden Monkeys.
        page.locator('#preset').select_option('Monte')
        tap('start')
        page.evaluate("""() => {
            duel.round = 6
            duel.board.wukong = {...spawn('wukong', 16), rank:1}
            team().played.push('wukong')
            battle()
        }""")
        tap('tile 16')
        tap('mode Skill')
        tap('tile 24')
        page.get_by_role('dialog').get_by_text('♛ D4', exact=True).first.tap()
        assert '♛ D4' in page.locator('[data-do="clear wukong"]').inner_text()
        page.evaluate("""() => {
            const result=resolveRound(duel,[plan,{orders:{},drops:[]}])
            record(sceneFor(result.scene,0),result.next)
            duel=result.next
            newPlan()
            battle()
        }""")
        settled()
        assert page.locator('.tile[aria-label*="Real"]').count() == 1
        assert page.locator('.tile[aria-label*="Decoy"]').count() == 2
        assert page.evaluate('slots()') == 1
        tap('tile 24')
        assert 'Real' in page.locator('#orders').inner_text()
        page.evaluate("""() => {
            duel.board['r-hercules']=spawn('r-hercules',25,true)
            battle()
        }""")
        tap('mode Attack')
        tap('tile 25')
        assert '+4 damage from decoys' in page.locator('#support').inner_text()
        page.evaluate("""() => {
            delete duel.board['r-hercules']
            duel.board = Object.fromEntries(units(duel.board).map(u=>{
                const id='r-'+u.id
                return [id,{...u,id,foe:true}]
            }))
            duel.board.achilles=spawn('achilles',17)
            duel.board.david=spawn('david',15)
            newPlan()
            battle()
        }""")
        settled()
        hidden = page.locator('.board').inner_html()
        assert page.locator('.tile.rival span').all_inner_texts() == ['?'] * 3
        assert '♛' not in hidden and 'Decoy' not in hidden
        tap('tile 24')
        assert 'Identity hidden' in page.locator('dialog').inner_text()
        page.locator('dialog form button').tap()
        page.evaluate("""() => {
            for(const u of mine(duel.board,1))u.king=u.k===16
            battle()
        }""")
        assert page.locator('.board').inner_html() == hidden
        page.evaluate("""() => {
            duel.board = {monster:spawn('monster',15),frost:spawn('frost',29)}
            duel.marks = [
                {kind:'grave',id:'r-zeus',foe:true,k:17},
                {kind:'highway',id:'frost',foe:false,k:30},
                {kind:'coffin',id:'dracula',foe:false,k:36,pending:true,returns:1}
            ]
            newPlan()
            battle()
        }""")
        assert page.evaluate('slots()') == 3
        assert 'one slot reserved' in page.locator('main').inner_text()
        assert page.locator('.tile.highway').count() == 1
        assert page.locator('.tile.coffin').count() == 1
        tap('tile 15')
        tap('mode Hold')
        page.get_by_role('dialog').get_by_text('3 range', exact=False).first.tap()
        assert 'eyes from enemy Zeus' in page.locator('#support').inner_text()
        tap('tile 29')
        tap('tile 30')
        assert '2 ice shield' in page.locator('#support').inner_text()
        assert 'slides to D5' in page.locator('#support').inner_text()
        settled()
        # Four fighters plus a coffin leave room for exactly one more.
        page.evaluate("""() => {
            duel.board.odysseus=spawn('odysseus',23)
            duel.board.tin=spawn('tin',37)
            Object.assign(duel.teams[0],{hand:['david','leonidas'],energy:9})
            newPlan()
            battle()
        }""")
        assert '5/6' in page.locator('main').inner_text()
        tap('hand david')
        tap('tile 0')
        assert '6/6' in page.locator('main').inner_text()
        tap('hand leonidas')
        assert 'All six slots filled' in page.locator('#orders').inner_text()
        tap('tile 23')
        assert page.locator('[data-do="mode Skill"]').is_disabled()
        tap('remove david')
        tap('tile 23')
        assert page.locator('[data-do="mode Skill"]').is_enabled()
        tap('mode Skill')
        assert 'one of your six slots' in page.locator('#orders').inner_text()
        settled()
        tap('exit')
        tap('quit')
        page.locator('#preset').select_option('Workshop')
        assert 'once on awakening' in page.locator('#card').inner_text()
        assert 'linked basic' in page.locator('#card').inner_text()
        tap('results')
        assert 'Current rules · Six slots' in page.locator('dialog').text_content()
        assert 'How does Mulan earn Flank?' in page.locator('dialog').inner_text()
        assert 'Repeat Flank finishes' in page.locator('dialog').inner_text()
        assert 'Three revised upgrades' in page.locator('dialog').inner_text()
        assert 'Van Helsing fired twice' in page.locator('dialog').inner_text()
        assert 'Achilles without Spear' in page.locator('dialog').inner_text()
        assert 'Did the tricks pay off?' in page.locator('dialog').inner_text()
        assert 'Can I swap a partner?' in page.locator('dialog').inner_text()
        assert '1,344 Hard games' in page.locator('dialog').text_content()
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
        assert page.locator('#catalog button').count() == 8
        for fighter, text in [('mulan', 'Deal HP damage with a basic attack to ready Flank'), ('wukong', 'even if you’re alone'), ('bunyan', 'three tiles behind'), ('helsing', 'Ready Silver Bolt')]:
            tap('view ' + fighter)
            assert text in page.locator('#card').inner_text()
            settled()
        assert page.locator('#catalog [data-do="view mermaid"]').count() == 1
        page.locator('#revised').uncheck()
        page.locator('#supportOnly').check()
        assert page.locator('#catalog button').count() == 12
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
        assert page.locator('#catalog button').count() == 37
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
        assert '1 XP per charge' in page.locator('#card').inner_text()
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
        assert 'Mermaid · 1 shield' in page.locator('#support').inner_text()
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
