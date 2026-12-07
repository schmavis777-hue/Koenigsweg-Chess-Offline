from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); ctx=b.new_context(viewport={'width':1440,'height':900}); pg=ctx.new_page(); errs=[]; calls=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    body=open('/tmp/fake.wav','rb').read()
    def handler(route):
        calls.append(route.request.post_data); route.fulfill(status=200, headers={'content-type':'audio/mpeg','access-control-allow-origin':'*'}, body=body)
    ctx.route('https://api.elevenlabs.io/**', handler)
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(500)
    pg.evaluate("App.settings.coach.persona='hype'; App.settings.coach.lang='en'; App.save(); App.go('settings',{tab:'coach'})"); pg.wait_for_timeout(300)
    pg.click('text=ElevenLabs (online, deine Stimme)'); pg.wait_for_timeout(300)
    pg.fill('input[placeholder^="API-Key"]','k'); pg.fill('input[placeholder^="Voice-ID"]','vid1'); pg.keyboard.press('Tab')
    print('lines', pg.evaluate("Voice.packLines('hype','en','Coach').length"))
    pg.click('text=⬇ Stimmpaket erzeugen'); pg.wait_for_selector('.pack .err:not(:empty)', timeout=60000)
    print(pg.inner_text('.pack .err'), '| api calls', len(calls), '|', pg.inner_text('.pk-s'))
    pg.screenshot(path='tests/pack.png', full_page=False)
    # offline: Satz aus Cache
    ctx.set_offline(True); n0=len(calls)
    pg.evaluate("window.__plays=0; const O=window.Audio; window.Audio=function(u){const a=new O(u); const pl=a.play.bind(a); a.play=()=>{window.__plays++; return pl();}; return a;}")
    pg.evaluate("Voice.speak('Brilliant move! WHAT?! A brilliant move! That is absurdly good!', true)"); pg.wait_for_timeout(1500)
    print('offline plays', pg.evaluate("window.__plays"), 'new api calls', len(calls)-n0)
    pg.evaluate("Voice.speak('Some sentence that was never generated.', true)"); pg.wait_for_timeout(800)
    print('uncached offline -> err:', pg.evaluate("Voice.err"))
    print(errs); b.close()
