"""Screen bodies. Each function returns (title, body_html, extra_icons). Data is real, snapshot of 2 Oct 2026."""
import math, re
from shell import *

TASKS = D['tasks']
T = {t['id']: t for t in TASKS}
STATUS_ORDER = ['Backlog', 'Context', 'Spec', 'Design', 'Ready', 'In Progress', 'Review', 'Done']
def by(status): return [t for t in TASKS if t['status'] == status]
def short(s, n=90): s = re.sub(r'\s+', ' ', s or '').strip(); return s if len(s) <= n else s[:n - 1].rstrip() + '…'
ART = D['artifacts']
STU = D['studio']
IMG = {  # studio id -> thumbnail asset
 'studio:antelum-isometric-codex-20261002-153611.png': 'iso-codex', 'studio:antelum-isometric-blueprint-codex-20261002-155227.png': 'iso-blueprint',
 'studio:antelum-paper-craft-codex-20261002-155201.png': 'paper-craft', 'studio:antelum-isometric-flux-2026-10-02.webp': 'iso-flux',
 'studio:antelum-isometric-hf-flux-20261002-153355.webp': 'iso-hf', 'studio:antelum-intro-v5-hyperframes-20261002-192251.mp4': 'intro-v5-poster'}
for i in range(1, 7): IMG[f'studio:carousel-votre-site-0{i}-skill-' + ('20261002-160618' if i < 3 else '20261002-160619') + '.png'] = f'carousel-0{i}'
def sthumb(s, cls=''):
    n = IMG.get(s['id'])
    return thumb(n, s['title'], cls + (' tall' if 'carousel' in (n or '') else '')) if n else ''
def sid(s): return s['id'].replace(':', '%3A')

def mini_ticket_rows(ts, cols=('key', 'task', 'status')): return ''.join(trow(t, cols) for t in ts)

# ------------------------------------------------------------------ HOME
def home():
    td = D['today']; st = D['stats']
    cont = td['continue'][0]
    picks = td['pick'][:3]
    mail = [m for m in D['mail']['messages'] if m.get('rank')][:3]
    rts = D['routines']['routines'][:4]
    newest = sorted(ART, key=lambda a: a.get('created') or '', reverse=True)
    n = len(ART)
    dots = ''
    for i, a in enumerate(newest):
        ang = -math.pi / 2 + 2 * math.pi * i / n
        x, y = 200 + 170 * math.cos(ang), 200 + 170 * math.sin(ang)
        dots += f'<a class="rdot{" nw" if i < 5 else ""}" href="{F("ringpage")}" aria-label="{esc(a["title"])}"><title>{esc(a["title"])}</title><circle cx="{x:.1f}" cy="{y:.1f}" r="7"/></a>'
    ringsvg = f'<div class="ring"><svg viewBox="0 0 400 400" role="group" aria-label="The ring, {n} pages"><circle cx="200" cy="200" r="170" fill="none" stroke="var(--rule)" stroke-width="1.5"/>{dots}</svg><div class="ringc"><b class="num">{n}</b><span>pages on the ring</span></div></div>'
    left = card(None, f'''<p class="meta">Friday 2 October</p><h1 style="margin:4px 0 8px">Finish what is in progress</h1><p>{esc(td["headline"])}</p>
<div style="margin:14px 0 4px"><a class="key" href="{F("ticket")}">{esc(cont["key"])}</a><p style="font-weight:500;margin:2px 0 12px">{esc(cont["summary"])}</p>{btn("Open " + cont["key"], "ticket", icon="arrow-right")}</div>''', cls='lead')
    left += card('Pick next', ''.join(f'<div class="rw r3" style="grid-template-columns:76px minmax(0,1fr)">{tlink(p["key"])}<span class="tt">{esc(short(p["summary"], 80))}</span></div>' for p in picks), sa(f'See all {len(by("Ready"))} ready', 'tickets', '/tickets?status=ready'), 'circle-check')
    left += card('Mail that needs you', ''.join(f'<div class="rw r2"><span class="tt"><b>{esc(m["subject"][:60])}</b><br><span class="meta">{esc(m["why"])}</span></span><span class="b">rank {m["rank"]}</span></div>' for m in mail), sa(f'See all {D["mail"]["total"]}', 'mail', '/mail'), 'mail', sub=f'synced {D["mail"]["ageMinutes"]//60} h ago')
    left += card('Routines', ''.join(f'<div class="rw r2"><span class="tt">{esc(r["n"])}<br><span class="meta">{esc(r["d"].replace("mon,tue,wed,thu,fri","weekdays"))}</span></span><span class="meta num">{esc(r["t"])}</span></div>' for r in rts), sa(f'See all {len(D["crons"])}', 'routines', '/routines'), 'clock')
    studio3 = ''.join(f'<a href="{F("studioitem")}" title="/studio/{esc(sid(s))}">{sthumb(s)}</a>' for s in [x for x in STU if x['kind'] == 'image'][:3])
    mid = card(None, ringsvg + f'<div class="cf" style="text-align:center">{sa(f"See all {n} on the ring", "ring", "/ring")}</div>')
    mid += card('Newest on the ring', ''.join(f'<div class="rw r2"><a class="tt lnk" href="{F("ringpage")}">{esc(a["title"])}</a><span class="b">{esc(a.get("kind") or "page")}</span></div>' for a in newest[:5]), sa('Open the ring', 'ring', '/ring'), 'circle-dot')
    mid += card('Latest from Studio', f'<div class="g3" style="gap:10px">{studio3}</div>', sa(f'See all {len(STU)}', 'studio', '/studio'), 'image')
    stats = f'<div class="stats"><div><b class="num">{st["inProgress"]}</b><span>in progress</span></div><div><b class="num">{st["review"]}</b><span>in review</span></div><div><b class="num">{st["done"]}</b><span>done</span></div><div><b class="num">{st["late"]}</b><span>late</span></div><div><b class="num">{st["commits7"]}</b><span>commits, 7 days</span></div></div>'
    right = card('Sprint 2026-10', stats + bar(st['done'], D['tracker']['counts']['total']) + f'<p class="meta">{st["done"]} of {D["tracker"]["counts"]["total"]} tickets done</p>', sa('See progress', 'progress', '/progress'), 'trending-up')
    needs = [T['U-0020']] + by('Review')[:4]
    right += card('Needs your decision', mini_ticket_rows(needs, ('key', 'task')) , sa(f'See all {len(by("Review"))+1}', 'tickets', '/tickets?needs=owner'), 'triangle-alert')
    ev = D['calendar']['events'][:3]
    right += card('Next events', ''.join(f'<div class="rw r2"><span class="tt">{esc(e["title"])}</span><span class="meta num">{esc(e["start"])}</span></div>' for e in ev), sa('See the calendar', 'calendar', '/calendar'), 'calendar')
    right += card('Agents', f'<p><b class="num">1</b> active (Y5AM), <b class="num">{len(D["agents"])}</b> specialists idle. In progress: ai-engineer on Y-0023, web-engineer on U-0017.</p>', sa('See all agents', 'agents', '/agents'), 'bot')
    apps = ['Tracker', 'Studio', 'Editor', 'Second Brain', 'Docs', 'Library']
    right += card('Open', '<div class="chips">' + ''.join(f'<a class="chip" href="{F("apps")}">{a}</a>' for a in apps) + '</div>', sa('All apps', 'apps', '/apps'), 'globe')
    body = f'<div class="gm" style="grid-template-columns:minmax(0,300px) minmax(0,1fr) minmax(0,320px)"><div class="col">{left}</div><div class="col">{mid}</div><div class="col">{right}</div></div>'
    body = body.replace('<div class="gm"', '<div class="gm home3"', 1)
    return 'Home', f'<style>@media (max-width:1100px){{.home3{{grid-template-columns:1fr!important}}}}</style>' + body + across([('Search everything', 'search', '/search'), ('Settings', 'settings', '/settings')]), ()

