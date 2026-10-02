"""Shell, CSS, palette and components for the Y5AM OS screen mockups (direction A)."""
import json, os, re, html

HERE = os.path.dirname(os.path.abspath(__file__))
KB = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
ICON_DIRS = [os.path.join(KB, 'libraries/icons/antelum'), os.path.join(KB, 'libraries/icons/lucide')]
D = json.load(open(os.path.join(HERE, 'data.json'), encoding='utf-8'))
esc = lambda s: html.escape(str(s if s is not None else ''), quote=True)

# key: (name, route, group, one-line purpose)
SCREENS = {
 'home': ('Home', '/', 'Home', 'What to do now, what is waiting, how the sprint is going'),
 'tickets': ('Tickets', '/tickets', 'Work', 'Every ticket, as a board or a list'),
 'ticket': ('Ticket', '/tickets/<id>', 'Work', 'One ticket: spec, acceptance, history'),
 'epics': ('Epics', '/epics', 'Work', 'All epics with progress'),
 'epic': ('Epic', '/epics/<slug>', 'Work', 'The tickets of one epic'),
 'projects': ('Projects', '/projects', 'Work', 'Tracker projects'),
 'project': ('Project', '/projects/<slug>', 'Work', 'The epics and tickets of one project'),
 'progress': ('Progress', '/progress', 'Work', 'Sprint and commit progress'),
 'routines': ('Routines', '/routines', 'Work', 'The scheduled routines, as a week grid'),
 'routine': ('Routine', '/routines/<id>', 'Work', 'One routine and its runs'),
 'calendar': ('Calendar', '/calendar', 'Work', 'Two weeks of events and due dates'),
 'mail': ('Mail', '/mail', 'Work', 'Ranked inbox triage'),
 'studio': ('Studio', '/studio', 'Create', 'Every generated image, video and audio'),
 'studioitem': ('Studio item', '/studio/<id>', 'Create', 'One generation with its prompt and uses'),
 'studiocreate': ('Create', '/studio/create', 'Create', 'Write a subject, pick a style, generate'),
 'videos': ('Videos', '/videos', 'Create', 'Video projects'),
 'videoproject': ('Video project', '/videos/<project>', 'Create', 'The versions of one video'),
 'videoversion': ('Video version', '/videos/<project>/<version>', 'Create', 'Review one version'),
 'library': ('Library', '/library', 'Create', 'Design systems, palettes, motion, icons'),
 'agents': ('Agents', '/agents', 'Team', 'The lead and the specialists, and what they are doing'),
 'agent': ('Agent', '/agents/<id>', 'Team', 'One agent: role, skills, tickets'),
 'skills': ('Skills', '/skills', 'Team', 'Every skill, with a map by agent'),
 'skill': ('Skill', '/skills/<name>', 'Team', 'One skill and who uses it'),
 'ring': ('The ring', '/ring', 'Know', 'Every page the OS has built'),
 'ringpage': ('Ring page', '/ring/<slug>', 'Know', 'One built page with its sidecar'),
 'docs': ('Docs', '/docs', 'Know', 'The knowledge repo, by folder and by practice'),
 'doc': ('Doc', '/docs/<path>', 'Know', 'One document'),
 'playbooks': ('Playbooks', '/playbooks', 'Know', 'How a piece of work moves'),
 'brain': ('Brain', '/brain', 'Know', 'The link graph'),
 'search': ('Search', '/search', 'System', 'One query across everything'),
 'apps': ('Apps', '/apps', 'System', 'Local apps and outside links'),
 'settings': ('Settings', '/settings', 'System', 'Appearance, home page, system status'),
 'notfound': ('Not found', '/404', 'System', 'A path that does not exist'),
}
FILES = {k: ('404' if k == 'notfound' else k) + '.html' for k in SCREENS}
F = lambda k: FILES[k]
NAV_PARENT = {'ticket': 'tickets', 'epic': 'epics', 'project': 'projects', 'routine': 'routines', 'studioitem': 'studio', 'studiocreate': 'studio',
              'videoproject': 'videos', 'videoversion': 'videos', 'agent': 'agents', 'skill': 'skills', 'ringpage': 'ring', 'doc': 'docs', 'search': None, 'notfound': None}

_used = set()
def ic(n, cls=''):
    _used.add(n)
    return f'<svg class="ic {cls}" aria-hidden="true"><use href="#i-{n}"/></svg>'

def sprite():
    out = []
    for n in sorted(_used):
        for d in ICON_DIRS:
            p = os.path.join(d, n + '.svg')
            if os.path.exists(p):
                inner = re.sub(r'^.*?<svg[^>]*>|</svg>\s*$', '', open(p, encoding='utf-8').read().strip(), flags=re.S)
                out.append(f'<symbol id="i-{n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">{inner}</symbol>')
                break
        else:
            raise SystemExit('missing icon ' + n)
    return '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + ''.join(out) + '</svg>'

