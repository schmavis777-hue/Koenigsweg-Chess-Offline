from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(400)
    for per in ['hype','warm','dry']:
      for lg in ['de','en']:
        r=pg.evaluate("""([per,lg])=>{Coach.langOverride=lg; Coach.recentReset(); const cls=['brilliant','great','best','good','book','inaccuracy','mistake','blunder','miss','excellent'];
          const out=[]; for(let i=0;i<300;i++){ out.push(Coach.feedback(per, cls[i%cls.length])); }
          const uniq=new Set(out).size; let adj=0; for(let i=1;i<out.length;i++) if(out[i]===out[i-1]) adj++;
          const ok=[]; for(let i=0;i<60;i++) ok.push(Coach.msg(per,'ok','Coach')); Coach.langOverride=null;
          return [uniq,adj,new Set(ok).size,out[3],out[8]]}""",[per,lg])
        print(per,lg,'300 Bewertungen -> verschiedene:',r[0],'| direkt aufeinander gleich:',r[1],'| ok-Meldungen 60 ->',r[2],'|',r[3],'|',r[4])
    print(errs); b.close()