# ------------------------------------------------------------------ TICKETS
def tickets():
    cols = ['Backlog', 'Ready', 'In Progress', 'Review', 'Done']
    kan = ''
    for c in cols:
        ts = by(c); show = ts[:3]
        kan += f'<div class="kc"><h3>{c}<span class="num">{len(ts)}</span></h3>' + ''.join(f'<a class="kt" href="{F("ticket")}"><span class="key">{esc(t["id"])}</span><span class="tt">{esc(t["task"])}</span><span class="meta">{esc(t["assignee"])} · due {esc(t["due"] or "none")}</span></a>' for t in show) + (f'<span class="meta" style="padding:2px 4px">+{len(ts)-3} more</span>' if len(ts) > 3 else '') + '</div>'
    chips = ''.join(f'<span class="chip{" on" if s == "All" else ""}">{s}<small>{len(TASKS) if s == "All" else len(by(s))}</small></span>' for s in ['All', 'Backlog', 'Ready', 'In Progress', 'Review', 'Done'])
    tools = f'<div class="tools"><div class="field">{ic("search")}Filter tickets</div>{chips}</div>'
    lst = ''.join(trow(t, ('key', 'task', 'epic', 'status', 'due')) for t in sorted(by('In Progress') + by('Spec') + by('Review'), key=lambda t: t['due'] or '')[:10])
    body = head([('Home', 'home'), ('Tickets', None)], 'Tickets', f'{len(TASKS)} tickets in sprint 2026-10 and the backlog. The one place that lists them all.', '/tickets?view=board&sprint=2026-10',
                btn('New ticket', icon='plus', href='#') + btn('Board', kind='ghost') + btn('List', kind='ghost'))
    body += tools + f'<h2 class="vh">Board</h2><div class="kan">{kan}</div>' + card('List view', lst, f'<span class="meta">Showing 10 of {len(TASKS)}. Same data, sorted by due date. Switch with the Board and List buttons.</span>', 'list', cls='') .replace('class="card ', 'class="card " style="margin-top:20px" data-view="list" ', 1)
    body += across([('One ticket', 'ticket', '/tickets/N-0007'), ('Epics', 'epics', '/epics'), ('Projects', 'projects', '/projects'), ('Progress', 'progress', '/progress')])
    return 'Tickets', body, ('plus', 'list')

def ticket():
    t = T['N-0007']
    sp = t['spec']; ac = t['acceptance']
    acs = ''.join(f'<div class="ac">{ic("circle-check")}<div>{esc(a["text"])}<em>{esc(short(a["evidence"], 150))}</em></div></div>' for a in ac[:4])
    notes = sorted(t['notes'], key=lambda n: n['at'], reverse=True)[:3]
    hist = '<ul class="hist">' + ''.join(f'<li><i></i><div><span class="meta">{esc(n["by"])} · {esc(n["at"][:10])}</span><p>{esc(short(n["text"], 230))}</p></div></li>' for n in notes) + '</ul>'
    main = card('Problem', f'<p>{esc(sp["problem"])}</p>') + card('Solution', f'<p>{esc(sp["solution"])}</p><p class="meta" style="margin-top:8px">MVP: {esc(short(sp["mvp"], 200))}</p>')
    main += card(f'Acceptance criteria', acs, f'<span class="meta">Showing 4 of {len(ac)}. Tab: Acceptance.</span>' if len(ac) > 4 else '', 'circle-check', sub=f'{sum(1 for a in ac if a["result"]=="pass")} of {len(ac)} pass')
    main += card('History', hist, sa(f'See all {len(t["notes"])} notes', 'ticket', '/tickets/N-0007?tab=history'), 'history')
    kv = f'<dl class="kv"><dt>Status</dt><dd>{status_b(t["status"])}</dd><dt>Assignee</dt><dd>{esc(t["assignee"])}</dd><dt>Priority</dt><dd>{esc(t["priority"])}</dd><dt>Due</dt><dd>{esc(t["due"])}</dd><dt>Epic</dt><dd><a class="lnk" href="{F("epic")}">{esc(t["epic"])}</a></dd><dt>Project</dt><dd><a class="lnk" href="{F("project")}">{esc(t["project"])}</a></dd><dt>Sprint</dt><dd>{esc(t["sprint"])}</dd></dl>'
    side = card('Details', kv, icon='info')
    side += openin([('Video v5, antelum-intro', 'videoversion', '/videos/antelum-intro/v5', 'clapperboard'), ('Studio item, v5 render', 'studioitem', '/studio/studio%3Aantelum-intro-v5-hyperframes-…', 'image'),
                    ('Render page on the ring', 'ringpage', '/ring/antelum-intro-v5-render', 'circle-dot'), ('Composition doc', 'doc', '/docs/content/antelum-intro/v5/index.html', 'file-text'), ('Assignee agent', 'agent', '/agents/content-producer', 'bot')])
    side += card('Owner gate', '<p class="meta" style="margin-bottom:10px">Moving to Done is the owner\'s decision, after the review.</p>' + btn('Move to Done', icon='check'), icon='lock')
    body = head([('Home', 'home'), ('Tickets', 'tickets'), ('N-0007', None)], t['task'], f'N-0007 · {esc(t["epic"])} · {esc(t["assignee"])} · due {esc(t["due"])}', '/tickets/N-0007?tab=spec', btn('Comment', kind='ghost', icon='message-square') + btn('Open design page', 'ringpage', icon='external-link'))
    body += '<nav class="tabs" aria-label="Ticket sections"><a href="#" aria-current="page">Spec</a><a href="#">Acceptance</a><a href="#">History</a><a href="#">Commits</a></nav>'
    body += f'<div class="gm"><div class="col">{main}</div><div class="col">{side}</div></div>'
    body += across([('Epic: Video production', 'epic', '/epics/video-production'), ('Project: Antelum content', 'project', '/projects/antelum-content'), ('All tickets', 'tickets', '/tickets')])
    return 'Ticket N-0007', body, ('message-square', 'check', 'external-link', 'history', 'info', 'lock', 'circle-check')

# ------------------------------------------------------------------ EPICS / PROJECTS
def epics():
    be = D['sprintStats']['byEpic']
    rows = ''.join(f'<a class="rw r3" href="{F("epic")}" style="grid-template-columns:minmax(0,1fr) 180px 120px"><span class="tt"><b>{esc(e)}</b></span><span>{bar(v["done"], v["done"]+v["open"])}</span><span class="meta num">{v["done"]} done · {v["open"]} open</span></a>' for e, v in sorted(be.items(), key=lambda x: -(x[1]['open'] + x[1]['done'])))
    body = head([('Home', 'home'), ('Epics', None)], 'Epics', f'{len(be)} epics. An epic groups tickets that serve one outcome.', '/epics') + card(None, rows)
    body += across([('One epic', 'epic', '/epics/console-ux-upgrade'), ('Tickets', 'tickets', '/tickets'), ('Projects', 'projects', '/projects')])
    return 'Epics', body, ()

def epic():
    ts = [t for t in TASKS if t['epic'] == 'Console UX upgrade']
    v = D['sprintStats']['byEpic']['Console UX upgrade']
    groups = ''
    for s in ['In Progress', 'Spec', 'Review', 'Ready', 'Backlog', 'Done']:
        g = [t for t in ts if t['status'] == s]
        if g: groups += card(f'{s}', mini_ticket_rows(g[:5], ('key', 'task', 'who', 'due')), (sa(f'See all {len(g)}', 'tickets', '/tickets?epic=console-ux-upgrade&status=' + s.lower().replace(' ', '-')) if len(g) > 5 else ''), sub=str(len(g)))
    who = {}
    for t in ts: who[t['assignee']] = who.get(t['assignee'], 0) + 1
    side = card('Progress', f'<div class="stats"><div><b class="num">{v["done"]}</b><span>done</span></div><div><b class="num">{v["open"]}</b><span>open</span></div></div>' + bar(v['done'], v['done'] + v['open']), icon='trending-up')
    side += card('Who holds what', ''.join(f'<div class="rw r2"><a class="lnk" href="{F("agent")}">{esc(a)}</a><span class="meta num">{n}</span></div>' for a, n in sorted(who.items(), key=lambda x: -x[1])), icon='users')
    side += openin([('Project: Y5AM OS', 'project', '/projects/y5am-os', 'folder'), ('Board redesign page', 'ringpage', '/ring/antelum-board-redesign-options', 'circle-dot'), ('All tickets of this epic', 'tickets', '/tickets?epic=console-ux-upgrade', 'kanban')])
    body = head([('Home', 'home'), ('Epics', 'epics'), ('Console UX upgrade', None)], 'Console UX upgrade', f'{len(ts)} tickets. Project: Y5AM OS.', '/epics/console-ux-upgrade', btn('Open in Tickets', 'tickets', 'ghost', 'kanban'))
    body += f'<div class="gm"><div class="col">{groups}</div><div class="col">{side}</div></div>' + across([('Ticket U-0020', 'ticket', '/tickets/U-0020'), ('Project', 'project', '/projects/y5am-os'), ('Progress', 'progress', '/progress')])
    return 'Epic: Console UX upgrade', body, ('kanban',)

