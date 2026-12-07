from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); ctx=b.new_context(); pg=ctx.new_page(); errs=[]; calls=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    body=open('/tmp/fake.wav','rb').read()
    def h(route): calls.append(json.loads(route.request.post_data)); route.fulfill(status=200, headers={'content-type':'audio/mpeg','access-control-allow-origin':'*'}, body=body)
    ctx.route('https://api.elevenlabs.io/**', h)
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(400)
    pg.evaluate("App.settings.coach.tts={mode:'eleven',key:'k',voiceId:'v',model:'eleven_multilingual_v2',expr:'lively',rate:1}; App.save(); App.setLang('en'); Voice.cfg=App.settings.coach.tts; 0")
    pg.evaluate("Voice.speak('WHAT?!! That was INSANE!!! Chat, look at this. Nobody saw it coming.', true)"); pg.wait_for_timeout(2500)
    for c in calls: print(c)
    print(errs); b.close()
