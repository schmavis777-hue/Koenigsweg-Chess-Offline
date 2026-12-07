from playwright.sync_api import sync_playwright
exec(open('tests/ui2.py').read().split('with sync_playwright')[0])
BOT="{id:'e600',name:'T',elo:600,emoji:'♟',hue:10,kind:'elo',bio:'x',say:{}}"
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1440,'height':860})
    errs=[]
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(500)
    for i,(bd,pc) in enumerate([('nacht','neon'),('marmor','modern'),('gruen','kontrast'),('nuss','gold')]):
        pg.evaluate(f"App.settings.board='{bd}';App.settings.pieces='{pc}';App.save()")
        pg.evaluate(f"App.startGame({{mode:'bot',bot:{BOT},userColor:'w',tc:{{m:0,i:0}},startFen:'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 1',noBook:true,hints:true,takeback:true}})")
        pg.wait_for_timeout(500)
        pg.screenshot(path=f'tests/theme{i}.png', clip={'x':190,'y':10,'width':720,'height':800})
    print('errors:',errs)
    b.close()