def projects():
    ps = {}
    for t in TASKS: ps.setdefault(t['project'], []).append(t)
    rows = ''.join(f'<a class="rw r3" href="{F("project")}" style="grid-template-columns:minmax(0,1fr) 180px 150px"><span class="tt"><b>{esc(p)}</b></span><span>{bar(sum(1 for t in ts if t["status"]=="Done"), len(ts))}</span><span class="meta num">{len(ts)} tickets · {len(set(t["epic"] for t in ts))} epics</span></a>' for p, ts in sorted(ps.items(), key=lambda x: -len(x[1])))
    body = head([('Home', 'home'), ('Projects', None)], 'Projects', 'Tracker projects. A project is a filter over tickets, not a video project.', '/projects') + card(None, rows)
    body += across([('One project', 'project', '/projects/y5am-os'), ('Epics', 'epics', '/epics'), ('Videos (editor projects)', 'videos', '/videos')])
    return 'Projects', body, ()

def project():
    ts = [t for t in TASKS if t['project'] == 'Y5AM OS']
    eps = {}
    for t in ts: eps.setdefault(t['epic'], []).append(t)
    rows = ''.join(f'<a class="rw r3" href="{F("epic")}" style="grid-template-columns:minmax(0,1fr) 150px 110px"><span class="tt"><b>{esc(e)}</b></span><span>{bar(sum(1 for t in g if t["status"]=="Done"), len(g))}</span><span class="meta num">{len(g)} tickets</span></a>' for e, g in sorted(eps.items(), key=lambda x: -len(x[1])))
    live = [t for t in ts if t['status'] in ('In Progress', 'Spec', 'Review')]
    body = head([('Home', 'home'), ('Projects', 'projects'), ('Y5AM OS', None)], 'Y5AM OS', f'{len(ts)} tickets across {len(eps)} epics.', '/projects/y5am-os', btn('Open in Tickets', 'tickets', 'ghost', 'kanban'))
    body += f'<div class="gm"><div class="col">{card("Needs attention", mini_ticket_rows(live[:6], ("key","task","status")), sa(f"See all {len(live)}", "tickets", "/tickets?project=y5am-os&status=active"), "triangle-alert")}</div><div class="col">{card("Epics", rows, sa("See all epics", "epics", "/epics"), "layers")}</div></div>'
    body += across([('Ticket', 'ticket', '/tickets/U-0020'), ('Epic', 'epic', '/epics/console-ux-upgrade'), ('Progress', 'progress', '/progress')])
    return 'Project: Y5AM OS', body, ('kanban',)

def progress():
    st = D['stats']; c = D['tracker']['counts']; be = D['sprintStats']['byEpic']
    stats = f'<div class="stats"><div><b class="num">{c["total"]}</b><span>tickets</span></div><div><b class="num">{st["done"]}</b><span>done</span></div><div><b class="num">{st["inProgress"]}</b><span>in progress</span></div><div><b class="num">{st["review"]}</b><span>in review</span></div><div><b class="num">{st["late"]}</b><span>late</span></div><div><b class="num">{st["commits7"]}</b><span>commits, 7 days</span></div></div>'
    rows = ''.join(f'<div class="rw r3" style="grid-template-columns:minmax(0,1fr) 180px 100px"><a class="lnk" href="{F("epic")}">{esc(e)}</a><span>{bar(v["done"], v["done"]+v["open"])}</span><span class="meta num">{v["done"]} / {v["done"]+v["open"]}</span></div>' for e, v in sorted(be.items(), key=lambda x: -(x[1]['done'] + x[1]['open'])))
    body = head([('Home', 'home'), ('Progress', None)], 'Progress', 'Sprint 2026-10, monthly, 1 to 31 October. 52% complete.', '/progress?sprint=2026-10')
    body += card('Sprint', stats + bar(st['done'], c['total']), icon='trending-up') + '<div style="height:20px"></div>'
    body += f'<div class="g2">{card("By epic", rows, sa("See all epics", "epics", "/epics"), "layers")}{card("Over time", f"<div class=empty><b>History starts today.</b>The tracker has stored {D["dailyN"]} daily snapshot so far. A burn-down draws itself after the second snapshot; commits per day need the commits feed.</div>", icon="chart-column")}</div>'
    body += across([('Tickets', 'tickets', '/tickets'), ('Epics', 'epics', '/epics'), ('Calendar', 'calendar', '/calendar')])
    return 'Progress', body, ('chart-column',)

# ------------------------------------------------------------------ ROUTINES / CALENDAR / MAIL
DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
def routines():
    rs = D['routines']['routines']
    def on(r, d): return d in r['d'] or (r['d'] == 'mon,tue,wed,thu,fri' and d in 'mon,tue,wed,thu,fri')
    wk = ''
    for i, d in enumerate(DAYS):
        evs = ''.join(f'<a class="ev" href="{F("routine")}"><b class="num">{esc(r["t"])}</b>{esc(r["n"])}</a>' for r in rs if d in r['d'].split(','))
        wk += f'<div class="wd{" today" if d == "fri" else ""}"><h3>{d.title()}<span>{"today" if d == "fri" else ""}</span></h3>{evs or "<span class=meta>None</span>"}</div>'
    monthly = [r for r in rs if r['d'].startswith('dom')]
    lst = ''.join(f'<a class="rw r3" href="{F("routine")}" style="grid-template-columns:minmax(0,1fr) 160px 110px"><span class="tt"><b>{esc(c["name"])}</b><br><span class="meta">{esc(c["description"])}</span></span><span class="meta num">{esc(c["schedule"]["expr"])}</span><span class="b">{"on" if c["enabled"] else "off"}</span></a>' for c in D['crons'])
    body = head([('Home', 'home'), ('Routines', None)], 'Routines', f'{len(D["crons"])} scheduled routines. The week at a glance, then the list.', '/routines?day=fri', btn('Open Friday look', 'routine', icon='arrow-right'))
    body += card('This week', f'<div class="week">{wk}</div><p class="meta" style="margin-top:10px">Monthly: ' + ', '.join(f'{esc(r["n"])} on day {esc(r["d"].split(":")[1])} at {esc(r["t"])}' for r in monthly) + '</p>', icon='calendar') + '<div style="height:20px"></div>'
    body += card('All routines', lst, f'<span class="meta">Run history is not recorded yet; it arrives with the routine.fired event (Y-0022).</span>', 'clock')
    body += across([('Calendar', 'calendar', '/calendar'), ('Playbooks', 'playbooks', '/playbooks'), ('Settings', 'settings', '/settings')])
    return 'Routines', body, ('calendar', 'clock')

def routine():
    c = [x for x in D['crons'] if x['id'] == 'y5am-friday-look'][0]
    kv = f'<dl class="kv"><dt>Schedule</dt><dd>Fridays at 16:05 ({esc(c["schedule"]["expr"])})</dd><dt>Does</dt><dd>{esc(c["description"])}</dd><dt>Session</dt><dd>{esc(c["sessionTarget"])}</dd><dt>Enabled</dt><dd>{"yes" if c["enabled"] else "no"}</dd></dl>'
    body = head([('Home', 'home'), ('Routines', 'routines'), ('Friday look', None)], 'Friday look', esc(c['description']), '/routines/y5am-friday-look', btn('Run now', icon='play', kind='ghost') + btn('Pause', kind='ghost'))
    body += f'<div class="gm"><div class="col">{card("Runs", "<div class=empty><b>No runs recorded yet.</b>Each run will list here, with the ring page it produced, once the console records routine.fired events.</div>", icon="history")}{card("Schedule", kv, icon="clock")}</div><div class="col">{openin([("All routines", "routines", "/routines", "clock"), ("Calendar, Friday 16:05", "calendar", "/calendar?week=2026-W40", "calendar"), ("Way of working", "playbooks", "/playbooks", "workflow")])}</div></div>'
    body += across([('Routines', 'routines', '/routines'), ('Late tickets', 'tickets', '/tickets?status=late')])
    return 'Routine: Friday look', body, ('play', 'history', 'clock', 'calendar')

