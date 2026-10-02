"""Build the 33 mockup pages into ../mockups/. Run: python build.py (after prep.py wrote data.json)."""
import os, shell
from shell import D, SCREENS, FILES, shell as render, set_palette
set_palette((D['tasks'], D['artifacts'], D['studio'], D['recentDocs'] + [{'path': r['path'], 'when': r['dept']} for r in D['brain'][:4]], D['agents'], sorted(D['agentSkills']['y5am'])))
import screens
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'mockups')
for key, fn in screens.REGISTRY.items():
    shell._used.clear()
    title, body, extra = fn()
    html = render(key, title, body, extra)
    open(os.path.join(OUT, FILES[key]), 'w', encoding='utf-8').write(html)
print('built', len(screens.REGISTRY), 'pages')
