from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1440,'height':900}); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(500)
    res=pg.evaluate("""async()=>{ const out=[]; const bots=DATA.bots; 
      for(const bt of bots){ try{ const r=await UI.Eng.req(0,{type:'bot',startFen:null,moves:['e2e4'],elo:bt.elo,movetime:60,style:bt.style||null,pBl:bt.pBl}); out.push(r&&r.move?1:0);}catch(e){out.push('ERR '+bt.id+' '+e)} }
      return [out.length, out.filter(x=>x===1).length, out.filter(x=>typeof x==='string')]}""")
    print('Bots getestet:',res[0],'mit Zug:',res[1],'Fehler:',res[2])
    pg.click('.nav-i[data-v=play]'); pg.wait_for_timeout(600); pg.screenshot(path='tests/bots_list.png')
    print(errs); b.close()