def calendar():
    ev = D['calendar']['events']; fl = D['calendar']['inFlight']
    import datetime
    start = datetime.date(2026, 10, 2); wk = ''
    for i in range(14):
        d = start + datetime.timedelta(days=i)
        es = ''.join(f'<a class="ev" href="{e["link"]}"><b>{esc(e["title"])}</b>all day</a>' for e in ev if e['start'] == d.isoformat())
        dues = ''.join(f'<a class="ev" href="{F("ticket")}"><b>{esc(t["id"])}</b>due</a>' for t in TASKS if t['due'] == d.isoformat() and t['status'] != 'Done')
        wk += f'<div class="wd{" today" if i == 0 else ""}"><h3>{d.strftime("%a %-d" if False else "%a")} {d.day}<span>{d.strftime("%b")}</span></h3>{es}{dues or ""}{"" if es or dues else "<span class=meta>Nothing scheduled</span>"}</div>'
    infl = ''.join(f'<div class="rw r2" style="grid-template-columns:76px minmax(0,1fr)">{tlink(f["key"])}<span class="tt">{esc(short(f["summary"], 80))}</span></div>' for f in fl)
    body = head([('Home', 'home'), ('Calendar', None)], 'Calendar', f'Two weeks from 2 October. {len(ev)} events and tickets due, from {len(D["calendar"]["calendar"]["calendars"])} calendars.', '/calendar?week=2026-W40', btn('This week', kind='ghost') + btn('Two weeks') + btn('Refresh', kind='ghost'))
    body += card('In flight, no date', infl, sa('See all in tickets', 'tickets', '/tickets?status=in-progress'), 'git-branch') + '<div style="height:20px"></div>'
    body += f'<div class="week">{wk}</div>'
    body += across([('Routines', 'routines', '/routines'), ('Tickets', 'tickets', '/tickets'), ('Progress', 'progress', '/progress')])
    return 'Calendar', body, ('git-branch',)

def mail():
    ms = D['mail']['messages']
    rows = ''.join(f'<div class="rw r4" style="grid-template-columns:44px minmax(0,1fr) 90px 150px"><span class="b">{m.get("rank","")}</span><span class="tt"><b>{esc(m["subject"])}</b><br><span class="meta">{esc(m["from"])} · {esc(m.get("why") or m["snippet"][:90])}</span></span><span class="b{" now" if m["unread"] else ""}">{"unread" if m["unread"] else "read"}</span><a class="sa" href="{esc(m["link"])}">Open in Gmail{ic("external-link")}</a></div>' for m in ms)
    body = head([('Home', 'home'), ('Mail', None)], 'Mail', f'{D["mail"]["total"]} messages, {D["mail"]["unread"]} unread, ranked by what needs you first.', '/mail', btn('Sync now', icon='clock', kind='ghost'))
    body += f'<div class="note" style="margin-bottom:16px">{ic("triangle-alert")}<span>Last sync {D["mail"]["ageMinutes"]//60} hours ago. Mail sync runs hourly on weekdays, 08:00 to 19:00; it is Friday evening, so the next run is Monday 08:00.</span></div>'
    body += card('Inbox', rows, f'<span class="meta">Rank and reason come from the triage routine. Opening a message goes to Gmail; nothing is stored here.</span>', 'mail')
    body += across([('Routines: Mail sync', 'routine', '/routines/y5am-mail-sync'), ('Home', 'home', '/')])
    return 'Mail', body, ('external-link', 'clock')

# ------------------------------------------------------------------ STUDIO / VIDEOS
def studio():
    chips = ''.join(f'<span class="chip{" on" if a else ""}">{n}<small>{c}</small></span>' for n, c, a in [('All', len(STU), 1), ('Images', 11, 0), ('Videos', 1, 0), ('Audio', 0, 0), ('Starred', 0, 0)])
    tiles = ''.join(f'<a class="tile" href="{F("studioitem")}" title="/studio/{esc(sid(s))}">{sthumb(s)}<h3>{esc(short(s["title"], 56))}</h3><span class="meta">{esc(s["provider"])} · {esc(s["created"][:10])}</span></a>' for s in STU)
    body = head([('Home', 'home'), ('Studio', None)], 'Studio', f'{len(STU)} generations by your agents, and 54 library assets in the media index. The one place for every image, video and audio.', '/studio?kind=image', btn('Create', 'studiocreate', icon='plus'))
    body += f'<div class="tools"><div class="field">{ic("search")}Search by title or prompt</div>{chips}</div><h2 class="vh">Items</h2><div class="tiles">{tiles}</div>'
    body += across([('One item', 'studioitem', '/studio/studio%3Aantelum-isometric-codex-…'), ('Create', 'studiocreate', '/studio/create'), ('Videos', 'videos', '/videos'), ('Library', 'library', '/library')])
    return 'Studio', body, ('plus', 'image')

def studioitem():
    s = [x for x in STU if x['id'] == 'studio:antelum-isometric-codex-20261002-153611.png'][0]
    sim = [x for x in STU if x['id'] in ('studio:antelum-isometric-flux-2026-10-02.webp', 'studio:antelum-isometric-hf-flux-20261002-153355.webp')]
    kv = f'<dl class="kv"><dt>Provider</dt><dd>{esc(s["provider"])}</dd><dt>Model</dt><dd>{esc(s["model"])}</dd><dt>Style</dt><dd>{esc(s["tags"][0])}</dd><dt>Created</dt><dd>{esc(s["created"][:16].replace("T"," "))}</dd><dt>Licence</dt><dd>{esc(s["licence"])}</dd><dt>Used in</dt><dd>Nothing yet</dd></dl>'
    main = card(None, sthumb(s)) + card('Prompt', f'<p>{esc(s["prompt"])}</p>', icon='message-square')
    main += card('Same prompt, other models', f'<div class="g2" style="gap:12px">' + ''.join(f'<a href="{F("studioitem")}">{sthumb(x)}<p class="meta" style="margin-top:6px">{esc(x["model"])}</p></a>' for x in sim) + '</div>', sa('See all in Studio', 'studio', '/studio?q=small+data+platform'), 'images')
    side = card('Make something from it', f'<div class="col" style="gap:10px">{btn("Make a video from this image", "studiocreate", icon="clapperboard")}{btn("Add to a video project", "videoproject", "ghost", "plus")}{btn("Star", kind="ghost", icon="star")}{btn("Copy prompt", kind="ghost", icon="copy")}</div>', icon='sparkles')
    side += card('Details', kv, icon='info')
    side += openin([('Asked for by D-0001', 'ticket', '/tickets/D-0001', 'kanban'), ('Video projects', 'videos', '/videos', 'clapperboard'), ('Library: Antelum isometric style', 'library', '/library?q=isometric', 'blocks')])
    body = head([('Home', 'home'), ('Studio', 'studio'), ('Image', None)], short(s['title'], 100), f'{esc(s["provider"])} · {esc(s["created"][:10])}', '/studio/studio%3Aantelum-isometric-codex-20261002-153611.png', btn('Download', kind='ghost', icon='download'))
    body += f'<div class="gm"><div class="col">{main}</div><div class="col">{side}</div></div>' + across([('Studio', 'studio', '/studio'), ('Create with this style', 'studiocreate', '/studio/create?ref=…'), ('Video project', 'videoproject', '/videos/antelum-intro')])
    return 'Studio item', body, ('clapperboard', 'plus', 'star', 'copy', 'sparkles', 'info', 'download', 'kanban', 'images', 'message-square')

