"""Compare fresh pilot decisions on new simulated campaigns. No real gifts."""
import json, random, statistics as stats
from pathlib import Path

pets=json.loads(Path('pet.json').read_text())
def wait_risk(kind, months):
    i=next(i for i,x in enumerate(pets['age_max']) if months<=x)
    return pets['table'][kind][i]
risks=[wait_risk(k,m) for k,m in [('cat',4),('dog',48),('cat',24)]]

def priority(risk,n,a,b):
    # Add-one smoothing on both randomized arms. A conservative ranking heuristic.
    p,q=(a+1)/(n+2),(b+1)/(n+2)
    floor=q-p-1.96*((q*(1-q)+p*(1-p))/(n+2))**.5
    return max(0,floor)*risk

def evaluate(label,effect):
    totals=[]
    for seed in range(300):
        r=random.Random(seed+900000)
        base=[.12,.06,.09]
        n=r.choice([100,500,1000])
        def count(p):
            return sum(r.random()<p for _ in range(n))
        scores=[priority(risks[i],n,count(p),count(p+effect[i])) for i,p in enumerate(base)]
        best=max(range(3),key=scores.__getitem__) if max(scores)>0 else None
        gifts=[0]*6
        matches=[0]*6
        for _ in range(1000):
            i=r.randrange(3)
            u=r.random()
            draw=r.randrange(3)
            for j,offer in enumerate([False,draw==i,i==1,i==0,True,i==(best if best!=None else draw)]):
                yes=offer and matches[j]<30
                if u<base[i]+effect[i]*yes:
                    gifts[j]+=10
                    matches[j]+=int(yes)
        assert max(matches)<=30
        totals.append((gifts,matches,best is None))
    delta=sorted(g[-1]-g[1] for g,m,t in totals)
    return dict(donor=[round(stats.mean(g[j] for g,m,t in totals),2) for j in range(6)],
        spend=[round(10*stats.mean(m[j] for g,m,t in totals),2) for j in range(6)],
        fallback=sum(t for g,m,t in totals),range90=[delta[15],delta[284]])
report={k:evaluate(k,v) for k,v in dict(Stable=[.01,.08,.035],Shifted=[.08,.01,.035],Flat=[0]*3,Adverse=[-.02,-.03,-.01]).items()}
report['fixtures']=[priority(risks[i],500,30,b) for i,b in enumerate([40,85,60])]
print(report)
Path('adaptive.json').write_text(json.dumps(report,indent=2))
