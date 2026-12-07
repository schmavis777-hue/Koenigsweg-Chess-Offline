from playwright.sync_api import sync_playwright
exec(open('tests/ui2.py').read().split('with sync_playwright')[0])
BOT="{id:'e600',name:'T',elo:600,emoji:'♟',hue:10,kind:'elo',bio:'x',say:{}}"
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1440,'height':860})
    errs=[]
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(500)
    # 1) Umwandlung
    pg.evaluate(f"App.startGame({{mode:'bot',bot:{BOT},userColor:'w',tc:{{m:0,i:0}},startFen:'8/P6k/8/8/8/8/8/K7 w - - 0 1',noBook:true,hints:true,takeback:true}})")
    pg.wait_for_timeout(500)
    drag(pg,'a7','a8'); pg.wait_for_timeout(300)
    print('Promo-Dialog sichtbar:', pg.eval_on_selector_all('.promo-btn','e=>e.length'))
    pg.screenshot(path='tests/promo.png')
    pg.click('.promo-btn >> nth=0'); pg.wait_for_timeout(2500)
    print('Züge:', pg.eval_on_selector_all('.movelist .mv','e=>e.map(x=>x.textContent).join(" ")'))
    # 2) Schwarz: Bot beginnt
    pg.evaluate(f"App.startGame({{mode:'bot',bot:{BOT},userColor:'b',tc:{{m:3,i:0}},hints:true,takeback:true}})"); pg.wait_for_timeout(2500)
    print('Als Schwarz, erste Züge:', pg.eval_on_selector_all('.movelist .mv','e=>e.map(x=>x.textContent).join(" ")'), 'Brett-Ausrichtung', pg.evaluate("App.cur.board.orient"))
    # Tipp
    pg.click('.controls .btn:has-text("Tipp")'); pg.wait_for_timeout(1500)
    print('Pfeile nach Tipp:', pg.eval_on_selector_all('.bd-mark g','e=>e.length'), '| Chat:', pg.eval_on_selector_all('.chat .bub','e=>e.slice(-1)[0].innerText'))
    # Takeback
    drag(pg,'e7','e5'); pg.wait_for_timeout(2500)
    n1=nmoves(pg); pg.click('.controls .btn:has-text("Zurück")'); pg.wait_for_timeout(500)
    print('Züge vor/nach Zurücknehmen:', n1, nmoves(pg))
    # 3) Zeit
    pg.evaluate("App.cur.clockOn=true; App.cur.clock.b=250; App.cur.clock.w=250"); pg.wait_for_timeout(1500)
    print('Ende durch Zeit:', pg.evaluate("App.cur.over"), pg.evaluate("App.cur.result && App.cur.result.reason"))
    pg.wait_for_timeout(900); pg.screenshot(path='tests/timeout.png')
    # 4) Matt: Schäferzug gegen Hannah
    pg.evaluate("App.go('play')"); pg.wait_for_timeout(200)
    pg.evaluate(f"App.startGame({{mode:'bot',bot:{BOT},userColor:'w',tc:{{m:0,i:0}},startFen:'6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',noBook:true,hints:false,takeback:false}})"); pg.wait_for_timeout(400)
    drag(pg,'a1','a8'); pg.wait_for_timeout(1800)
    print('Matt erkannt:', pg.evaluate("App.cur.result && App.cur.result.reason"), '| Modal:', pg.eval_on_selector_all('.res-t','e=>e.map(x=>x.textContent)'))
    pg.screenshot(path='tests/mate.png')
    # gespeicherte Partien
    print('Gespeicherte Partien:', pg.evaluate("JSON.parse(localStorage.getItem('kw_games')).length"))
    print('errors:',errs)
    b.close()
