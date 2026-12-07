from playwright.sync_api import sync_playwright
import sys, json, re
LANG = sys.argv[1] if len(sys.argv)>1 else 'en'
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':1440,'height':860})
    errs=[]
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(600)
    pg.evaluate(f"App.setLang('{LANG}'); App.go('play')"); pg.wait_for_timeout(300)
    def nav(v, tab=None):
        pg.evaluate(f"App.go('{v}'" + (f",{{tab:'{tab}'}}" if tab else "") + ")"); pg.wait_for_timeout(350)
    for v in ['play','train','openings','analysis']: nav(v)
    for t in ['board','coach','general']: nav('settings',t)
    # persona samples
    nav('settings','coach')
    for el in pg.query_selector_all('.persona'): el.click()
    # play: bot game
    nav('play'); pg.click('.btn.primary.big'); pg.wait_for_timeout(1200)
    for sel in ['[data-k=hint]','.btn.danger']: pass
    pg.screenshot(path=f'tests/lang_{LANG}_game.png')
    # opening study
    nav('openings'); pg.click('.op-card'); pg.wait_for_timeout(500)
    for i in range(6):
        pg.click('.controls .btn.primary'); pg.wait_for_timeout(120)
    for c in pg.query_selector_all('.ask .chip')[:3]: c.click(); pg.wait_for_timeout(300)
    pg.click('.seg[data-m=practice]'); pg.wait_for_timeout(500)
    pg.click('.seg[data-m=drill]'); pg.wait_for_timeout(500)
    pg.screenshot(path=f'tests/lang_{LANG}_study.png')
    ms = pg.evaluate("Object.keys(I18N.misses)")
    print('MISSES', len(ms)); print(json.dumps(ms, ensure_ascii=False, indent=0))
    print('errors:',errs)
    b.close()
