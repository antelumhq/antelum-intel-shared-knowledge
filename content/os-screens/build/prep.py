"""Snapshot the live Y5AM OS read-only API responses into data.json for the mockups.
Run after fetching the API responses into the folder given as argv[1]. No tokens are read here."""
import json, sys, os, re, glob, subprocess, datetime
S = sys.argv[1].rstrip('/') + '/'
HERE = os.path.dirname(os.path.abspath(__file__))
def L(n): return json.load(open(S + n, encoding='utf-8'))
def slug(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')

tasks = L('api_sprint_tasks.json')['tasks']
keep = ['id','epic','theme','project','task','description','status','assignee','priority','effort','sprint','due','created','updated','completed','context','spec','acceptance','design','specLink','notes']
tasks = [{k: t.get(k) for k in keep} for t in tasks]

gens = L('api_generations.json')['items']
idx_img = L('idx_image.json')['items']
idx_vid = L('api_generations_index_kind_video.json')['items']
studio = [x for x in idx_img + idx_vid if x['source'] == 'studio']
for x in studio: x.pop('path', None)

team = L('api_team.json')
cfg = L('api_config.json')
pix = {a['id']: {'pixels': a.get('pixels'), 'color': a.get('color')} for a in cfg['agents']}
tree = L('api_skill-tree.json')
agent_skills = {a['id']: a['skills'] for a in tree['agents']}

skills_dir = os.path.expanduser('~/.claude/skills/')
sk = {}
for name in sorted({s for v in agent_skills.values() for s in v}):
    p = skills_dir + name + '/SKILL.md'
    d = ''
    if os.path.exists(p):
        txt = open(p, encoding='utf-8', errors='ignore').read()
        m = re.search(r'^description:\s*(.+?)(?:\n[a-z-]+:|\n---)', txt, re.S | re.M)
        if m: d = re.sub(r'\s+', ' ', m.group(1)).strip().strip('"\'>|- ')
        mt = datetime.datetime.fromtimestamp(os.path.getmtime(p)).strftime('%Y-%m-%d')
    else: mt = ''
    first = re.split(r'(?<=[.!?])\s', d)[0][:170] if d else ''
    sk[name] = {'desc': first, 'full': d[:600], 'updated': mt}

lib = L('api_library.json')
library = [{'id': s['id'], 'count': len(s['items']), 'sample': [{'name': i['name'], 'blurb': (i.get('blurb') or '')[:110], 'meta': i.get('meta', '')} for i in s['items'][:4]]} for s in lib['sections']]

know = L('api_knowledge.json')
practices = [{'id': p['id'], 'title': p['title']} for p in know['practices']]

kb = 'C:/antelumhq/antelum-intel-shared-knowledge/'
dec = open(kb + 'content/os-architecture/decision.md', encoding='utf-8').read()
heads = [l[3:] for l in dec.splitlines() if l.startswith('## ')]
paras = [l for l in dec.splitlines() if l and not l.startswith(('#', '|', '-', '`')) ][:6]
log = subprocess.run(['git', '-C', kb, 'log', '-40', '--name-only', '--pretty=format:@%h|%ar'], capture_output=True, text=True, encoding='utf-8').stdout
recent, seen = [], set()
cur = ''
for l in log.splitlines():
    if l.startswith('@'): cur = l.split('|')[1]
    elif l.endswith('.md') and l not in seen and not l.startswith(('claude/', 'intel/')):
        seen.add(l); recent.append({'path': l, 'when': cur})
brain = json.load(open(S + 'brain_studio.json', encoding='utf-8'))['results']
meta = json.loads(open(S + 'brain_meta.json', encoding='utf-8').read())

data = {
  'read': '2026-10-02',
  'tasks': tasks,
  'today': L('b_api_today.json'), 'tracker': L('b_api_tracker.json'), 'stats': L('b_api_stats.json'),
  'sprintStats': {k: v for k, v in L('api_sprint_stats.json').items() if k in ('weeks', 'byEpic', 'cycleDaysAvg')},
  'dailyN': len(L('api_sprint_stats.json').get('daily', [])),
  'artifacts': L('b_api_artifacts_mode_work.json')['artifacts'],
  'routines': L('b_api_routines.json'), 'crons': L('api_crons.json'),
  'mail': L('b_api_mail-triage.json'), 'calendar': L('api_sprint_week.json'),
  'boardSkills': L('b_api_skills.json')['skills'],
  'studio': studio, 'gens': [{'name': g['name'], 'media': g['media'], 'starred': g['starred']} for g in gens],
  'styles': [{'id': s['id'], 'name': s['name'], 'description': s['description']} for s in L('api_generation-styles.json')],
  'models': [{k: m.get(k) for k in ('id','name','type','provider','aspect','resolution','duration')} for m in L('api_generation-models.json')],
  'editor': json.load(open(S + 'editor_projects.json', encoding='utf-8'))['projects'],
  'agents': team['agents'], 'lead': team.get('lead'), 'mission': team['mission'], 'pix': pix, 'agentSkills': agent_skills, 'skills': sk,
  'library': library, 'practices': practices, 'links': L('api_links.json')['categories'],
  'flows': [{k: w[k] for k in ('id','name','description','agentName')} for w in json.load(open('C:/antelumhq/y5am-os/console/flows/data/workflows.json', encoding='utf-8'))],
  'decision': {'heads': heads, 'paras': paras}, 'recentDocs': recent[:6], 'brain': brain[:8], 'brainMeta': meta,
  'prefs': L('api_prefs.json'),
}
json.dump(data, open(HERE + '/data.json', 'w', encoding='utf-8'), ensure_ascii=False)
print('ok', os.path.getsize(HERE + '/data.json'), 'bytes; tasks', len(tasks), 'studio', len(studio), 'skills', len(sk), 'recentDocs', len(recent))
