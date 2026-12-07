import sys
from playwright.sync_api import sync_playwright
url, out = sys.argv[1], sys.argv[2]
w = int(sys.argv[3]) if len(sys.argv)>3 else 1200
h = int(sys.argv[4]) if len(sys.argv)>4 else 640
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width':w,'height':h}, device_scale_factor=1)
    errs=[]
    pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url); pg.wait_for_timeout(600); pg.screenshot(path=out)
    print('errors:', errs); b.close()
