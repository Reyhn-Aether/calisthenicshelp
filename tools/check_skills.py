"""Sanity-check js/data/skills.js: duplicate ids, dangling prerequisites,
prerequisite tiers, and per-category counts. Dev-only; not shipped to the app.

    python tools/check_skills.py
"""
import collections
import io
import re
import sys

XP_BY_TIER = {1: 50, 2: 75, 3: 110, 4: 160, 5: 240, 6: 350, 7: 500}

src = io.open('js/data/skills.js', encoding='utf-8').read()
pattern = (
    r"id: '([a-z0-9\-]+)', name: '([^']*)', category: '([a-z\-]+)', tier: (\d),"
    r"\s*requires: \[([^\]]*)\]"
)
entries = re.findall(pattern, src)
cat_order = re.findall(r"\{ id: '([a-z\-]+)', name: '([^']*)', accent:", src)

skills = []
for sid, name, cat, tier, req in entries:
    reqs = [r.strip().strip("'") for r in req.split(',') if r.strip()]
    skills.append({'id': sid, 'name': name, 'cat': cat, 'tier': int(tier), 'requires': reqs})

by_id = {s['id']: s for s in skills}
problems = []

if len(by_id) != len(skills):
    seen = collections.Counter(s['id'] for s in skills)
    problems += ['duplicate id: ' + i for i, n in seen.items() if n > 1]

known_cats = {c[0] for c in cat_order}
for s in skills:
    if s['cat'] not in known_cats:
        problems.append('%s: unknown category %s' % (s['id'], s['cat']))
    for r in s['requires']:
        if r not in by_id:
            problems.append('%s: dangling prerequisite %s' % (s['id'], r))
        elif by_id[r]['cat'] == s['cat'] and by_id[r]['tier'] >= s['tier']:
            # Tier is depth within a category, so only same-category
            # prerequisites must come from a strictly lower tier.
            problems.append('%s (t%d): prerequisite %s is tier %d — not lower'
                            % (s['id'], s['tier'], r, by_id[r]['tier']))

by_cat = collections.OrderedDict((c[0], []) for c in cat_order)
for s in skills:
    by_cat.setdefault(s['cat'], []).append(s)

for cid, name in cat_order:
    group = by_cat[cid]
    roots = sum(1 for s in group if not s['requires'])
    print('%-14s %2d skills  roots:%d  tiers:%d-%d  xp:%d' % (
        name, len(group), roots,
        min(s['tier'] for s in group), max(s['tier'] for s in group),
        sum(XP_BY_TIER[s['tier']] for s in group)))

print('')
print('total: %d skills, %d XP available' % (
    len(skills), sum(XP_BY_TIER[s['tier']] for s in skills)))
print('open from the start: %s' % ', '.join(
    s['name'] for s in skills if not s['requires']))
print('cross-category prerequisites:')
for s in skills:
    for r in s['requires']:
        if r in by_id and by_id[r]['cat'] != s['cat']:
            print('  %s <- %s' % (s['name'], by_id[r]['name']))

if problems:
    print('\nPROBLEMS:')
    for p in problems:
        print('  ' + p)
    sys.exit(1)
print('\nno problems found')
