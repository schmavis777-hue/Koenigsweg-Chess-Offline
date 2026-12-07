from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); pg=b.new_page(viewport={'width':1440,'height':1500}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(500)
    pg.evaluate("App.go('settings',{tab:'coach'})"); pg.wait_for_timeout(500)
    pg.set_input_files('.v-row:nth-of-type(2) input[type=file] >> nth=0','/tmp/c.wav') if False else None
    fis = pg.query_selector_all('.voice-card input[type=file]'); print('slots', len(fis))
    fis[1].set_input_files(['/tmp/c.wav','/tmp/c.wav']); pg.wait_for_timeout(600)
    print('count rook', pg.evaluate("Voice.count('sac_r')"), pg.inner_text('.voice-card .v-row:nth-of-type(3) .v-n') if False else '')
    print('play ok', pg.evaluate("Voice.play(['sac_r'])"), 'miss', pg.evaluate("Voice.play(['sac_q'])"), 'fallback', pg.evaluate("Voice.play(['sac_q','sac_r'])"))
    pg.screenshot(path='tests/voice.png', full_page=True)
    pg.reload(); pg.wait_for_timeout(700)
    print('persist', pg.evaluate("Voice.count('sac_r')"))
    print('slots for brilliant rook', pg.evaluate("Coach.voiceSlots({cls:'brilliant',sacP:'r'})"))
    print(errs); b.close()
