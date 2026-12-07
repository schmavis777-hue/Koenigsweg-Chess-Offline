from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(); e=[]
    pg.on('pageerror',lambda x:e.append(str(x)))
    pg.goto('file:///home/claude/schach/dist/schach.html'); pg.wait_for_timeout(400)
    for lang in ['de','en']:
        r=pg.evaluate("""(lang)=>{ const C=Coach; C.langOverride=lang; C.recentReset();
          const cls=['brilliant','great','best','excellent','good','book','inaccuracy','mistake','miss','blunder'];
          const out=[]; for(let i=0;i<300;i++){ out.push(C.feedback('humor',cls[i%10])); if(i%5==0) out.push(C.msg('humor',['ok','no','win','lose','draw','greet','start'][i%7],'Max')); }
          const starts=out.map(t=>t.split(/\\s+/).slice(0,2).join(' ').toLowerCase());
          let sameStartWin=0; for(let i=0;i<starts.length;i++){ for(let j=Math.max(0,i-12);j<i;j++) if(starts[i]===starts[j]) {sameStartWin++;break;} }
          const cores=new Set(out); return {n:out.length,distinct:cores.size,distinctStarts:new Set(starts).size,sameStartInLast12:sameStartWin,sample:out.slice(0,4)}}""",lang)
        print(lang,r)
    print(e); b.close()
