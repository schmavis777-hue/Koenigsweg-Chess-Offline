from playwright.sync_api import sync_playwright
import sys
H=int(sys.argv[1]) if len(sys.argv)>1 else 844
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_context(viewport={'width':390,'height':H},device_scale_factor=2,is_mobile=True,has_touch=True).new_page(); e=[]
    pg.on('pageerror',lambda x:e.append(str(x)))
    pg.goto('file:///home/claude/koenigsweg-chess-offline/dist/schach.html'); pg.wait_for_timeout(400)
    pg.click('.btn.big'); pg.wait_for_timeout(900)
    pos=lambda: pg.evaluate("(()=>{const r=document.querySelector('.board, .bd, #board, [class*=board]').getBoundingClientRect();return [Math.round(r.top),Math.round(r.height),document.querySelector('.main').scrollTop,document.scrollingElement.scrollTop]})()")
    print('start',pos())
    sq=lambda f,r: pg.evaluate("([f,r])=>{const el=document.querySelector(`[data-sq='${f}${r}']`);if(!el)return null;const b=el.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]}",[f,r])
    print('sq e2',sq('e',2))
    moves=[('e',2,'e',4),('d',2,'d',4),('g',1,'f',3),('b',1,'c',3),('c',1,'f',4),('e',1,'e',2)]
    for m in moves:
        a=sq(m[0],m[1]); c=sq(m[2],m[3])
        if not a or not c: print('no sq'); break
        pg.mouse.click(*a); pg.wait_for_timeout(120); pg.mouse.click(*c)
        for _ in range(30):
            pg.wait_for_timeout(300)
            if pg.evaluate("document.querySelectorAll('.movelist .mv, .movelist [data-ply], .movelist span').length")>0: pass
        print(m,pos())
    pg.screenshot(path='tests/m_fixed.png'); print(e); b.close()
