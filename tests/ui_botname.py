from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':900}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(400)
    pg.evaluate("""UI.Store.set('games',[{id:'g1',date:Date.now(),white:'Du',black:'Anfängerin Anna',opp:'Anfängerin Anna',botId:'e400',userColor:'w',pgn:'[White "Du"]\\n[Black "Anfängerin Anna"]\\n\\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Nxd5 6. Nxf7 Kxf7 7. Qf3+ Ke6 8. Nc3 Nb4 9. Qe4 c6 10. a3 Na6 11. d4 Nxd4 12. Qxd4 Qf6 13. Qxf6+ gxf6 *',result:'1-0',reason:'x',plies:26,tc:null,mode:'bot',oppElo:400},
      {id:'g2',date:Date.now(),white:'Du',black:'Blitz-Benno',opp:'Blitz-Benno',botId:'coach',userColor:'w',pgn:'1. e4 e5 *',result:'1-0',reason:'x',plies:2,tc:null,mode:'coach',oppElo:900}]); App.setLang('en'); App.go('analysis'); 0""")
    pg.wait_for_timeout(500)
    print('list:', pg.eval_on_selector_all('.gtxt b','e=>e.map(x=>x.innerText)'))
    pg.click('.gtxt >> nth=0'); pg.wait_for_timeout(120)
    t=pg.evaluate("document.body.innerText"); print('loading/header has German name:', 'Anfängerin' in t, '| English:', 'Beginner Anna' in t)
    pg.wait_for_timeout(8000); t=pg.evaluate("document.body.innerText"); print('after load German:', 'Anfängerin' in t, 'English:', 'Beginner Anna' in t)
    print(errs); b.close()
