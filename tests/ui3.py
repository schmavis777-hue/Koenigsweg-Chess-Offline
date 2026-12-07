from playwright.sync_api import sync_playwright
exec(open('tests/ui2.py').read().split('with sync_playwright')[0])
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1440,'height':860})
    errs=[]
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(500)
    # --- Coach-Training
    pg.click('.nav-i[data-v=train]'); pg.wait_for_timeout(300)
    pg.click('.cfg .segs .seg:has-text("Weiß")'); pg.click('text=Training starten'); pg.wait_for_timeout(700)
    click(pg,'e2'); click(pg,'e4'); pg.wait_for_timeout(3500)
    drag(pg,'f1','c4'); pg.wait_for_timeout(3500)
    # grober Patzer: Dame raus ins Nichts
    pg.screenshot(path='tests/c_play.png')
    print('Chat:', pg.eval_on_selector_all('.chat .bub','e=>e.map(x=>x.innerText.replace(/\\n/g," | ").slice(0,140))'))
    # --- Eröffnungen
    pg.click('.nav-i[data-v=openings]'); pg.wait_for_timeout(400)
    pg.click('.op-card:has-text("Italienische Partie")'); pg.wait_for_timeout(500)
    for i in range(5): pg.click('.controls .btn:has-text("Weiter")'); pg.wait_for_timeout(250)
    pg.click('.chip:has-text("Alternativen")'); pg.wait_for_timeout(1800)
    pg.screenshot(path='tests/o_learn.png')
    pg.click('.seg[data-m=practice]'); pg.wait_for_timeout(600)
    drag(pg,'a2','a3'); pg.wait_for_timeout(1500)   # falsch
    drag(pg,'e2','e4'); pg.wait_for_timeout(1500)   # richtig
    pg.screenshot(path='tests/o_practice.png')
    print('Chat O:', pg.eval_on_selector_all('.chat .bub','e=>e.map(x=>x.innerText.replace(/\\n/g," | ").slice(0,200))'))
    pg.click('.seg[data-m=drill]'); pg.wait_for_timeout(1200)
    pg.screenshot(path='tests/o_drill.png')
    print('errors:',errs)
    b.close()
