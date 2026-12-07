from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':860}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(500)
    pg.evaluate("App.go('settings',{tab:'coach'})"); pg.wait_for_timeout(300)
    pg.set_input_files('input[type=file]','/tmp/av.png'); pg.wait_for_timeout(600)
    print('img len', pg.evaluate("App.settings.coach.img.length"), pg.evaluate("getComputedStyle(document.querySelector('.av-prev .avatar')).backgroundImage.slice(0,30)"))
    pg.click('text=English >> nth=-1'); pg.wait_for_timeout(200)
    print('lang', pg.evaluate("App.settings.coach.lang+' '+I18N.get()+' | '+Coach.feedback('hype','brilliant')"))
    pg.evaluate("App.go('train')"); pg.wait_for_timeout(300); pg.screenshot(path='tests/img_train.png')
    pg.reload(); pg.wait_for_timeout(500)
    print('persist', pg.evaluate("App.settings.coach.img.length+' '+App.settings.coach.lang+' '+(Coach.langOverride)"))
    print(errs); b.close()
