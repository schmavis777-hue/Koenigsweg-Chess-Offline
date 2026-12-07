from playwright.sync_api import sync_playwright
exec(open('tests/ui2.py').read().split('with sync_playwright')[0])
BOT="{id:'e600',name:'T',elo:600,emoji:'♟',hue:10,kind:'elo',bio:'x',say:{}}"
def sqb(pg,name):
    bb = pg.eval_on_selector('.bd', 'e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width]}')
    f=ord(name[0])-97; r=int(name[1])-1
    return bb[0]+(7-f+.5)*bb[2]/8, bb[1]+(r+.5)*bb[2]/8
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1440,'height':860})
    errs=[]
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(500)
    pg.evaluate(f"App.startGame({{mode:'bot',bot:{BOT},userColor:'w',tc:{{m:3,i:0}},hints:true,takeback:true}})"); pg.wait_for_timeout(500)
    drag(pg,'e2','e4'); pg.wait_for_timeout(2200)
    drag(pg,'d2','d4'); pg.wait_for_timeout(2200)
    print('Uhr läuft:', pg.evaluate("App.cur.clockOn"), pg.eval_on_selector_all('.clock','e=>e.map(x=>x.textContent)'))
    pg.evaluate("App.cur.clock.w=300; App.cur.clock.b=100000"); 
    pg.wait_for_timeout(1200)
    print('Ende durch Zeit:', pg.evaluate("App.cur.over"), pg.evaluate("App.cur.result && App.cur.result.reason"))
    # Als Schwarz spielen, Zug mit richtigen Koordinaten
    pg.evaluate(f"App.startGame({{mode:'bot',bot:{BOT},userColor:'b',tc:{{m:0,i:0}},hints:true,takeback:true}})"); pg.wait_for_timeout(2500)
    x1,y1=sqb(pg,'e7'); x2,y2=sqb(pg,'e5'); pg.mouse.move(x1,y1); pg.mouse.down(); pg.mouse.move(x2,y2,steps=6); pg.mouse.up(); pg.wait_for_timeout(2500)
    print('Züge als Schwarz:', pg.eval_on_selector_all('.movelist .mv','e=>e.map(x=>x.textContent).join(" ")'))
    # Remis-Angebot (zu früh)
    pg.click('.controls .btn:has-text("Remis")'); pg.wait_for_timeout(300)
    print('Remis-Hinweis:', pg.eval_on_selector_all('.chat .bub','e=>e.slice(-1)[0].innerText'))
    pg.screenshot(path='tests/black.png')
    # Charakter-Bot Hannah 10 Züge Stabilität
    print('errors:',errs)
    b.close()