def studiocreate():
    sty = ''.join(f'<option>{esc(s["name"])}</option>' for s in D['styles'])
    mods = [m for m in D['models'] if m['type'] == 'image'][:4] + [m for m in D['models'] if m['type'] == 'video'][:3]
    form = f'''<div class="col" style="gap:14px"><label class="fl">Subject<textarea class="in" placeholder="For example: a small data platform, three server blocks feeding one dashboard slab"></textarea></label>
<div class="g3"><label class="fl">Style<select class="in">{sty}</select></label><label class="fl">Format<select class="in"><option>16:9</option><option>9:16</option><option>1:1</option></select></label><label class="fl">Provider<select class="in"><option>ChatGPT plan (Codex), GPT Image</option><option>Free open-source (Hugging Face)</option></select></label></div>
<label class="fl">Reference image (optional)<span class="field" style="max-width:none">{ic("image")}Pick from Studio, or leave empty</span></label>
<p class="meta">You confirm the provider and the cost before anything runs. ChatGPT plan: one Codex call per image, about 173k input tokens, one at a time.</p>
<div class="acts">{btn("Generate", icon="sparkles")}{btn("Ask Claude", kind="ghost", icon="message-square")}</div></div>'''
    ml = ''.join(f'<div class="rw r3" style="grid-template-columns:minmax(0,1fr) 90px 110px"><span class="tt"><b>{esc(m["name"])}</b></span><span class="meta">{esc(m["type"])}</span><span class="meta">{esc(m["provider"])}</span></div>' for m in mods)
    body = head([('Home', 'home'), ('Studio', 'studio'), ('Create', None)], 'Create', 'Write a subject, pick a style and a format, and choose who draws it.', '/studio/create?provider=codex', btn('Back to Studio', 'studio', 'ghost', 'image'))
    body += f'<div class="gm"><div class="col">{card(None, form)}</div><div class="col">{card("Styles", f"<p>{len(D[chr(115)+chr(116)+chr(121)+chr(108)+chr(101)+chr(115)])} house styles. Antelum horizon is the default.</p>", icon="palette")}{card("Models", ml, f"<span class=meta>{len(D[chr(109)+chr(111)+chr(100)+chr(101)+chr(108)+chr(115)])} models, images and video.</span>", "cpu")}{card("Inbox", "<div class=empty><b>Empty.</b>Save images from the ChatGPT app into generations/inbox and they import here.</div>", icon="download")}</div></div>'
    body += across([('Studio', 'studio', '/studio'), ('Library: styles', 'library', '/library'), ('Videos', 'videos', '/videos')])
    return 'Studio: create', body, ('image', 'sparkles', 'message-square', 'palette', 'cpu', 'download')

def videos():
    ps = D['editor']
    tiles = ''.join(f'<a class="tile" href="{F("videoproject")}" title="/videos/{esc(p["id"])}">{thumb("intro-v5-poster", p["title"]) if p["id"]=="antelum-intro" else "<div class=th style=display:grid;place-items:center>" + ic("clapperboard") + "</div>"}<h3>{esc(p["title"])}</h3><span class="meta">{esc(p["kicker"])} · {p["clips"]} clips · {p["seconds"]} s</span></a>' for p in ps)
    body = head([('Home', 'home'), ('Videos', None)], 'Videos', f'{len(ps)} video projects from the editor. Each opens its versions.', '/videos', btn('New video project', icon='plus', kind='ghost'))
    body += f'<h2 class="vh">Items</h2><div class="tiles">{tiles}</div>' + across([('One project', 'videoproject', '/videos/antelum-intro'), ('Studio', 'studio', '/studio'), ('Ticket N-0007', 'ticket', '/tickets/N-0007')])
    return 'Videos', body, ('clapperboard', 'plus')

VERS = [('v5', 'Ad cut, 40.5 s, English. Music "Inspired", 120 BPM, every cut on a downbeat. Also a 15 s cut.', True),
        ('v4', 'One-minute brand film, 66.5 s, 11 shots. Music "Cobalt", -14.0 LUFS.', False),
        ('v3', 'English, 30 s, mesh gradients, kinetic type.', False),
        ('v2', '30 s, 8 shots, hook on frame 1, own logo glow at the end.', False),
        ('v1', 'French, 30 s, 6 shots, Line Art style. Owner note: the end glow is misplaced.', False)]
def videoproject():
    rows = ''.join(f'<a class="rw r3" href="{F("videoversion")}" style="grid-template-columns:60px minmax(0,1fr) 90px"><b>{v}</b><span class="tt">{esc(d)}</span>{"<span class=\"b now\">latest</span>" if cur else ""}</a>' for v, d, cur in VERS)
    body = head([('Home', 'home'), ('Videos', 'videos'), ('Antelum intro', None)], 'Antelum intro', '5 versions. Latest: v5, 40 s.', '/videos/antelum-intro', btn('Open v5', 'videoversion', icon='play'))
    body += f'<div class="gm"><div class="col">{card("Versions", rows, icon="layers")}</div><div class="col">{card(None, thumb("intro-v5-poster", "Poster of v5"))}{openin([("Ticket N-0007", "ticket", "/tickets/N-0007", "kanban"), ("Studio: v5 render", "studioitem", "/studio/studio%3Aantelum-intro-v5-…", "image"), ("Ring: v5 render page", "ringpage", "/ring/antelum-intro-v5-render", "circle-dot")])}</div></div>'
    body += across([('Videos', 'videos', '/videos'), ('Studio', 'studio', '/studio')])
    return 'Video project', body, ('play', 'layers', 'kanban', 'image')

def videoversion():
    side = card('Review', '<div class="empty"><b>No comments on v5 yet.</b>Pin a note at any second of the video. The content producer reads them and cuts the next version.</div>' + '<div style="height:10px"></div>' + btn('Add comment', icon='message-square') + ' ' + btn('Approve v5', kind='ghost', icon='check'), icon='message-square')
    kv = '<dl class="kv"><dt>Length</dt><dd>40.5 s, 1920 × 1080</dd><dt>Music</dt><dd>"Inspired", Kevin MacLeod, CC BY 4.0, 120 BPM</dd><dt>Loudness</dt><dd>-14.0 LUFS, -1.3 dBTP</dd><dt>Rendered</dt><dd>2 Oct 2026, 19:22</dd><dt>Other cut</dt><dd>15 s version</dd></dl>'
    side += card('Details', kv, icon='info')
    side += openin([('Studio: this render', 'studioitem', '/studio/studio%3Aantelum-intro-v5-hyperframes-…', 'image'), ('Render page on the ring', 'ringpage', '/ring/antelum-intro-v5-render', 'circle-dot'), ('Ticket N-0007', 'ticket', '/tickets/N-0007', 'kanban'), ('Composition source', 'doc', '/docs/content/antelum-intro/v5/index.html', 'file-text')])
    main = f'<div class="player"><img src="assets/img/intro-v5-poster.jpg" alt="Poster frame of Antelum intro v5"><div class="pl"><span>{ic("play")}</span></div></div><div class="ctrl"><span class="num">0:00</span><div class="tl"><i></i></div><span class="num">0:40</span><span class="b">Compare with v4</span></div>'
    main += card('Versions', ''.join(f'<a class="rw r2" href="{F("videoversion")}" style="grid-template-columns:50px minmax(0,1fr)"><b>{v}</b><span class="tt meta">{esc(d)}</span></a>' for v, d, _ in VERS[:3]), sa('See all 5 versions', 'videoproject', '/videos/antelum-intro'), 'layers')
    body = head([('Home', 'home'), ('Videos', 'videos'), ('Antelum intro', 'videoproject'), ('v5', None)], 'Antelum intro, v5', 'The ad cut. Review it here, pin comments, approve.', '/videos/antelum-intro/v5?t=0', btn('Make v6', icon='plus', kind='ghost'))
    body += f'<div class="gm"><div class="col">{main}</div><div class="col">{side}</div></div>' + across([('All versions', 'videoproject', '/videos/antelum-intro'), ('Videos', 'videos', '/videos')])
    return 'Video version v5', body, ('play', 'plus', 'message-square', 'check', 'info', 'image', 'file-text', 'kanban', 'layers')

