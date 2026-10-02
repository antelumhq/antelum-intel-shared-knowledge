"""Screenshot every mockup at 1440 and 390, light and dark. Usage: python shots.py [page ...]"""
import sys, os
from playwright.sync_api import sync_playwright
H = os.path.dirname(os.path.abspath(__file__)); M = os.path.join(H, '..', 'mockups')
pages = sys.argv[1:] or sorted(f[:-5] for f in os.listdir(M) if f.endswith('.html'))
with sync_playwright() as p:
    b = p.chromium.launch()
    for scheme in ('light', 'dark'):
        for w, h in ((1440, 900), (390, 844)):
            ctx = b.new_context(viewport={'width': w, 'height': h}, color_scheme=scheme, device_scale_factor=1)
            pg = ctx.new_page()
            for n in pages:
                pg.goto(__import__('pathlib').Path(os.path.abspath(os.path.join(M, n + '.html'))).as_uri())
                pg.wait_for_timeout(350)
                ov = pg.evaluate('document.documentElement.scrollWidth>document.documentElement.clientWidth+1')
                if ov: print('HORIZONTAL SCROLL', n, w, scheme)
                hh=pg.evaluate('document.documentElement.scrollHeight')
                pg.set_viewport_size({'width': w, 'height': hh})
                if ov: print(pg.evaluate("[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,4).map(e=>e.tagName+'.'+e.className)"))
                pg.screenshot(path=os.path.join(M, f'{n}-{w}-{scheme}.png'), full_page=True)
                pg.set_viewport_size({'width': w, 'height': h})
            ctx.close()
    b.close()
print('done', len(pages))
