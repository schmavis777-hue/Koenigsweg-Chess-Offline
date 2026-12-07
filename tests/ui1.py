from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1440,'height':860})
    errs=[]
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(700)
    pg.screenshot(path='tests/s_play.png')
    for v,name in [('train','s_train'),('openings','s_open'),('analysis','s_an'),('settings','s_set')]:
        pg.click(f'.nav-i[data-v={v}]'); pg.wait_for_timeout(500); pg.screenshot(path=f'tests/{name}.png')
    print('errors:',errs)
    b.close()
