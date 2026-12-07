from playwright.sync_api import sync_playwright
import sys, json, re
LANG = sys.argv[1] if len(sys.argv)>1 else 'en'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1440,'height':860})
    errs=[]
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(600)
    pg.evaluate(f"App.setLang('{LANG}'); App.go('play')"); pg.wait_for_timeout(300)
    # Coach-Vorlage Blitz-Benno
    pg.evaluate("App.go('settings',{tab:'coach'})"); pg.wait_for_timeout(300)
    pg.click('.cpreset:nth-child(2)'); pg.wait_for_timeout(300)
    print('coach', pg.evaluate("App.settings.coach.name+'/'+App.settings.coach.persona"))
    pg.screenshot(path=f'tests/lang_{LANG}_coach.png')
    # Training mit Coach: Zug spielen und Feedback ansehen
    pg.evaluate("App.go('train')"); pg.wait_for_timeout(300); pg.click('.btn.primary.big'); pg.wait_for_timeout(900)
    pg.evaluate("document.querySelector('.sq[data-sq=e2]') && 0")
    def sqclick(s):
        pg.evaluate("(s)=>{const e=document.querySelector('[data-sq=\"'+s+'\"]'); e && e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:1,clientY:1})); e && e.click();}", s)
    ok = pg.evaluate("!!document.querySelector('.board-host')")
    print('board', ok)
    pg.screenshot(path=f'tests/lang_{LANG}_train.png')
    # Bot-Partie in DE/EN starten und aufgeben -> Ergebnisdialog
    pg.evaluate("App.go('play')"); pg.wait_for_timeout(300); pg.click('.btn.primary.big'); pg.wait_for_timeout(800)
    pg.click('.controls .btn.danger'); pg.wait_for_timeout(300)
    pg.screenshot(path=f'tests/lang_{LANG}_resign.png')
    pg.click('.modal .btn.danger'); pg.wait_for_timeout(1500)
    pg.screenshot(path=f'tests/lang_{LANG}_result.png')
    # Analyse der gespeicherten Partie
    pg.click('.res-btns .btn.primary'); pg.wait_for_timeout(2500)
    pg.screenshot(path=f'tests/lang_{LANG}_analysis.png')
    # Import dialog
    pg.evaluate("App.go('openings')"); pg.wait_for_timeout(500)
    print('cards', pg.evaluate("document.querySelectorAll('.op-card').length"), pg.inner_text('.op-count'))
    pg.click('text=' + ('＋ Import your own lines' if LANG=='en' else '＋ Eigene Linien importieren')); pg.wait_for_timeout(200)
    pg.fill('.modal input', 'Test-Linie'); pg.fill('.modal textarea', '1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O')
    pg.click('.modal .btn.primary'); pg.wait_for_timeout(500)
    print('after import', pg.inner_text('.op-count'), pg.evaluate("D=DATA.openings.filter(o=>o.custom).length"))
    pg.screenshot(path=f'tests/lang_{LANG}_openings.png')
    # Studienansicht einer neuen Eröffnung, Zugfolge durchklicken
    pg.fill('.search', 'Najdorf'); pg.wait_for_timeout(300)
    pg.click('.op-card'); pg.wait_for_timeout(400)
    for i in range(10): pg.click('.controls .btn.primary'); pg.wait_for_timeout(80)
    pg.screenshot(path=f'tests/lang_{LANG}_study2.png')
    ms = pg.evaluate("Object.keys(I18N.misses)")
    EN=re.compile(r"\b(the|you|your|and|is|to|of|that|with|for|are|this|it|on|in|at|an)\b",re.I)
    DE=re.compile(r"[äöüßÄÖÜ]|\b(der|die|das|und|nicht|mit|du|dein|ein|eine|ist|zu|auf)\b")
    out=[m for m in ms if not (EN.search(m) and not DE.search(m))]
    print('MISSES', json.dumps(out, ensure_ascii=False))
    # sichtbarer Text auf deutsche Wörter prüfen (EN)
    if LANG=='en':
        txt = pg.evaluate("document.body.innerText")
        print('DE-chars in body:', re.findall(r"[^\s]*[äöüß][^\s]*", txt)[:20])
    print('errors:',errs)
    b.close()
