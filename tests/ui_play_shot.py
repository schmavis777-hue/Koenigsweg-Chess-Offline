from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':900}); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath('dist/schach.html'))
    pg.click('.nav-i[data-v=play]')
    pg.wait_for_timeout(500)
    pg.screenshot(path='tests/play_view.png')
    chips=pg.locator('.grp-chips .chip')
    print('chips',chips.count(), 'sections',pg.locator('.bsec').count(),'cards',pg.locator('.bsec > *').count())
    if chips.count()>2:
        chips.nth(3).click(); pg.wait_for_timeout(300)
        print('visible sections after filter',pg.locator('.bsec:not([hidden])').count())
        pg.screenshot(path='tests/play_filter.png')
    print(errs); b.close()