# ---------- components ----------
def sa(label, key, route):
    return f'<a class="sa" href="{F(key)}" title="Owner page {route}">{esc(label)}<span class="rt">{esc(route)}</span>{ic("arrow-right")}</a>'

def card(title, body, see=None, icon=None, cls='', sub=''):
    h = f'<h2>{ic(icon) if icon else ""}{esc(title)}{f"<small>{sub}</small>" if sub else ""}</h2>' if title else ''
    s = f'<p class="cf">{see}</p>' if see else ''
    return f'<section class="card {cls}">{h}{body}{s}</section>'

def status_b(s):
    cls = {'Done': 'ok', 'In Progress': 'now', 'Review': 'rev'}.get(s, '')
    return f'<span class="b {cls}">{esc(s)}</span>'

def tlink(tid, key='ticket'):
    return f'<a class="key" href="{F("ticket")}" title="/tickets/{esc(tid)}">{esc(tid)}</a>'

def trow(t, cols=('key', 'task', 'status', 'due')):
    cells = {'key': tlink(t['id']), 'task': f'<span class="tt">{esc(t["task"])}</span>', 'status': status_b(t['status']),
             'due': f'<span class="meta">due {esc(t["due"] or "none")}</span>', 'epic': f'<a class="meta lnk" href="{F("epic")}">{esc(t["epic"])}</a>',
             'who': f'<span class="meta">{esc(t["assignee"])}</span>'}
    return f'<div class="rw t{len(cols)}">' + ''.join(cells[c] for c in cols) + '</div>'

def crumbs(items):
    out = []
    for i, (lbl, key) in enumerate(items):
        out.append(f'<a href="{F(key)}">{esc(lbl)}</a>' if key else f'<span aria-current="page">{esc(lbl)}</span>')
    return '<nav class="crumbs" aria-label="Breadcrumb">' + ic('layout-dashboard') + ''.join(('<span class="sep">/</span>' if i else '') + o for i, o in enumerate(out)) + '</nav>'

def head(crumb_items, title, sub, route, actions=''):
    return (f'<header class="hd">{crumbs(crumb_items)}<div class="hd-row"><div><h1>{esc(title)}</h1><p class="sub">{sub}</p></div>'
            f'<div class="acts">{actions}</div></div><p class="route">{ic("link")}<span>Path</span> {esc(route)}</p></header>')

def openin(items, title='Open in'):
    li = ''.join(f'<a class="oi" href="{F(k)}"><span>{ic(i)}{esc(l)}</span><em>{esc(r)}</em></a>' for l, k, r, i in items)
    return card(title, f'<div class="oil">{li}</div>', icon='external-link')

def btn(label, key=None, kind='', icon=None, href=None):
    h = href or (F(key) if key else '#')
    return f'<a class="btn {kind}" href="{h}">{ic(icon) if icon else ""}{esc(label)}</a>'

def pixel(aid, size=48):
    p = D['pix'].get(aid) or {}
    px = p.get('pixels')
    if not px: return ''
    rows = len(px); half = len(px[0]); w = half * 2
    cells = ''.join(f'<rect x="{x}" y="{y}" width="1" height="1"/><rect x="{w-1-x}" y="{y}" width="1" height="1"/>' for y, r in enumerate(px) for x, v in enumerate(r) if v)
    return f'<svg class="pix" width="{size}" height="{round(size*rows/w)}" viewBox="0 0 {w} {rows}" aria-hidden="true" fill="{p.get("color") or "currentColor"}">{cells}</svg>'

def bar(done, total, label=''):
    pct = round(100 * done / total) if total else 0
    return f'<div class="pbar" role="img" aria-label="{done} of {total} done {label}"><i style="width:{pct}%"></i></div>'

def thumb(name, alt, cls=''):
    return f'<img class="th {cls}" src="assets/img/{name}.jpg" alt="{esc(alt)}" loading="lazy">'

def across(items):
    li = ''.join(f'<a href="{F(k)}">{ic("arrow-right")}{esc(l)}<span class="rt">{esc(r)}</span></a>' for l, k, r in items)
    return f'<nav class="across" aria-label="Related screens"><h2>Related screens</h2><div>{li}</div></nav>'

# ---------- palette data ----------
def palette_data(tickets, ring, studio, docs, agents, skills):
    scr = [[v[0], v[1], F(k), v[2], v[3]] for k, v in SCREENS.items()]
    items = []
    for t in tickets: items.append(['Tickets', f'{t["id"]}  {t["task"]}', t['epic'], F('ticket')])
    for a in ring: items.append(['The ring', a['title'], a.get('kind') or '', F('ringpage')])
    for s in studio: items.append(['Studio', s['title'][:90], s['provider'], F('studioitem')])
    for d in docs: items.append(['Docs', d['path'], d.get('when', ''), F('doc')])
    for a in agents: items.append(['Agents', a['name'], a['role'], F('agent')])
    for s in skills: items.append(['Skills', s, '', F('skill')])
    return json.dumps({'screens': scr, 'items': items}, ensure_ascii=False)

