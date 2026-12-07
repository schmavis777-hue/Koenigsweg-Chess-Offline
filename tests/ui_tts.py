from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':900}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(500)
    pg.evaluate("App.go('settings',{tab:'coach'})"); pg.wait_for_timeout(400)
    pg.click('text=ElevenLabs (online, deine Stimme)'); pg.wait_for_timeout(300)
    pg.fill('input[placeholder^="API-Key"]','test'); pg.fill('input[placeholder^="Voice-ID"]','abc'); pg.keyboard.press('Tab')
    print(pg.evaluate("JSON.stringify(App.settings.coach.tts)"))
    pg.evaluate("document.querySelector('.voice-card').scrollIntoView()"); pg.screenshot(path='tests/tts.png')
    # speak-Hook: sys mode, Aufruf darf nicht werfen
    pg.click('text=Windows-Stimme (offline)'); pg.wait_for_timeout(200)
    print(pg.evaluate("(Voice.speak('Hello there. He sacrificed the queen!!', true), 'ok')"))
    pg.evaluate("App.go('train')"); pg.wait_for_timeout(300); pg.click('.btn.primary.big'); pg.wait_for_timeout(1500)
    print(errs); b.close()
