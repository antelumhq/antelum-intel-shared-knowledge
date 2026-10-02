"""Write the board gallery page into the ring folder, with its sidecar json."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shell import SCREENS, FILES, esc

OWNS = {'home': 'Nothing; summaries of at most five items', 'tickets': 'Ticket list and board', 'ticket': 'One ticket', 'epics': 'Epic list', 'epic': 'One epic',
        'projects': 'Project list', 'project': 'One project', 'progress': 'Sprint and commit stats', 'routines': 'Routine list', 'routine': 'One routine',
        'calendar': 'Events and due dates', 'mail': 'Mail triage', 'studio': 'Every generation', 'studioitem': 'One generation', 'studiocreate': 'The create form',
        'videos': 'Video projects', 'videoproject': 'Versions of a video', 'videoversion': 'One version for review', 'library': 'Library items and icons',
        'agents': 'Agent list', 'agent': 'One agent', 'skills': 'Skill list and map', 'skill': 'One skill', 'ring': 'Ring pages', 'ringpage': 'One built page',
        'docs': 'Documents and practices', 'doc': 'One document', 'playbooks': 'Playbooks', 'brain': 'The link graph', 'search': 'Search results',
        'apps': 'Apps and outside links', 'settings': 'Appearance, home page, status', 'notfound': 'Nothing'}
MVP = ['home', 'tickets', 'ticket', 'epic', 'studio', 'studioitem', 'videoversion', 'ring', 'docs', 'search']
groups = {}
for k, v in SCREENS.items():
    groups.setdefault(v[2], []).append(k)
cards = ''
for g in ['Home', 'Work', 'Create', 'Team', 'Know', 'System']:
    items = ''
    for k in groups[g]:
        n, r, _, d = SCREENS[k]
        f = FILES[k]
        shot = f'os-screens/{f[:-5]}-1440-light.png'
        badge = '<span class="b">MVP</span>' if k in MVP else ''
        items += (f'<article class="c"><a href="os-screens/{f}" class="im"><img src="{shot}" alt="Screenshot of {esc(n)}" loading="lazy"></a>'
                  f'<h3><a href="os-screens/{f}">{esc(n)}</a>{badge}</h3><p class="r">{esc(r)}</p><p>Owns: {esc(OWNS[k])}</p></article>')
    cards += f'<section><h2>{g}<small>{len(groups[g])}</small></h2><div class="grid">{items}</div></section>'

CSS = """:root{--ink:#021529;--navy:#0B2D4F;--slate:#4A5B70;--paper:#F7F7F7;--white:#FFFFFF;--wash:#EEF4FA;--line:#D9DEE5;--action:#006BC7;--sky:#6FC3F7;--dmuted:#A9C2DA;--dline:#45627E;--beam:#0C91F6;--bg:var(--paper);--card:var(--white);--text:var(--ink);--muted:var(--slate);--rule:var(--line);--acc:var(--action)}
@media (prefers-color-scheme:dark){:root{--bg:var(--ink);--card:var(--navy);--text:var(--paper);--muted:var(--dmuted);--rule:var(--dline);--acc:var(--sky)}}
*{box-sizing:border-box;margin:0}body{font:400 15px/1.5 'IBM Plex Sans',system-ui,sans-serif;background:var(--bg);color:var(--text)}a{color:inherit}:focus-visible{outline:3px solid var(--acc);outline-offset:3px}
h1,h2,h3{font-family:'Outfit',system-ui,sans-serif;font-weight:500;letter-spacing:-.02em}
header{padding:40px 32px 8px;max-width:1280px;margin:auto}h1{font-size:36px;line-height:1.1}header p{max-width:68ch;color:var(--muted);margin-top:8px}
.go{display:inline-flex;align-items:center;min-height:48px;margin-top:18px;padding:0 22px;border-radius:.5rem;background:var(--acc);color:var(--bg);font-weight:600;text-decoration:none}
.hz{height:28px;max-width:1280px;margin:12px auto 0;padding:0 32px}.hz svg{width:100%;height:100%}
main{max-width:1280px;margin:auto;padding:0 32px 64px}section{margin-top:28px}h2{font-size:22px;display:flex;gap:10px;align-items:baseline}h2 small{font:500 14px 'IBM Plex Sans',sans-serif;color:var(--muted)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px;margin-top:12px}
.c{background:var(--card);border:1px solid var(--rule);border-radius:.75rem;padding:10px;display:flex;flex-direction:column;gap:6px}
.im img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;object-position:top;border-radius:.5rem;border:1px solid var(--rule)}
.c h3{font-size:17px;display:flex;gap:8px;align-items:center}.c h3 a{text-decoration:none}.c h3 a:hover{text-decoration:underline}
.b{font:600 12px 'IBM Plex Sans',sans-serif;padding:1px 8px;border-radius:99px;background:var(--acc);color:var(--bg)}.r{font-size:13px;color:var(--acc);font-weight:600}.c p:last-child{font-size:13px;color:var(--muted)}
footer{max-width:1280px;margin:auto;padding:0 32px 40px;color:var(--muted);font-size:13px}
@media (max-width:600px){header,main,footer,.hz{padding-left:16px;padding-right:16px}h1{font-size:28px}}"""

HZ = ('<div class="hz"><svg viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="0">'
      '<stop offset="0" style="stop-color:var(--action);stop-opacity:0"/><stop offset=".4" style="stop-color:var(--beam)"/><stop offset=".7" style="stop-color:var(--sky)"/>'
      '<stop offset="1" style="stop-color:var(--sky);stop-opacity:0"/></linearGradient></defs><path d="M0 40Q720 -22 1440 40" fill="none" stroke="url(#g)" stroke-width="1.5"/></svg></div>')

page = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Y5AM OS screens</title>'
        '<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">'
        f'<style>{CSS}</style></head><body>'
        '<header><h1>Y5AM OS screens</h1><p>Ticket U-0020. Thirty-three screens in the calm command centre shell. Every object and list has one owner page, and every other page shows at most five items with a See all link. '
        'The mockups are one clickable prototype: open Home and move through it, or press Ctrl K on any screen for the screen index. Data comes from the running OS, read on 2 Oct 2026.</p>'
        '<a class="go" href="os-screens/home.html">Open the prototype at Home</a></header>'
        f'{HZ}<main>{cards}</main>'
        '<footer>The ownership map, the five flows and the proposed build increments are in the knowledge repo, content/os-screens (inventory.md, flows.md). Screenshots at 1440 and 390, light and dark, sit beside each mockup there.</footer></body></html>')
out = 'C:/antelumhq/y5am-os/artifacts/work/'
open(out + 'os-screens.html', 'w', encoding='utf-8').write(page)
json.dump({"title": "Y5AM OS screens", "icon": "layout", "kind": "design", "created": "2026-10-02",
           "note": "U-0020: gallery of all 33 OS screens with path and what each owns. One clickable prototype in the calm command centre shell, light and dark, 1440 and 390. The ownership map and flows are in the knowledge repo, content/os-screens."},
          open(out + 'os-screens.json', 'w', encoding='utf-8'), indent=2)
print('ok')