CSS = r"""
:root{--ink:#021529;--navy:#0B2D4F;--slate:#4A5B70;--paper:#F7F7F7;--white:#FFFFFF;--wash:#EEF4FA;--line:#D9DEE5;--control:#718398;
--beam:#0C91F6;--sky:#6FC3F7;--action:#006BC7;--ok:#176B4B;--dmuted:#A9C2DA;--dline:#45627E;
--display:'Outfit',system-ui,sans-serif;--body:'IBM Plex Sans',system-ui,sans-serif;--r-c:.5rem;--r-card:.75rem;
--bg:var(--paper);--card:var(--white);--text:var(--ink);--muted:var(--slate);--rule:var(--line);--accent:var(--action);--tint:var(--wash);--on-accent:var(--white);--ctl:var(--control);--okc:var(--ok)}
html[data-ground=dark]{--bg:var(--ink);--card:var(--navy);--text:var(--paper);--muted:var(--dmuted);--rule:var(--dline);--accent:var(--sky);--tint:color-mix(in srgb,var(--navy) 76%,var(--sky));--on-accent:var(--ink);--ctl:var(--dmuted);--okc:var(--sky)}
*{box-sizing:border-box;margin:0}
html{color-scheme:light}html[data-ground=dark]{color-scheme:dark}
body{font:400 15px/1.5 var(--body);background:var(--bg);color:var(--text);-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
h1,h2,h3{font-family:var(--display);font-weight:500;letter-spacing:-.02em}
.ic{width:20px;height:20px;flex:none}
.num{font-variant-numeric:tabular-nums}
[hidden]{display:none!important}
.shell{display:grid;grid-template-columns:248px minmax(0,1fr);min-height:100vh}
.rail{background:var(--ink);color:var(--white);padding:18px 12px;position:sticky;top:0;height:100vh;overflow:auto;border-right:1px solid var(--dline);display:flex;flex-direction:column;gap:6px}
.rail>*{flex-shrink:0}
.rbrand{display:flex;align-items:center;gap:12px;font:500 22px var(--display);padding:4px 8px 10px}.rbrand img{height:30px}
.seg2{display:flex;border:1px solid var(--dline);border-radius:var(--r-c);overflow:hidden;margin:0 4px 8px}
.seg2 a{flex:1;text-align:center;min-height:40px;font-weight:500;color:var(--dmuted);display:flex;align-items:center;justify-content:center}
.seg2 a[aria-current]{background:var(--sky);color:var(--ink)}
.rn{display:flex;flex-direction:column;gap:2px}
.rn a{display:flex;align-items:center;gap:10px;min-height:38px;padding:0 10px;border-radius:8px;color:var(--dmuted);font:500 14px var(--body);transition:background .15s,color .15s}
.rn a:hover,.rn a[aria-current]{background:var(--navy);color:var(--white)}
.rn a[aria-current] .ic{color:var(--sky)}
.rn .ic{width:18px;height:18px}
.rn small{margin-left:auto;font-size:12px;color:var(--dmuted)}
.rg{margin-top:4px}
.rg summary{list-style:none;display:flex;align-items:center;gap:6px;min-height:34px;padding:0 10px;font:600 12px var(--body);color:var(--dmuted);cursor:pointer;border-radius:8px}
.rg summary::-webkit-details-marker{display:none}
.rg summary .ic{width:14px;height:14px;transition:transform .15s;transform:rotate(-90deg)}
.rg[open] summary .ic{transform:none}
.rg summary:hover{color:var(--white)}
.rfoot{margin-top:auto;border-top:1px solid var(--dline);padding-top:8px}
.content{min-width:0}
.top{position:sticky;top:0;z-index:15;display:flex;align-items:center;gap:12px;padding:10px 32px;background:color-mix(in srgb,var(--navy) 86%,transparent);-webkit-backdrop-filter:blur(20px);backdrop-filter:blur(20px);border-bottom:1px solid var(--dline);color:var(--white)}
@supports not (backdrop-filter:blur(1px)){.top{background:var(--navy)}}
@media (prefers-reduced-transparency:reduce){.top{background:var(--navy);-webkit-backdrop-filter:none;backdrop-filter:none}}
.mbrand{display:none;align-items:center;gap:10px;font:500 20px var(--display)}.mbrand img{height:26px}
.cmdbtn{min-width:0;flex:0 1 520px;display:flex;align-items:center;gap:10px;min-height:44px;padding:9px 14px;border:1px solid var(--dline);border-radius:var(--r-c);background:color-mix(in srgb,var(--ink) 45%,transparent);color:var(--dmuted);cursor:pointer;font:400 15px var(--body)}
.cmdbtn:hover{border-color:var(--sky);color:var(--white)}
.cmdbtn span{flex:1;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
kbd{font:500 12px var(--body);border:1px solid var(--dline);border-radius:4px;padding:1px 6px;color:var(--dmuted)}
.proto{margin-left:auto;display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 12px;border:1px solid var(--sky);border-radius:99px;color:var(--sky);font:600 12px var(--body);background:none;cursor:pointer}
.iconbtn{width:44px;height:44px;border:1px solid var(--dline);border-radius:var(--r-c);display:grid;place-items:center;color:var(--white);background:none;cursor:pointer}
.iconbtn:hover{border-color:var(--sky)}
.hz{height:28px;position:relative}.hz svg{position:absolute;inset:0;width:100%;height:100%}
.page{max-width:1280px;margin:0 auto;padding:0 32px 72px}
.crumbs{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--muted);flex-wrap:wrap}
.crumbs .ic{width:16px;height:16px}.crumbs a:hover{color:var(--accent);text-decoration:underline}.crumbs .sep{opacity:.6}
.hd{margin:2px 0 20px}
.hd-row{display:flex;gap:20px;align-items:flex-end;justify-content:space-between;margin-top:8px;flex-wrap:wrap}
h1{font-size:32px;line-height:1.1}
.sub{color:var(--muted);margin-top:6px;max-width:70ch}
.route{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--muted);margin-top:10px}.route .ic{width:14px;height:14px}.route span{font-weight:600}
.acts{display:flex;gap:8px;flex-wrap:wrap}
.btn{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 18px;border-radius:var(--r-c);background:var(--accent);color:var(--on-accent);font-weight:600;border:1px solid var(--accent);cursor:pointer;font-size:14px}
.btn:hover{filter:brightness(1.1)}
.btn.ghost{background:none;color:var(--accent)}
.btn .ic{width:18px;height:18px}
.g2,.g3,.g4,.gm{display:grid;gap:20px}
.g2{grid-template-columns:repeat(2,minmax(0,1fr))}.g3{grid-template-columns:repeat(3,minmax(0,1fr))}.g4{grid-template-columns:repeat(4,minmax(0,1fr))}
.gm{grid-template-columns:minmax(0,1fr) 340px;align-items:start}
.col{display:flex;flex-direction:column;gap:20px;min-width:0}
.card{background:var(--card);border:1px solid var(--rule);border-radius:var(--r-card);padding:16px 18px;min-width:0}
.card h2{font-size:17px;display:flex;align-items:center;gap:8px;margin-bottom:8px}
.card h2 .ic{color:var(--accent)}
.card h2 small{margin-left:auto;font:500 13px var(--body);color:var(--muted)}
.cf{margin-top:8px;padding-top:8px;border-top:1px solid var(--rule)}
.sa{display:inline-flex;align-items:center;gap:6px;min-height:36px;color:var(--accent);font-weight:500;font-size:14px;text-decoration:underline;text-underline-offset:.2em;flex-wrap:wrap}
.sa .ic{width:16px;height:16px}.rt{font-size:12px;font-weight:400;color:var(--muted);text-decoration:none}
.lnk{color:var(--accent);text-decoration:underline;text-underline-offset:.2em}
.key{font:600 13px var(--body);color:var(--accent);white-space:nowrap}
.key:hover{text-decoration:underline}
.meta{font-size:13px;color:var(--muted)}
.b{display:inline-flex;align-items:center;gap:4px;font:600 12px var(--body);padding:2px 9px;border-radius:99px;background:var(--tint);color:var(--text);white-space:nowrap}
.b.now{background:var(--accent);color:var(--on-accent)}.b.ok{color:var(--okc)}.b.rev{border:1px solid var(--accent)}
.rw{display:grid;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--rule);min-height:48px}
.rw:first-child{border-top:0}
.t4,.r4{grid-template-columns:76px minmax(0,1fr) 108px 110px}
.t3{grid-template-columns:76px minmax(0,1fr) 120px}.t2{grid-template-columns:76px minmax(0,1fr)}.r3{grid-template-columns:minmax(0,1fr) 120px 100px}
.t5{grid-template-columns:76px minmax(0,1fr) 150px 108px 110px}
.r2{grid-template-columns:minmax(0,1fr) auto}
.t6{grid-template-columns:76px minmax(0,1fr) 170px 120px 108px 110px}
.tt{font-size:14px;min-width:0}
.pbar{height:6px;border-radius:99px;background:var(--tint);margin:6px 0;overflow:hidden;border:1px solid var(--rule)}.pbar i{display:block;height:100%;background:var(--accent)}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:1px;background:var(--rule);border:1px solid var(--rule);border-radius:var(--r-card);overflow:hidden}
.stats div{background:var(--card);padding:12px 14px}
.stats b{display:block;font:500 28px/1.1 var(--display);color:var(--text)}
.stats span{font-size:13px;color:var(--muted)}
.th{width:100%;display:block;border-radius:var(--r-c);background:var(--tint);object-fit:cover;aspect-ratio:16/9}
.th.tall{aspect-ratio:4/5}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:16px}
.tile{display:flex;flex-direction:column;gap:8px;background:var(--card);border:1px solid var(--rule);border-radius:var(--r-card);padding:10px;transition:border-color .15s}
.tile:hover{border-color:var(--accent)}
.tile h3{font:500 15px var(--body);line-height:1.35}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.chip{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 14px;border:1px solid var(--rule);border-radius:99px;background:var(--card);font:500 13px var(--body);color:var(--text)}
.chip[aria-pressed=true],.chip.on{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.chip small{font-size:12px;opacity:.8}
.tools{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:16px}
.field{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border:1px solid var(--ctl);border-radius:var(--r-c);background:var(--card);color:var(--muted);min-width:220px;flex:1 1 220px;max-width:360px}
.fl{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600}
.in{min-height:44px;padding:10px 14px;border:1px solid var(--ctl);border-radius:var(--r-c);background:var(--card);color:var(--text);font:400 15px var(--body);width:100%}
textarea.in{min-height:104px}
.kv{display:grid;grid-template-columns:110px minmax(0,1fr);gap:8px 12px;font-size:14px}.kv dt{color:var(--muted)}.kv dd{margin:0;min-width:0;overflow-wrap:anywhere}
.oil{display:flex;flex-direction:column}
.oi{display:flex;justify-content:space-between;align-items:center;gap:10px;min-height:48px;padding:6px 0;border-top:1px solid var(--rule);flex-wrap:wrap}
.oi:first-child{border-top:0}.oi span{display:flex;align-items:center;gap:10px;font-weight:500;color:var(--accent)}.oi span .ic{width:18px;height:18px}.oi:hover span{text-decoration:underline}.oi em{font-style:normal;font-size:12px;color:var(--muted);overflow-wrap:anywhere}
.across{margin-top:32px;padding-top:16px;border-top:1px solid var(--rule)}
.across h2{font-size:15px;margin-bottom:8px;color:var(--muted)}
.across div{display:flex;gap:6px 22px;flex-wrap:wrap}
.across a{display:inline-flex;align-items:center;gap:6px;min-height:36px;color:var(--accent);font-weight:500;font-size:14px}.across a:hover{text-decoration:underline}.across .ic{width:16px;height:16px}
.kan{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;align-items:start}
.kc{background:var(--tint);border-radius:var(--r-card);padding:10px;display:flex;flex-direction:column;gap:8px;min-width:0}
.kc h3{font:600 13px var(--body);display:flex;justify-content:space-between;padding:2px 4px}
.kt{background:var(--card);border:1px solid var(--rule);border-radius:var(--r-c);padding:10px;font-size:13px;display:flex;flex-direction:column;gap:4px}
.kt:hover{border-color:var(--accent)}.kt .tt{font-size:13px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.tabs{display:flex;gap:4px;border-bottom:1px solid var(--rule);margin-bottom:16px;overflow:auto}
.tabs a{min-height:44px;display:flex;align-items:center;padding:0 14px;color:var(--muted);font-weight:500;border-bottom:3px solid transparent;white-space:nowrap}
.tabs a[aria-current]{color:var(--text);border-color:var(--accent)}
.pix{display:block}.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.empty{padding:18px;border:1px dashed var(--ctl);border-radius:var(--r-c);color:var(--muted);font-size:14px}
.empty b{display:block;color:var(--text);margin-bottom:2px}
.note{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid var(--rule);border-radius:var(--r-c);font-size:13px;color:var(--muted)}.note .ic{width:18px;height:18px;margin-top:1px;color:var(--accent)}
.prose{max-width:72ch;font-size:15px}.prose h2{font-size:22px;margin:22px 0 8px}.prose p{margin:8px 0}
.week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px}
.wd{background:var(--card);border:1px solid var(--rule);border-radius:var(--r-c);min-height:150px;padding:8px;display:flex;flex-direction:column;gap:6px;min-width:0}
.wd h3{font:600 13px var(--body);display:flex;justify-content:space-between;color:var(--muted)}
.wd.today{border-color:var(--accent)}
.ev{font-size:12px;background:var(--tint);border-radius:6px;padding:4px 6px;line-height:1.3;overflow-wrap:anywhere}.ev b{display:block;font-weight:600}
.ring{position:relative;width:min(100%,460px);aspect-ratio:1;margin:0 auto}.ring svg{width:100%;height:100%}
.ringc{position:absolute;inset:0;display:grid;place-content:center;text-align:center;pointer-events:none}
.ringc b{font:500 72px/1 var(--display);letter-spacing:-.04em}.ringc span{color:var(--muted)}
.rdot circle{fill:var(--ctl);transition:r .15s}.rdot.nw circle{fill:var(--accent)}.rdot:hover circle,.rdot:focus circle{r:10}.rdot:focus{outline:none}.rdot:focus circle{stroke:var(--accent);stroke-width:3}
.frame{border:1px solid var(--rule);border-radius:var(--r-card);overflow:hidden;background:var(--card)}
.frame .bar{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--rule);font-size:12px;color:var(--muted)}
.frame img{display:block;width:100%}
.player{position:relative;border-radius:var(--r-card);overflow:hidden;background:var(--ink)}
.player img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}
.player .pl{position:absolute;inset:0;display:grid;place-items:center}
.player .pl span{width:64px;height:64px;border-radius:50%;background:var(--ink);border:2px solid var(--sky);display:grid;place-items:center;color:var(--sky)}
.player .pl .ic{width:28px;height:28px}
.ctrl{display:flex;align-items:center;gap:12px;padding:10px 4px;font-size:13px;color:var(--muted)}
.tl{height:8px;background:var(--tint);border-radius:99px;flex:1;position:relative}.tl i{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--accent);border-radius:99px}
.hist{display:flex;flex-direction:column;gap:14px}
.hist li{list-style:none;display:grid;grid-template-columns:12px minmax(0,1fr);gap:12px;font-size:14px}
.hist i{width:9px;height:9px;border-radius:50%;background:var(--accent);margin-top:7px}
.hist p{overflow-wrap:anywhere}
.ac{display:grid;grid-template-columns:24px minmax(0,1fr);gap:10px;padding:10px 0;border-top:1px solid var(--rule);font-size:14px}.ac:first-child{border-top:0}.ac .ic{color:var(--okc)}.ac em{display:block;font-style:normal;font-size:13px;color:var(--muted);overflow-wrap:anywhere}
.tree{font-size:14px}.tree .rw{min-height:44px}
.cmd{position:fixed;inset:0;background:color-mix(in srgb,var(--ink) 55%,transparent);display:grid;place-items:start center;padding-top:10vh;z-index:50;opacity:0;pointer-events:none;transition:opacity .16s}
.cmd.on{opacity:1;pointer-events:auto}
.cmd-box{width:min(660px,calc(100% - 24px));background:var(--card);color:var(--text);border:1px solid var(--rule);border-radius:var(--r-card);overflow:hidden}
.cmd-in{display:flex;gap:12px;align-items:center;padding:12px 18px;border-bottom:1px solid var(--rule)}
.cmd-in input{flex:1;background:none;border:0;color:inherit;font:400 17px var(--body);outline:0;min-height:36px}
.cmd-in .ic{color:var(--accent)}.cmd-in kbd{border-color:var(--rule);color:var(--muted)}
.scopes{display:flex;gap:6px;padding:8px 14px;border-bottom:1px solid var(--rule);flex-wrap:wrap}
.scopes button{min-height:34px;padding:0 12px;border:1px solid var(--rule);border-radius:99px;background:none;color:var(--muted);font:500 13px var(--body);cursor:pointer}
.scopes button[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.cmd ul{list-style:none;padding:6px;max-height:min(50vh,430px);overflow:auto}
.cmd .g{padding:10px 12px 4px;font:600 12px var(--body);color:var(--muted)}
.cmd li.o a{padding:8px 12px;border-radius:var(--r-c);display:flex;gap:12px;align-items:baseline;min-height:44px;align-items:center}
.cmd li.o span{color:var(--muted);font-size:13px;margin-left:auto;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:42%}
.cmd li.o b{font-weight:500;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cmd li.o[aria-selected=true] a{background:var(--tint);outline:2px solid var(--accent);outline-offset:-2px}
.cmd-f{padding:10px 18px;border-top:1px solid var(--rule);font-size:13px;color:var(--muted)}
.mock{font-size:12px;padding:14px 32px;color:var(--muted);border-top:1px solid var(--rule)}
.dock{display:none}
@media (max-width:1100px){.shell{display:block}.rail{display:none}.mbrand{display:flex}.g4{grid-template-columns:repeat(2,minmax(0,1fr))}.gm{grid-template-columns:1fr}.g3{grid-template-columns:repeat(2,minmax(0,1fr))}.kan{grid-template-columns:repeat(3,minmax(0,1fr))}.top{padding:10px 20px}.page{padding:0 20px 72px}}
@media (max-width:720px){
 h1{font-size:26px}.g2,.g3,.g4,.kan{grid-template-columns:1fr}.top{padding:8px 12px;gap:8px}.cmdbtn{flex:1}.cmdbtn kbd,.cmdbtn span,.proto span{display:none}.proto{margin-left:0;padding:0 10px}
 .page{padding:0 16px 24px}.rt{display:none}.hz{height:20px}
 .rw{display:flex!important;flex-wrap:wrap;gap:4px 12px}.rw .tt{flex:1 1 200px}.rw .pbar{min-width:120px;flex:1 1 120px}
 .week{grid-template-columns:1fr}.wd{min-height:0}
 .ringc b{font-size:52px}.kv{grid-template-columns:96px minmax(0,1fr)}.tiles{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
 .dock{display:flex;position:sticky;bottom:0;background:var(--ink);border-top:1px solid var(--dline);z-index:20}
 .dock a,.dock button{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0 10px;color:var(--dmuted);font:400 12px var(--body);min-height:56px;background:none;border:0;cursor:pointer}
 .dock a[aria-current]{color:var(--sky)}.dock .ic{width:22px;height:22px}
 .mock{padding:12px 16px}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
"""

