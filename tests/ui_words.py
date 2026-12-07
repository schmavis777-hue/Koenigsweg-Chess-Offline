from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); ctx=b.new_context(viewport={'width':1440,'height':1000}); pg=ctx.new_page(); errs=[]; calls=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    body=open('/tmp/fake.wav','rb').read()
    def handler(route):
        calls.append(route.request.post_data); route.fulfill(status=200, headers={'content-type':'audio/mpeg','access-control-allow-origin':'*'}, body=body)
    ctx.route('https://api.elevenlabs.io/**', handler)
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(500)
    pg.evaluate("App.settings.coach.persona='hype'; App.settings.coach.lang='en'; App.save(); App.go('settings',{tab:'coach'})"); pg.wait_for_timeout(300)
    pg.click('text=ElevenLabs (online, deine Stimme)'); pg.wait_for_timeout(300)
    pg.fill('input[placeholder^="API-Key"]','k'); pg.fill('input[placeholder^="Voice-ID"]','vid1'); pg.keyboard.press('Tab')
    # speakable
    for t in ['Better was Nxe5+. It would have mated in 3 moves.','1. e4 e5 2. Nf3 Nc6 3. Bb5','Castling O-O and then O-O-O, exd5 and e8=Q#.']:
        print(repr(pg.evaluate("t=>Voice.speakable(t)", t)))
    print('pack lines unchanged by speakable:', pg.evaluate("Voice.packLines('hype','en','Coach').every(l=>Voice.speakable(l)===l)"))
    for sc in ['basic','full']:
        n=pg.evaluate("sc=>{const w=Voice.wordList('hype','en',sc);return [w.length,w.join('').length]}", sc); print('words', sc, n)
    print('de words', pg.evaluate("[Voice.wordList('hype','de','basic').length, Voice.wordList('hype','de','full').length]"))
    pg.screenshot(path='tests/words_ui.png', full_page=True)
    # Wortpaket (Basis)
    pg.click('text=⬇ Wortpaket erzeugen'); pg.locator('.pack').nth(1).locator('.err:not(:empty)').wait_for(timeout=240000)
    print(pg.locator('.pack').nth(1).locator('.err').inner_text(), '| api calls', len(calls), '|', pg.locator('.pack').nth(1).locator('.pk-s').inner_text())
    # offline: dynamischer Satz (nie als Satz erzeugt) -> Wort-Zusammensetzung
    ctx.set_offline(True); n0=len(calls)
    pg.evaluate("window.__src=0; const S=AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start=function(){window.__src++; return S.apply(this,arguments)}; 0")
    pg.evaluate("Voice.speak('Knight takes bishop on f3, check. Better was Nxe5 in 3 moves.', true)"); pg.wait_for_timeout(2500)
    print('offline stitched sources', pg.evaluate("window.__src"), 'via', pg.evaluate("Voice.via"), 'new api calls', len(calls)-n0)
    pg.evaluate("Voice.speak('Zebra quantum spaghetti.', true)"); pg.wait_for_timeout(800)
    print('unknown words -> system voice, via', pg.evaluate("Voice.via"), 'err', pg.evaluate("Voice.err"))
    print(errs); b.close()
