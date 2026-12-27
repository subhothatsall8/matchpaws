"""Synthetic randomized trial. One RM10 match offer per three campaign views.
Each successful donor gives RM10. No real donors, charges or measured uplift.
"""
from random import Random
from statistics import mean, stdev
import json
groups=['Food','Vet care','Foster care']
rng=Random(214)
def trial(n, effects):
    for i in range(n):
        g=rng.randrange(3)
        arm=rng.randrange(2)
        p=[.12,.06,.09][g]+arm*effects[g]
        yield g,arm,int(rng.random()<p)
def fit(rows):
    rates=[[mean(y for k,t,y in rows if k==g and t==a) for a in range(2)] for g in range(3)]
    return [b-a for a,b in rates]
lift=fit(list(trial(24000,[.01,.08,.035])))
best=max(range(3),key=lift.__getitem__)
print(dict(zip(groups,lift)))
# Held-out randomized logs. Inverse propensity estimates for policies 
# assigning the same expected number of offers across equal-size audiences.
for scenario,effects in [('stable',[.01,.08,.035]),('null',[0]*3),('shift',[.08,.01,.035])]:
    diff=[]
    for g,a,y in trial(30000,effects):
        target=float(g==best)
        diff.append(10*2*y*(target-1/3)*(2*a-1))
    margin=1.96*stdev(diff)/len(diff)**.5
    print(scenario,'extra donor RM per 1000 views vs random, approximate 95% interval',*[round(1000*x,2) for x in (mean(diff),mean(diff)-margin,mean(diff)+margin)])
with open('model.json','w') as f:
    json.dump(dict(zip(groups,lift)),f)

# Paired Monte Carlo evaluation. Each visitor views one uniformly sampled need.
# Each policy sees the same users, random willingness and random baseline draw.
# Offers stop once the sponsor has paid for 30 successful matches.
def simulate(seed, effects):
    r = Random(seed)
    gifts = [0, 0, 0]
    matches = [0, 0, 0]
    for _ in range(1000):
        g = r.randrange(3)
        u = r.random()
        for i, eligible in enumerate((False, r.randrange(3) == 0, g == best)):
            offer = eligible and matches[i] < 30
            if u < [.12,.06,.09][g] + offer * effects[g]:
                gifts[i] += 10
                matches[i] += int(offer)
    assert all(0 <= 10*m <= min(d,300) for d,m in zip(gifts,matches))
    return gifts, [10*m for m in matches]

report = {}
for label, effects in [('Stable',[.01,.08,.035]),('No effect',[0,0,0]),('Shifted',[.08,.01,.035])]:
    runs = [simulate(50100+i, effects) for i in range(300)]
    delta = [d[2]-d[1] for d,s in runs]
    if label == 'No effect':
        assert all(x == 0 for x in delta)
    report[label] = dict(
        donor=[round(mean(d[i] for d,s in runs),2) for i in range(3)],
        sponsor=[round(mean(s[i] for d,s in runs),2) for i in range(3)],
        delta=round(mean(delta),2),
        range=[sorted(delta)[i] for i in (15,284)])
    print(label, report[label])
with open('scenarios.json','w') as f:
    json.dump(report,f,indent=2)