JS = r"""
(function(){
var root=document.documentElement,sv=null;try{sv=localStorage.getItem('y5ground')}catch(e){}
function setG(g){root.dataset.ground=g;try{localStorage.setItem('y5ground',g)}catch(e){}}
document.querySelectorAll('[data-ground-toggle]').forEach(function(b){b.addEventListener('click',function(){setG(root.dataset.ground==='dark'?'light':'dark')})});
var P=JSON.parse(document.getElementById('pal').textContent),cmd=document.getElementById('cmd'),q=document.getElementById('cmdq'),list=document.getElementById('cmdl'),sel=0,items=[],scope='All',last=null;
document.querySelectorAll('[data-scope]').forEach(function(b){b.addEventListener('click',function(){scope=b.dataset.scope;document.querySelectorAll('[data-scope]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});sel=0;render();q.focus()})});
function render(){var v=q.value.trim().toLowerCase(),rows=[];
 if(scope==='All'||scope==='Screens'){P.screens.forEach(function(s){if(!v||(s[0]+' '+s[1]+' '+s[4]).toLowerCase().indexOf(v)>-1)rows.push([scope==='Screens'||!v?'Screens, '+s[3]:'Screens',s[0],s[1],s[2]])})}
 if(v||(scope!=='All'&&scope!=='Screens')){P.items.forEach(function(d){if((scope==='All'||d[0]===scope)&&(!v||(d[1]+' '+d[2]).toLowerCase().indexOf(v)>-1))rows.push([d[0],d[1],d[2],d[3]])})}
 rows=rows.slice(0,v?14:60);items=rows;list.innerHTML='';var g='';
 if(!rows.length){var e=document.createElement('li');e.className='g';e.textContent='Nothing matches. Try a ticket key, a page name or a path.';list.appendChild(e)}
 rows.forEach(function(d,i){if(d[0]!==g){g=d[0];var h=document.createElement('li');h.className='g';h.setAttribute('role','presentation');h.textContent=g;list.appendChild(h)}
 var li=document.createElement('li');li.className='o';li.setAttribute('role','option');li.setAttribute('aria-selected',i===sel);var a=document.createElement('a');a.href=d[3];var b=document.createElement('b');b.textContent=d[1];var s=document.createElement('span');s.textContent=d[2];a.appendChild(b);a.appendChild(s);li.appendChild(a);list.appendChild(li)});
 var s=list.querySelector('[aria-selected=true]');if(s&&s.scrollIntoView)s.scrollIntoView({block:'nearest'})}
function open(){last=document.activeElement;cmd.classList.add('on');cmd.setAttribute('aria-hidden','false');q.value='';sel=0;render();setTimeout(function(){q.focus()},10)}
function close(){cmd.classList.remove('on');cmd.setAttribute('aria-hidden','true');if(last&&last.focus)last.focus()}
document.querySelectorAll('[data-open-cmd]').forEach(function(b){b.addEventListener('click',function(e){e.preventDefault();open()})});
cmd.addEventListener('mousedown',function(e){if(e.target===cmd)close()});
q.addEventListener('input',function(){sel=0;render()});
document.addEventListener('keydown',function(e){var on=cmd.classList.contains('on'),typing=/input|textarea|select/i.test(e.target.tagName);
 if((e.key==='k'&&(e.ctrlKey||e.metaKey))||(e.key==='/'&&!on&&!typing)){e.preventDefault();open();return}
 if(!on)return;
 if(e.key==='Escape')close();else if(e.key==='ArrowDown'){e.preventDefault();sel=Math.min(sel+1,items.length-1);render()}else if(e.key==='ArrowUp'){e.preventDefault();sel=Math.max(sel-1,0);render()}else if(e.key==='Enter'&&items[sel]){location.href=items[sel][3]}});
})();
"""

