"""Check executive summaries and slides against the school's and national reading catalogues."""
import json
from pathlib import Path
import re
import shutil
import subprocess

import yaml


ROOT = Path(__file__).resolve().parents[1]
registry = yaml.safe_load((ROOT / '_data/sources.yml').read_text())['documents']
national = yaml.safe_load((ROOT / '_data/national.yml').read_text())
scripts = [(ROOT / name).read_text() for name in ('summaries.js', 'ty-summaries.js', 'reading-slides.js')]
data, slides = json.loads(subprocess.check_output(
    ['node'], input='\n'.join(scripts + ['console.log(JSON.stringify([readingSummaries, readingSlides]))']),
    text=True))
required = {key for key, doc in registry.items()
            if doc.get('localPath') or doc.get('cover') or '.pdf' in doc.get('url', '').lower()}
required.update(national['other'])
for publisher in national['publishers'].values():
    for work in publisher['works']:
        required.add(work if isinstance(work, str) else work['id'])
required.update(['Student-Voice', 'Reluctant-Learner', 'CAT4'])
missing = sorted(required - data.keys())
assert not missing, f'Add summaries for {missing}'
for key, rows in slides.items():
    # The full national AI V2 briefing uses 35 slides. Keep the 20-slide cap elsewhere.
    if key == 'ai-schools-v2':
        assert len(rows) == 35, key
    else:
        assert 0 < len(rows) <= 20, key
    for page, quote, *rest in rows:
        assert isinstance(page, int) and page >= 0, key
        assert quote.strip() or (len(rest) >= 2 and rest[0].strip() and rest[1].strip()), key
        if len(rest) > 3 and rest[3]:
            assert rest[2] and rest[3].startswith('https://'), key
for key in ('toolkit', 'gov-privacy', 'continuum', 'inclusion-advice'):
    assert 15 <= len(slides[key]) <= 20, key
for key, summary in data.items():
    assert key in slides, f'Add slides for {key}'
    if 'card' in summary:
        card = yaml.safe_load((ROOT / '_data/cards' / (summary['card'] + '.yml')).read_text())
        assert card['summarySizes'] and card['answer'] and all(isinstance(s, str) and s.strip() for s in card['answer']), key
        assert len(summary['sections']) == len(card['mediumAnswer']) > 0, key
        assert len(summary['pages']) == len(card['longAnswer']) > 0, key
        for (page, heading), text in zip(summary['sections'], card['mediumAnswer']):
            assert isinstance(page, int) and page >= 0 and heading.strip() and text.strip(), key
        for page, block in zip(summary['pages'], card['longAnswer']):
            assert isinstance(page, int) and page >= 0 and block['heading'].strip() and block['paragraphs'], key
        continue
    assert summary['lead'].strip() and summary['example'].strip(), key
    assert len(summary['points']) == (14 if key == 'ai-schools-v2' else 3), key
    for page, title, short, detail in summary['points']:
        assert isinstance(page, int) and page >= 0, key
        assert title.strip() and short.strip() and detail.strip(), key
    path = registry.get(key, {}).get('localPath')
    if 'pages' in registry.get(key, {}):
        limit = registry[key]['pages']
        assert all(0 <= row[0] <= limit for row in slides[key]), key
        assert all(0 < point[0] <= limit for point in summary['points']), key
        assert all(0 < item['page'] <= limit for item in registry[key]['passages']), key
    if path and shutil.which('pdfinfo'):
        info = subprocess.check_output(['pdfinfo', str(ROOT / path)], text=True)
        pages = int(re.search(r'^Pages:\s+(\d+)', info, re.M)[1])
        assert all(row[0] <= pages for row in slides[key] if len(row) < 6 or not row[5]), key
        assert all(point[0] <= pages for point in summary['points']), key
ideas = (ROOT / 'inspection-ideas.js').read_text()
reports = (ROOT / 'inspection.js').read_text().split('const reports = [')[1].split('const byQuestion')[0]
for url in re.findall(r'"(https?://[^"]+)"', reports):
    name = url.split('?')[0].split('/')[-1].lower()
    assert name in slides, f'Add slides for {name}'
    assert json.dumps(name) + ':' in ideas, f'Add a teaching idea for {name}'
print(f'{len(data)} summaries and {len(slides)} decks checked, including all {len(required)} registered references.')