# ------------------------------------------------------------------ LIBRARY / AGENTS / SKILLS
LIBLABEL = {'design': 'Design systems', 'palette': 'Colour palettes', 'animate': 'Animate elements', 'video': 'Video styles', 'cinematic': 'Cinematic components', 'component': 'Components', 'app': 'App components', 'brand': 'Brand assets', 'ailogo': 'AI logos'}
def library():
    cards = ''.join(card(LIBLABEL.get(s['id'], s['id']), ''.join(f'<div class="rw r2"><span class="tt"><b>{esc(i["name"])}</b><br><span class="meta">{esc(short(i["blurb"], 70))}</span></span><span class="meta">{esc(i["meta"])}</span></div>' for i in s['sample'][:3]), f'<span class="meta num">{s["count"]} items</span>', cls='') for s in D['library'] if s['id'] != 'component')
    body = head([('Home', 'home'), ('Library', None)], 'Library', f'{sum(s["count"] for s in D["library"])} items: design systems, palettes, motion, video styles, brand assets and icons. One shelf.', '/library?q=', btn('Icons', kind='ghost', icon='blocks'))
    body += f'<div class="tools"><div class="field">{ic("search")}Search the library</div></div><div class="g3">{cards}</div>'
    body += across([('Studio', 'studio', '/studio'), ('Videos', 'videos', '/videos'), ('Docs', 'docs', '/docs')])
    return 'Library', body, ('blocks',)

def agents():
    cards = ''
    busy = {'ai-engineer': 'Y-0023', 'web-engineer': 'U-0017', 'brand-designer': 'U-0020'}
    lead = f'<a class="tile" href="{F("agent")}">{pixel("y5am", 56)}<h3>Y5AM</h3><span class="meta">The session you talk to</span><span class="b now">Active, session started</span></a>'
    for a in D['agents']:
        w = busy.get(a['id'])
        cards += f'<a class="tile" href="{F("agent")}" title="/agents/{a["id"]}">{pixel(a["id"], 56)}<h3>{esc(a["name"])}</h3><span class="meta">{esc(a["role"])}</span><span class="b{" now" if w else ""}">{("On " + w) if w else "Idle"}</span><span class="meta">{esc(a["access"])} · {len(D["agentSkills"].get(a["id"], []))} skills</span></a>'
    body = head([('Home', 'home'), ('Agents', None)], 'Agents', f'The lead and {len(D["agents"])} specialists. Who is working on what, and what each is for.', '/agents', btn('Skills map', 'skills', 'ghost', 'sparkles'))
    body += f'<h2 class="vh">Agents</h2><div class="tiles">{lead}{cards}</div>' + across([('One agent', 'agent', '/agents/brand-designer'), ('Skills', 'skills', '/skills'), ('Playbooks', 'playbooks', '/playbooks'), ('Tickets by assignee', 'tickets', '/tickets?assignee=brand-designer')])
    return 'Agents', body, ('sparkles',)

def agent():
    a = [x for x in D['agents'] if x['id'] == 'brand-designer'][0]
    sk = D['agentSkills']['brand-designer']
    mine = [t for t in TASKS if t['assignee'] == 'brand-designer']
    chips = '<div class="chips">' + ''.join(f'<a class="chip" href="{F("skill")}">{esc(s)}</a>' for s in sk) + '</div>'
    main = card('Role', f'<p>{esc(a["description"])}</p><p class="meta" style="margin-top:8px">Hand-off: {esc(a["handoff"])}</p>', icon='info')
    main += card('Skills', chips, sa(f'See all {len(sk)}', 'skills', '/skills?agent=brand-designer'), 'sparkles')
    main += card('Tickets assigned', mini_ticket_rows(mine[:5], ('key', 'task', 'status')), sa(f'See all {len(mine)}', 'tickets', '/tickets?assignee=brand-designer'), 'kanban')
    side = card(None, f'<div style="display:flex;gap:14px;align-items:center">{pixel("brand-designer", 64)}<div><h2 style="margin:0">{esc(a["name"])}</h2><span class="b">{esc(a["access"])}</span></div></div>')
    side += card('Now', f'<p>Working on <a class="key" href="{F("ticket")}">U-0020</a>, every OS screen designed.</p>', icon='clock')
    side += openin([('Agent file', 'doc', '/docs/claude/agents/brand-designer.md', 'file-text'), ('Playbook: Ship a change', 'playbooks', '/playbooks', 'workflow'), ('All agents', 'agents', '/agents', 'bot')])
    body = head([('Home', 'home'), ('Agents', 'agents'), ('Brand Designer', None)], 'Brand Designer', esc(a['role']), '/agents/brand-designer')
    body += f'<div class="gm"><div class="col">{main}</div><div class="col">{side}</div></div>' + across([('Agents', 'agents', '/agents'), ('Skills', 'skills', '/skills')])
    return 'Agent: Brand Designer', body, ('sparkles', 'kanban', 'info', 'clock', 'file-text', 'workflow', 'bot')

def skills():
    sk = D['skills']; ag = D['agentSkills']
    names = sorted(ag['y5am'])
    used = {}
    for aid, ss in ag.items():
        for s in ss: used.setdefault(s, []).append(aid)
    shown = [n for n in names if sk.get(n, {}).get('desc')][:16]
    rows = ''.join(f'<a class="rw r3" href="{F("skill")}" style="grid-template-columns:200px minmax(0,1fr) 80px"><b>{esc(n)}</b><span class="tt meta">{esc(short(sk[n]["desc"], 110))}</span><span class="meta num">{len(used[n])} agents</span></a>' for n in shown)
    bars = ''.join(f'<div class="rw r3" style="grid-template-columns:150px minmax(0,1fr) 40px"><a class="lnk" href="{F("agent")}">{esc(a["name"])}</a><span>{bar(len(ag.get(a["id"], [])), 71)}</span><span class="meta num">{len(ag.get(a["id"], []))}</span></div>' for a in D['agents'][:9])
    body = head([('Home', 'home'), ('Skills', None)], 'Skills', f'{len(names)} skills the lead loads, and what each specialist adds. Replaces the Skills map tab.', '/skills', btn('Map', kind='ghost', icon='network') + btn('List'))
    body += f'<div class="tools"><div class="field">{ic("search")}Search skills</div><span class="chip on">All<small>{len(names)}</small></span><span class="chip">Mine<small>8</small></span></div>'
    body += f'<div class="gm"><div class="col">{card("List", rows, f"<span class=meta>Showing {len(shown)} of {len(names)}.</span>", "sparkles")}</div><div class="col">{card("Skills per agent", bars, sa("See all agents", "agents", "/agents"), "bot")}</div></div>'
    body += across([('One skill', 'skill', '/skills/antelum-design'), ('Agents', 'agents', '/agents'), ('Docs', 'docs', '/docs')])
    return 'Skills', body, ('sparkles', 'network')

def skill():
    n = 'antelum-design'; s = D['skills'][n]
    users = [a['name'] for a in D['agents'] if n in D['agentSkills'].get(a['id'], [])]
    body = head([('Home', 'home'), ('Skills', 'skills'), (n, None)], n, esc(short(s['desc'], 170)), '/skills/antelum-design', btn('Run this skill', icon='play'))
    main = card('What it does', f'<p>{esc(s["full"])}</p>', icon='info') + card('Used by', '<div class="chips">' + ''.join(f'<a class="chip" href="{F("agent")}">{esc(u)}</a>' for u in users) + '</div>', sa('See all agents', 'agents', '/agents'), 'bot')
    side = card('Details', f'<dl class="kv"><dt>Updated</dt><dd>{esc(s["updated"])}</dd><dt>File</dt><dd>skills/{n}/SKILL.md</dd></dl>', icon='file-text')
    side += openin([('Read SKILL.md', 'doc', f'/docs/claude/skills/{n}/SKILL.md', 'file-text'), ('Design library', 'library', '/library', 'blocks'), ('All skills', 'skills', '/skills', 'sparkles')])
    body += f'<div class="gm"><div class="col">{main}</div><div class="col">{side}</div></div>' + across([('Skills', 'skills', '/skills'), ('Agents', 'agents', '/agents')])
    return 'Skill: antelum-design', body, ('play', 'info', 'bot', 'file-text', 'blocks', 'sparkles')

