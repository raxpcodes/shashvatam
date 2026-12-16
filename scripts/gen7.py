import json, re, glob, os, sys
DATA = '/home/user/bhavykhatri/dharmicdata/Ramcharitmanas'
OUT = '/home/user/shashvatam/src/content/verses'
KMAP = {'बाल':'bal','अयोध्या':'ayodhya','अरण्य':'aranya','किष्किन्धा':'kishkindha','सुंदर':'sundar','लंका':'lanka','उत्तर':'uttar'}
norm = lambda s: re.sub(r'[\s।॥,;.\-!?0-9०-९]+', '', s).replace('ँ','ं')
rows = []
for f in sorted(glob.glob(DATA + '/*.json')):
    kand = KMAP[os.path.basename(f).split('_')[1]]; last = 0; idx = 0
    for e in json.load(open(f)):
        c = e['content']
        if 'दोहा' in e['type']:
            n = re.findall(r'।।\s*(\d+)', c)
            if n: last = int(n[-1])
        for line in c.split('\n'):
            if line.strip():
                idx += 1; rows.append(dict(kand=kand, last=last, idx=idx, text=line.strip()))
def find(q):
    h = [r for r in rows if norm(q) in norm(r['text'])]
    assert h, q
    return h[0]
def clean(t):  # standard danda marks
    t = t.replace('।।', '॥').strip()
    t = re.sub(r'\s*।\s*', ' । ', t, count=1)
    return re.sub(r'\s*॥$', ' ॥', t).replace('  ', ' ')
def fm(d):
    out = []
    for k, v in d.items():
        if v is None: continue
        out.append(f'{k}: {json.dumps(v, ensure_ascii=False)}')
    return '---\n' + '\n'.join(out) + '\n---\n'
def write(id_, meta, body):
    open(f'{OUT}/{id_}.md', 'w').write(fm(meta) + body.strip() + '\n')

manas = json.load(open(sys.argv[1])) if sys.argv[1] != '-' else []
for e in manas:
    hits = [find(q) for q in e['lines']]
    h0 = hits[0]
    loc = e.get('location') or ('आरम्भ' if h0['last'] == 0 else f"दोहा {h0['last']} के बाद")
    lines = [clean(h['text']) for h in hits]
    # a chaupai line holds two half-lines; show each half on its own line
    out = []
    for l in lines:
        m = re.match(r'^(.*?)\s*।\s*(.*?)\s*॥$', l)
        out += [m.group(1) + ' ।', m.group(2) + ' ॥'] if m else [l]
    title = out[0].rstrip(' ।॥')
    write(e['id'], dict(title=title, type='chaupai', source='श्रीरामचरितमानस', kand=h0['kand'], location=loc,
                        order=h0['idx'] + e.get('nudge', 0), meaning=e['meaning']), '\n'.join(out))
    print(e['id'], h0['kand'], loc, h0['idx'])

other = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else []
for e in other:
    write(e.pop('id'), {k: v for k, v in e.items() if k != 'body'}, e['body'])
    print('ok', e['title'])
