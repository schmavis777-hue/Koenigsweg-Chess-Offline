from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':900}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(400)
    pg.evaluate("App.setLang('en')"); print('EN names:', pg.evaluate("[App.settings.coach.name, App.settings.name]"))
    pg.evaluate("App.settings.coach.name='Blitz-Benno'; App.setLang('de'); App.setLang('en')"); print('EN preset:', pg.evaluate("App.settings.coach.name"))
    pg.evaluate("App.setLang('de')"); print('DE:', pg.evaluate("App.settings.coach.name"))
    pg.evaluate("App.settings.coach.name='Mein Coach'; App.setLang('en')"); print('custom kept:', pg.evaluate("App.settings.coach.name"))
    pg.evaluate("App.settings.coach.name='Coach Lena'; App.settings.coach.tts={mode:'system',rate:1}; App.save(); App.setLang('en'); App.settings.coach.persona='hype'; 0")
    pg.evaluate("window.__sp=[]; speechSynthesis.speak=u=>{window.__sp.push(u.text)}; 0")
    pg.evaluate("App.go('analysis')"); pg.wait_for_timeout(300)
    pg.fill('.pgn-in','[White "Anna"]\n[Black "Ben"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Nxd5 6. Nxf7 Kxf7 7. Qf3+ Ke6 8. Nc3 Nb4 9. Qe4 c6 10. a3 Na6 11. d4 Nxd4 12. Qxd4 Qf6 13. Qxf6+ gxf6 *')
    pg.click('.btn.primary'); pg.wait_for_timeout(9000)
    pg.evaluate("window.__sp.length=0; 0")
    for i in range(8): pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(300)
    sp=pg.evaluate("window.__sp"); print('spoken in analysis:', len(sp)); print(sp[-3:])
    print(errs); b.close()