# ------------------------------------------------------------------ RING / DOCS / PLAYBOOKS / BRAIN
def ring():
    kinds = {}
    for a in ART: kinds[a.get('kind') or 'page'] = kinds.get(a.get('kind') or 'page', 0) + 1
    chips = f'<span class="chip on">All<small>{len(ART)}</small></span>' + ''.join(f'<span class="chip">{k}<small>{v}</small></span>' for k, v in sorted(kinds.items(), key=lambda x: -x[1])[:6])
    rows = ''.join(f'<a class="rw r3" href="{F("ringpage")}" title="/ring/{esc(a["file"][:-5])}" style="grid-template-columns:minmax(0,1fr) 110px 100px"><span class="tt"><b>{esc(a["title"])}</b></span><span class="b">{esc(a.get("kind") or "page")}</span><span class="meta num">{esc((a.get("created") or "")[:10])}</span></a>' for a in sorted(ART, key=lambda a: a.get('created') or '', reverse=True)[:14])
    body = head([('Home', 'home'), ('The ring', None)], 'The ring', f'{len(ART)} pages the OS has built, work mode. Every finished page lands here with its sidecar.', '/ring?mode=work', btn('Personal mode', kind='ghost'))
    body += f'<div class="tools"><div class="field">{ic("search")}Search the ring</div>{chips}</div>' + card('Newest first', rows, f'<span class="meta">Showing 14 of {len(ART)}.</span>', 'circle-dot')
    body += across([('One page', 'ringpage', '/ring/antelum-board-redesign-options'), ('Brain graph', 'brain', '/brain'), ('Docs', 'docs', '/docs')])
    return 'The ring', body, ('circle-dot',)

def ringpage():
    a = [x for x in ART if x['file'] == 'antelum-board-redesign-options.html'][0]
    side = card('Sidecar', f'<dl class="kv"><dt>Kind</dt><dd>{esc(a.get("kind"))}</dd><dt>Created</dt><dd>{esc((a.get("created") or "")[:10])}</dd><dt>File</dt><dd>{esc(a["file"])}</dd></dl>', icon='file-text')
    side += openin([('Ticket U-0017 (design link)', 'ticket', '/tickets/U-0017', 'kanban'), ('Brain node', 'brain', '/brain?focus=antelum-board-redesign-options', 'network'), ('Open the file', 'ringpage', '/artifacts/work/' + a['file'], 'external-link'), ('Back to the ring', 'ring', '/ring', 'circle-dot')])
    main = f'<div class="frame"><div class="bar">{ic("circle-dot")}<span>Preview of the page (it opens in this frame)</span></div><img src="assets/img/ring-preview.jpg" alt="Preview of the board redesign page"></div>'
    body = head([('Home', 'home'), ('The ring', 'ring'), ('Board redesign', None)], a['title'], 'A page built by the OS.', '/ring/antelum-board-redesign-options', btn('Open in a new tab', icon='external-link', kind='ghost'))
    body += f'<div class="gm"><div class="col">{main}</div><div class="col">{side}</div></div>' + across([('The ring', 'ring', '/ring'), ('Ticket U-0017', 'ticket', '/tickets/U-0017')])
    return 'Ring page', body, ('circle-dot', 'file-text', 'kanban', 'network', 'external-link')

def docs():
    roots = [('Antelum knowledge', 661), ('Antelum website', 16), ('Y5AM OS', 26), ('LAI studio', 9), ('Setup', 47), ('HF space', 1)]
    tree = ''.join(f'<a class="rw r2" href="{F("doc")}"><span class="tt">{ic("folder")} <b>{r}</b></span><span class="meta num">{n}</span></a>' for r, n in roots)
    prac = ''.join(f'<a class="rw r2" href="{F("doc")}"><span class="tt">{esc(p["title"])}</span><span class="meta">{esc(p["id"].split("/")[0])}</span></a>' for p in D['practices'][:6])
    rec = ''.join(f'<a class="rw r2" href="{F("doc")}"><span class="tt">{esc(r["path"])}</span><span class="meta">{esc(r["when"])}</span></a>' for r in D['recentDocs'][:5])
    body = head([('Home', 'home'), ('Docs', None)], 'Docs', '760 documents across 6 projects. Replaces the Knowledge base and Practices tabs.', '/docs?q=', btn('Search docs', 'search', 'ghost', 'search'))
    body += f'<div class="g3">{card("Folders", tree, "<span class=meta>Open a folder to browse it.</span>", "folder")}{card("By practice", prac, sa("See all 10", "docs", "/docs?lens=practice"), "layers")}{card("Changed lately", rec, sa("See history", "docs", "/docs?sort=changed"), "history")}</div>'
    body += across([('One doc', 'doc', '/docs/content/os-architecture/decision.md'), ('Brain graph', 'brain', '/brain'), ('Search', 'search', '/search')])
    return 'Docs', body, ('folder', 'layers', 'history', 'search')

def doc():
    h = D['decision']['heads'][:6]
    toc = ''.join(f'<a class="rw r2" href="#"><span class="tt">{esc(x)}</span></a>' for x in h)
    cites = [t for t in TASKS if 'os-architecture/decision.md' in ((t.get('context') or {}).get('exists') or '') or 'os-architecture/decision.md' in (t.get('specLink') or '')][:4]
    paras = ''.join(f'<p>{esc(p)}</p>' for p in D['decision']['paras'][:3])
    main = card(None, f'<div class="prose"><h2 style="margin-top:0">Y-0022. Y5AM OS gets one page map and one path-based URL scheme, served from one origin</h2>{paras}</div>')
    side = card('On this page', toc, icon='list') + card('Cited by', mini_ticket_rows(cites, ('key', 'task')) , sa('See all in tickets', 'tickets', '/tickets?q=decision.md'), 'kanban')
    side += openin([('Brain node', 'brain', '/brain?focus=content/os-architecture/decision.md', 'network'), ('Page map on the ring', 'ringpage', '/ring/os-architecture-options', 'circle-dot')])
    body = head([('Home', 'home'), ('Docs', 'docs'), ('decision.md', None)], 'decision.md', 'antelum-intel-shared-knowledge / content / os-architecture', '/docs/content/os-architecture/decision.md')
    body += f'<div class="gm"><div class="col">{main}</div><div class="col">{side}</div></div>' + across([('Docs', 'docs', '/docs'), ('Ticket Y-0023', 'ticket', '/tickets/Y-0023')])
    return 'Doc', body, ('list', 'kanban', 'network', 'circle-dot')

def playbooks():
    fl = D['flows']
    stages = ['Backlog', 'Context', 'Spec', 'Design', 'Ready', 'In Progress', 'Review', 'Done']
    chain = '<div class="chips">' + ''.join(f'<span class="chip">{s}<small>{len(by(s))}</small></span>' for s in stages) + '</div>'
    rows = ''.join(f'<div class="rw r3" style="grid-template-columns:200px minmax(0,1fr) 150px"><b>{esc(f["name"])}</b><span class="tt meta">{esc(short(f["description"], 130))}</span><a class="lnk" href="{F("agent")}">{esc(f["agentName"])}</a></div>' for f in fl)
    body = head([('Home', 'home'), ('Playbooks', None)], 'Playbooks', 'How a piece of work moves, and who runs each step.', '/playbooks')
    body += card('A ticket moves through eight stages', chain + '<p class="meta" style="margin-top:10px">Two owner gates: leaving Spec, and moving to Done. Counts are today\'s tickets.</p>', sa('Open Tickets', 'tickets', '/tickets'), 'workflow') + '<div style="height:20px"></div>'
    body += card('Playbooks', rows, icon='workflow')
    body += across([('Agents', 'agents', '/agents'), ('Docs: way of working', 'doc', '/docs/practices/delivery/way-of-working.md')])
    return 'Playbooks', body, ('workflow',)