RAIL = [
 ('Work', 'briefcase', ['tickets', 'epics', 'projects', 'progress', 'routines', 'calendar', 'mail']),
 ('Create', 'palette', ['studio', 'videos', 'library']),
 ('Team', 'users', ['agents', 'skills']),
 ('Know', 'database', ['ring', 'docs', 'playbooks', 'brain']),
]
NAV_ICON = {'home': 'layout-dashboard', 'tickets': 'kanban', 'epics': 'layers', 'projects': 'folder', 'progress': 'trending-up', 'routines': 'clock', 'calendar': 'calendar',
            'mail': 'mail', 'studio': 'image', 'videos': 'clapperboard', 'library': 'blocks', 'agents': 'bot', 'skills': 'sparkles', 'ring': 'circle-dot', 'docs': 'file-text',
            'playbooks': 'workflow', 'brain': 'network', 'apps': 'globe', 'settings': 'settings', 'search': 'search'}

def shell(key, title, body, extra_icons=()):
    nav = NAV_PARENT.get(key, key)
    for n in NAV_ICON.values(): _used.add(n)
    for n in ('chevron-down', 'search', 'sun', 'moon', 'briefcase', 'palette', 'users', 'database', 'arrow-right', 'link', 'x', 'triangle-alert') + tuple(extra_icons): _used.add(n)
    def a(k):
        cur = ' aria-current="page"' if nav == k else ''
        return f'<a href="{F(k)}"{cur}>{ic(NAV_ICON[k])}{esc(SCREENS[k][0])}</a>'
    groups = ''.join(f'<details class="rg" open><summary>{ic("chevron-down")}{g}</summary><nav class="rn" aria-label="{g}">' + ''.join(a(k) for k in ks) + '</nav></details>' for g, _, ks in RAIL)
    home_cur = ' aria-current="page"' if nav == 'home' else ''
    dock = ''.join(f'<a href="{F(k)}"{" aria-current=page" if nav == k else ""}>{ic(NAV_ICON[k])}{n}</a>' for k, n in (('home', 'Home'), ('tickets', 'Tickets'), ('studio', 'Studio'), ('ring', 'Ring')))
    pal = palette_data(*PAL_ARGS)
    meta = SCREENS[key]
    hz = '<div class="hz"><svg viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="hg" x1="0" x2="1" y1="0" y2="0"><stop offset="0" style="stop-color:var(--action);stop-opacity:0"/><stop offset=".4" style="stop-color:var(--beam)"/><stop offset=".7" style="stop-color:var(--sky)"/><stop offset="1" style="stop-color:var(--sky);stop-opacity:0"/></linearGradient></defs><path d="M0 40Q720 -22 1440 40" fill="none" stroke="url(#hg)" stroke-width="1.5"/></svg></div>'
    out = f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)} · Y5AM OS mockup</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
