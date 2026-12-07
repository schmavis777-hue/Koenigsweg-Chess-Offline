from playwright.sync_api import sync_playwright
import time
def sq(pg, name, orient='w'):
    bb = pg.eval_on_selector('.bd', 'e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width]}')
    f=ord(name[0])-97; r=int(name[1])-1
    x = f if orient=='w' else 7-f; y = 7-r if orient=='w' else r
    return bb[0]+(x+.5)*bb[2]/8, bb[1]+(y+.5)*bb[2]/8
def click(pg,name):
    x,y=sq(pg,name); pg.mouse.click(x,y)
def drag(pg,a,b):
    x1,y1=sq(pg,a); x2,y2=sq(pg,b); pg.mouse.move(x1,y1); pg.mouse.down(); pg.mouse.move((x1+x2)/2,(y1+y2)/2,steps=4); pg.mouse.move(x2,y2,steps=4); pg.mouse.up()
def nmoves(pg): return pg.eval_on_selector_all('.movelist .mv','e=>e.length')
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1440,'height':860})
    errs=[]
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(500)
    pg.click('text=Weiß >> nth=0') if False else None
    pg.click('.cfg .segs .seg:has-text("Weiß")')
    pg.click('.bot:has-text("Vereinsspieler Viktor")')
    pg.click('.tc:has-text("3 | 2")')
    pg.click('text=Partie starten'); pg.wait_for_timeout(800)
    click(pg,'e2'); pg.wait_for_timeout(100)
    print('Zielfelder nach Klick auf e2:', pg.eval_on_selector_all('.sq.tg','e=>e.length'))
    pg.screenshot(path='tests/g_select.png')
    click(pg,'e4'); pg.wait_for_timeout(2500)
    print('Züge nach e4 + Botantwort:', nmoves(pg))
    # Premove: klicke g1 (Springer) -> f3 während Bot denkt (nach eigenem Zug)
    drag(pg,'d2','d4'); pg.wait_for_timeout(80)
    click(pg,'g1'); click(pg,'f3'); pg.wait_for_timeout(60)
    print('Premove-Felder markiert:', pg.eval_on_selector_all('.sq.pre','e=>e.length'))
    pg.wait_for_timeout(3500)
    print('Züge nach Premove:', nmoves(pg), pg.eval_on_selector_all('.movelist .mv','e=>e.map(x=>x.textContent).join(" ")'))
    print('Uhr:', pg.eval_on_selector_all('.clock','e=>e.map(x=>x.textContent)'))
    pg.screenshot(path='tests/g_play.png')
    pg.click('.controls .btn.danger'); pg.wait_for_timeout(200); pg.click('.modal .btn.danger'); pg.wait_for_timeout(1200)
    pg.screenshot(path='tests/g_end.png')
    pg.click('text=Partie analysieren'); 
    pg.wait_for_selector('.analysis', timeout=60000); pg.wait_for_timeout(600)
    pg.screenshot(path='tests/g_analysis.png')
    pg.click('text=Nächster Fehler'); pg.wait_for_timeout(500)
    print('errors:',errs)
    b.close()