def brain():
    m = D['brainMeta']
    side = card('The graph', f'<dl class="kv"><dt>Files</dt><dd class="num">{m["totalFiles"]:,}</dd><dt>Folders</dt><dd class="num">{m["totalDirs"]:,}</dd><dt>Notes read</dt><dd class="num">{m["mdParsed"]:,}</dd><dt>Note links</dt><dd class="num">{m["mdLinks"]}</dd><dt>App links</dt><dd class="num">{m["appLinks"]}</dd></dl>', icon='network')
    side += card('Find a node', f'<div class="field" style="max-width:none">{ic("search")}intro</div>' + ''.join(f'<a class="rw r2" href="{F("doc")}"><span class="tt">{esc(r["name"])}</span><span class="meta">{esc(r["dept"])}</span></a>' for r in D['brain'][:5]), sa('See all results', 'search', '/search?q=intro&in=docs'), 'search')
    main = f'<div class="frame"><div class="bar">{ic("network")}<span>The existing Brain app, mounted at /brain</span></div><img src="assets/img/brain-preview.jpg" alt="Screenshot of the Brain link graph"></div>'
    body = head([('Home', 'home'), ('Brain', None)], 'Brain', 'Where everything lives, as a link graph.', '/brain?focus=&depth=2')
    body += f'<div class="gm"><div class="col">{main}</div><div class="col">{side}</div></div>' + across([('Docs', 'docs', '/docs'), ('The ring', 'ring', '/ring'), ('Search', 'search', '/search')])
    return 'Brain', body, ('network', 'search')

# ------------------------------------------------------------------ SEARCH / APPS / SETTINGS / 404
def search():
    q = 'intro'
    tk = [t for t in TASKS if q in (t['task'] + ' ' + t['epic']).lower()]
    ar = [a for a in ART if q in a['title'].lower()]
    st = [s for s in STU if q in (s['title'] + ' ' + s['prompt'] + ' '.join(s['tags'])).lower()]
    sk = [n for n in D['skills'] if q in n or q in D['skills'][n]['desc'].lower()]
    dc = D['brain']
    def grp(title, n, rows, key, route, icon):
        return card(title, rows, sa(f'See all {n}', key, route) if n > 5 else '', icon, sub=str(n))
    g = grp('Tickets', len(tk), mini_ticket_rows(tk[:5], ('key', 'task', 'status')), 'tickets', f'/tickets?q={q}', 'kanban')
    g += grp('Docs', len(dc), ''.join(f'<a class="rw r2" href="{F("doc")}"><span class="tt"><b>{esc(r["name"])}</b><br><span class="meta">{esc(r["path"])}</span></span></a>' for r in dc[:5]), 'docs', f'/docs?q={q}', 'file-text')
    g2 = grp('The ring', len(ar), ''.join(f'<a class="rw r2" href="{F("ringpage")}"><span class="tt">{esc(a["title"])}</span><span class="b">{esc(a.get("kind"))}</span></a>' for a in ar[:5]) or '<p class="meta">No pages match.</p>', 'ring', f'/ring?q={q}', 'circle-dot')
    g2 += grp('Studio', len(st), f'<div class="g3" style="gap:10px">{"".join(f"<a href={chr(34)}{F(chr(115)+chr(116)+chr(117)+chr(100)+chr(105)+chr(111)+chr(105)+chr(116)+chr(101)+chr(109))}{chr(34)}>{sthumb(s)}</a>" for s in st[:3])}</div>', 'studio', f'/studio?q={q}', 'image')
    g2 += grp('Skills', len(sk), ''.join(f'<a class="rw r2" href="{F("skill")}"><span class="tt"><b>{esc(n)}</b></span></a>' for n in sk[:5]) or '<p class="meta">No skills match.</p>', 'skills', f'/skills?q={q}', 'sparkles')
    chips = ''.join(f'<span class="chip{" on" if i == 0 else ""}">{n}<small>{c}</small></span>' for i, (n, c) in enumerate([('All', len(tk) + len(dc) + len(ar) + len(st) + len(sk)), ('Tickets', len(tk)), ('Docs', len(dc)), ('The ring', len(ar)), ('Studio', len(st)), ('Skills', len(sk))]))
    body = head([('Home', 'home'), ('Search', None)], f'Results for "{q}"', 'One query across tickets, docs, the ring, Studio and skills. Each group shows five and links to the page that owns it.', f'/search?q={q}&in=tickets,docs,ring,studio,skills')
    body += f'<div class="tools"><div class="field">{ic("search")}{q}</div>{chips}</div><div class="g2"><div class="col">{g}</div><div class="col">{g2}</div></div>'
    body += across([('Tickets', 'tickets', '/tickets'), ('Docs', 'docs', '/docs'), ('Home', 'home', '/')])
    return 'Search', body, ('kanban', 'file-text', 'circle-dot', 'image', 'sparkles')

def apps():
    cats = ''.join(card(c['name'], ''.join(f'<a class="rw r2" href="{F("apps")}"><span class="tt"><b>{esc(l["title"])}</b><br><span class="meta">{esc(short(l["description"], 90))}</span></span><span class="meta">{esc(l["url"].replace("https://","").replace("http://","")[:28])}</span></a>' for l in c['links']), icon='globe') for c in D['links'])
    body = head([('Home', 'home'), ('Apps', None)], 'Apps', 'Local apps and outside links. Replaces the Links tab and the board\'s app list.', '/apps', btn('Add link', icon='plus', kind='ghost'))
    body += f'<div class="g3">{cats}</div>' + across([('Settings: system status', 'settings', '/settings'), ('Home', 'home', '/')])
    return 'Apps', body, ('plus',)

def settings():
    ports = [('Board', 50000), ('Console', 5050), ('Brain', 5210), ('Editor', 50002), ('Studio', 5066), ('Tracker', 5069), ('Docs', 5055), ('Calendar', 5060), ('Knowledge', 5062), ('Library', 5068), ('Links', 5058), ('Storyboards', 5303)]
    st = ''.join(f'<div class="rw r3" style="grid-template-columns:minmax(0,1fr) 80px 80px"><span class="tt"><b>{n}</b></span><span class="meta num">:{p}</span><span class="b ok">{ic("circle-check")}up</span></div>' for n, p in ports)
    app = '<div class="chips" role="radiogroup" aria-label="Ground"><span class="chip on">System</span><span class="chip">Light</span><span class="chip">Dark</span></div>'
    home = '<label class="fl">Home page<select class="in"><option>Home (/)</option><option>Tickets (/tickets)</option><option>Studio (/studio)</option></select></label>'
    body = head([('Home', 'home'), ('Settings', None)], 'Settings', 'Appearance, home page and system status.', '/settings')
    body += f'<div class="g2"><div class="col">{card("Appearance", app + "<p class=meta style=margin-top:10px>The command bar uses a glass blur; it turns solid when the system asks for reduced transparency.</p>", icon="palette")}{card("Start", home + "<div style=height:12px></div>" + btn("How the OS works", icon="info", kind="ghost"), icon="layout-dashboard")}{card("Access", "<p>The console token is set and never shown. Every page reads it from the token file.</p>", icon="lock")}</div>{card("System status", st, "<span class=meta>Probed on 2 Oct 2026, 22:05. All listeners are on 127.0.0.1.</span>", "server")}</div>'
    body += across([('Apps', 'apps', '/apps'), ('Routines', 'routines', '/routines')])
    return 'Settings', body, ('palette', 'info', 'lock', 'server', 'circle-check')

def notfound():
    body = head([('Home', 'home'), ('Not found', None)], 'This page does not exist', 'The path /tickets/U-9999 matches no ticket. Check the key, or search.', '/tickets/U-9999')
    body += card('Try one of these', f'<div class="oil">' + ''.join(f'<a class="oi" href="{F(k)}"><span>{ic(i)}{l}</span><em>{r}</em></a>' for l, k, r, i in [('Search for "U-99"', 'search', '/search?q=U-99', 'search'), ('All tickets', 'tickets', '/tickets', 'kanban'), ('Home', 'home', '/', 'layout-dashboard')]) + '</div>', icon='triangle-alert')
    return 'Not found', body, ('kanban',)

REGISTRY = {'home': home, 'tickets': tickets, 'ticket': ticket, 'epics': epics, 'epic': epic, 'projects': projects, 'project': project, 'progress': progress, 'routines': routines, 'routine': routine,
            'calendar': calendar, 'mail': mail, 'studio': studio, 'studioitem': studioitem, 'studiocreate': studiocreate, 'videos': videos, 'videoproject': videoproject, 'videoversion': videoversion,
            'library': library, 'agents': agents, 'agent': agent, 'skills': skills, 'skill': skill, 'ring': ring, 'ringpage': ringpage, 'docs': docs, 'doc': doc, 'playbooks': playbooks, 'brain': brain,
            'search': search, 'apps': apps, 'settings': settings, 'notfound': notfound}