<script>try{{var g=localStorage.getItem('y5ground');document.documentElement.dataset.ground=g||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}}catch(e){{}}</script>
<style>{CSS}</style></head><body>
@@SPRITE@@
<div class="shell"><aside class="rail" aria-label="Navigation">
<a class="rbrand" href="{F('home')}"><img src="assets/antelum-symbol-reconstructed-reversed.svg" alt="Antelum"><span>Y5AM</span></a>
<nav class="seg2" aria-label="Mode"><a href="{F('home')}" aria-current="page">Work</a><a href="{F('home')}">Personal</a></nav>
<nav class="rn" aria-label="Home"><a href="{F('home')}"{home_cur}>{ic('layout-dashboard')}Home</a></nav>
{groups}
<div class="rfoot"><nav class="rn" aria-label="System"><a href="{F('apps')}"{' aria-current="page"' if nav == 'apps' else ''}>{ic('globe')}Apps</a><a href="{F('settings')}"{' aria-current="page"' if nav == 'settings' else ''}>{ic('settings')}Settings</a></nav></div></aside>
<div class="content"><header class="top"><a class="mbrand" href="{F('home')}"><img src="assets/antelum-symbol-reconstructed-reversed.svg" alt="Antelum"><span>Y5AM</span></a>
<button class="cmdbtn" data-open-cmd aria-label="Search or jump to a screen">{ic('search')}<span>Search or jump to a screen</span><kbd>Ctrl K</kbd></button>
<button class="proto" data-open-cmd aria-label="Prototype: open the screen index">Prototype<span> · 33 screens</span></button>
<button class="iconbtn" data-ground-toggle aria-label="Switch between light and dark ground">{ic('moon')}</button>
<a class="iconbtn" href="{F('settings')}" aria-label="Settings">{ic('settings')}</a></header>
{hz}
<main class="page" id="main">{body}</main>
<p class="mock">Design mockup for ticket U-0020. Data read from the running OS APIs on 2 Oct 2026. Links open the sibling screens; a link to any ticket, ring page, Studio item or doc opens the example screen for that type. Screen: {esc(meta[0])} at {esc(meta[1])}.</p></div></div>
<nav class="dock" aria-label="Sections">{dock}<button data-open-cmd>{ic('search')}Go to</button></nav>
<div class="cmd" id="cmd" role="dialog" aria-modal="true" aria-label="Go to" aria-hidden="true"><div class="cmd-box"><div class="cmd-in">{ic('search')}<input id="cmdq" autocomplete="off" placeholder="Search, or type a page name or path" aria-label="Search or jump to a screen" role="combobox" aria-expanded="true" aria-controls="cmdl"><kbd>Esc</kbd></div>
<div class="scopes" role="group" aria-label="Scope"><button data-scope="All" aria-pressed="true">All</button><button data-scope="Screens" aria-pressed="false">Screens</button><button data-scope="Tickets" aria-pressed="false">Tickets</button><button data-scope="The ring" aria-pressed="false">The ring</button><button data-scope="Studio" aria-pressed="false">Studio</button><button data-scope="Docs" aria-pressed="false">Docs</button><button data-scope="Agents" aria-pressed="false">Agents</button><button data-scope="Skills" aria-pressed="false">Skills</button></div>
<ul id="cmdl" role="listbox"></ul><div class="cmd-f">Up and down to move, Enter to open, Esc to close. With no query the list is the screen index.</div></div></div>
<script type="application/json" id="pal">{pal}</script><script>{JS}</script></body></html>'''
    return out.replace('@@SPRITE@@', sprite())

PAL_ARGS = None
def set_palette(args):
    global PAL_ARGS
    PAL_ARGS = args
