from playwright.sync_api import sync_playwright
import re, json
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1440,'height':860}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(500)
    pg.evaluate("App.setLang('en'); App.settings.coach.persona='hype'; App.go('analysis')"); pg.wait_for_timeout(300)
    pg.fill('.pgn-in','[White "Anna"]\n[Black "Ben"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Nxd5 6. Nxf7 Kxf7 7. Qf3+ Ke6 8. Nc3 Nb4 9. Qe4 c6 10. a3 Na6 11. d4 Nxd4 12. Qxd4 Qf6 13. Qxf6+ gxf6 *')
    pg.click('.btn.primary'); pg.wait_for_timeout(9000)
    for i in range(14): pg.keyboard.press('ArrowRight')
    pg.wait_for_timeout(300)
    pg.screenshot(path='tests/lang_en_analysis2.png')
    txt = pg.evaluate("document.body.innerText")
    print(re.findall(r"[^\s]*[äöüß][^\s]*", txt)[:10])
    ms = pg.evaluate("Object.keys(I18N.misses)"); print([m for m in ms if re.search(r"[äöüß]|\b(der|die|das|und|nicht|mit|du)\b",m)])
    print(errs); b.close()
