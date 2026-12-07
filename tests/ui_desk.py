from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':900}); e=[]
    pg.on('pageerror',lambda x:e.append(str(x)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(400)
    a=pg.locator('a.get-desktop'); print(a.get_attribute('href'), a.inner_text()); pg.screenshot(path='tests/desk.png')
    pg.locator('.lang-sw button').nth(1).click(); pg.wait_for_timeout(500); print(pg.locator('a.get-desktop').inner_text())
    c=b.new_context(user_agent='Mozilla/5.0 Electron/30'); q=c.new_page(); q.goto('file:///home/claude/schach/dist/schach.html'); print('electron count',q.locator('a.get-desktop').count()); print(e); b.close()
