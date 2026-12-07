from playwright.sync_api import sync_playwright
import time
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1440,'height':900})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(500)
    t=time.time(); pg.click('.nav-i[data-v=openings]'); pg.wait_for_timeout(600); print('list ms', int((time.time()-t)*1000))
    print(pg.inner_text('.op-count'))
    pg.fill('.search','caro'); pg.wait_for_timeout(500); print(pg.inner_text('.op-count'))
    pg.screenshot(path='tests/db_list.png')
    pg.click('.op-card:has-text("Caro-Kann") >> nth=0'); pg.wait_for_timeout(700)
    print('lines', pg.eval_on_selector_all('.lines .line','e=>e.length'))
    pg.fill('.line-q','advance'); pg.wait_for_timeout(200)
    print('visible', pg.eval_on_selector_all('.lines .line','e=>e.filter(x=>x.style.display!=="none").length'))
    pg.click('.lines .line:visible >> nth=1'); pg.wait_for_timeout(500)
    for i in range(4): pg.click('.controls .btn:has-text("Weiter")'); pg.wait_for_timeout(200)
    pg.screenshot(path='tests/db_study.png')
    print(errs)
