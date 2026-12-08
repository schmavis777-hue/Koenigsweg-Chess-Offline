import sys
from playwright.sync_api import sync_playwright
W=int(sys.argv[1]) if len(sys.argv)>1 else 390; H=int(sys.argv[2]) if len(sys.argv)>2 else 844
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':W,'height':H},device_scale_factor=2,is_mobile=True,has_touch=True); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file:///home/claude/koenigsweg-chess-offline/dist/schach.html'); pg.wait_for_timeout(500)
    def shot(n):
        pg.wait_for_timeout(350); pg.screenshot(path=f'tests/m_{n}.png')
        o=pg.evaluate("()=>({hs:document.documentElement.scrollWidth>innerWidth+1, over:[...document.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+2&&getComputedStyle(e).position!=='fixed'&&!e.closest('.board-scroll,.movelist,.grp-chips,.overflow')}).slice(0,4).map(e=>e.className||e.tagName)})")
        print(n,o)
    for v in ['play','train','openings','analysis','settings']:
        pg.evaluate(f"App.go('{v}')"); shot(v)
    pg.evaluate("App.go('settings',{tab:'coach'})"); shot('coach')
    pg.evaluate("App.go('play')"); pg.wait_for_timeout(300); pg.evaluate("document.querySelector('.main').scrollTop=0"); shot('play_top')
    pg.click('.btn.big'); pg.wait_for_timeout(1200); pg.evaluate("document.querySelector('.main').scrollTop=0"); shot('game')
    pg.evaluate("document.querySelector('.main').scrollTop=600"); shot('game2')
    print(errs); b.close()
