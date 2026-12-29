import json
from pathlib import Path
exec(Path('v11/policy.py').read_text(encoding='utf-8-sig'))
rng=np.random.RandomState(891)
n=rng.choice([0,20,40,60],size=5000)
a=rng.binomial(n,.12);b=rng.binomial(n,.2)
risk=rng.rand(len(n));urgent=rng.randint(2,size=len(n))
scores=priority11(n,a,b,risk,urgent)
rows=[dict(n=int(n[i]),a=int(a[i]),b=int(b[i]),risk=risk[i],urgent=int(urgent[i]),results={k:v[i] for k,v in scores.items()}) for i in range(len(n))]
Path('v11/fixtures.json').write_text(json.dumps(rows))
d=json.loads(Path('v11.json').read_text())
assert d==json.loads(Path('v11/first-grid.json').read_text())
for x in d['results']:
 assert 0<=x['spend']<=x['cap'] and abs(x['net'][0]-(.98*x['lift']-.02*x['spend']-5))<.0001
print('PASS cash arithmetic and caps, 45 summaries match first grid')
