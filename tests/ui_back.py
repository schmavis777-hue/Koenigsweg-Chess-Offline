from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True).new_page(); e=[]
    pg.on('pageerror',lambda x:e.append(str(x)))
    pg.add_init_script("window.__exit=0; window.Capacitor={Plugins:{App:{addListener:(n,f)=>{window.__back=f},exitApp:()=>{window.__exit++}}}};")
    pg.goto('file:///home/claude/koenigsweg-chess-offline/dist/schach.html'); pg.wait_for_timeout(400)
    print('desktop btn hidden:', pg.locator('a.get-desktop').count()==0)
    pg.evaluate("App.go('settings')"); pg.evaluate("__back()"); print('settings->', pg.evaluate("App.view"))
    pg.evaluate("__back()"); print('toast', pg.locator('.toast').inner_text(), 'exit', pg.evaluate("__exit"))
    pg.evaluate("__back()"); print('exit after 2nd', pg.evaluate("__exit"))
    pg.click('.btn.big'); pg.wait_for_timeout(800); pg.evaluate("__back()"); print('in game toast:', pg.locator('.toast').last.inner_text(), pg.evaluate("document.body.classList.contains('in-game')"))
    print(e); b.close()
