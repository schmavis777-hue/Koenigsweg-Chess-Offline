from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True).new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/koenigsweg-chess-offline/dist/schach.html'); pg.wait_for_timeout(400)
    pg.evaluate("""UI.Store.set('games',[{id:'g1',date:Date.now(),white:'Du',black:'Anfängerin Anna',opp:'Anfängerin Anna',botId:'e400',userColor:'w',pgn:'[White "Du"]\\n[Black "Anfängerin Anna"]\\n\\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Nxd5 6. Nxf7 Kxf7 7. Qf3+ Ke6 8. Nc3 Nb4 9. Qe4 c6 10. a3 Na6 11. d4 Nxd4 12. Qxd4 Qf6 13. Qxf6+ gxf6 *',result:'1-0',reason:'x',plies:26,tc:null,mode:'bot',oppElo:400}]); App.go('analysis'); 0""")
    pg.wait_for_timeout(400); pg.screenshot(path='tests/m_an_list.png')
    pg.click('.gtxt >> nth=0'); pg.wait_for_timeout(9000)
    for i in range(7): pg.keyboard.press('ArrowRight'); pg.wait_for_timeout(100)
    pg.wait_for_timeout(300); pg.screenshot(path='tests/m_an_view.png'); print(errs); b.close()
