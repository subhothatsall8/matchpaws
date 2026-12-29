"""V8 fixed stress grid. One budget per run, pilot included. No external calls."""
import random,math,json,statistics as stats
from pathlib import Path
from collections import defaultdict

def mail_check(rows):
    # Cross-fit response predictions in the two original partitions.
    # Random assignment probability conditional on 1:1 or control is 0.4.
    records={(g,s,a):(n,k) for g,s,a,n,k,*_ in rows}
    ranks=[]
    for sample,train in [('train','test'),('test','train')]:
        for group in sorted(set(r[0] for r in rows)):
            rates=[]
            for arm in (0,1):
                n,k=records[group,train,arm]
                rates.append((k+1)/(n+2))
            lift=rates[1]-rates[0]
            for arm in (0,1):
                n,k=records[group,sample,arm]
                for y,count in ((0,n-k),(1,k)):
                    dr=lift+(y-rates[arm])*(2.5 if arm else -1/0.6)
                    ranks.append((round(lift,10),count,dr))
    n=sum(c for _,c,_ in ranks)
    mean=sum(c*v for _,c,v in ranks)/n
    se=math.sqrt(sum(c*(v-mean)**2 for _,c,v in ranks)/(n*(n-1)))
    x=y=area=0
    points=[]
    for lift in sorted(set(r[0] for r in ranks),reverse=True):
        dx=sum(c for l,c,v in ranks if l==lift)/n
        dy=sum(c*v for l,c,v in ranks if l==lift)/n
        area+=dx*(y+dy/2)
        x+=dx;y+=dy
        points.append([round(x,5),round(y,6)])
    return dict(n=n,ate_pp=round(100*mean,4),interval_pp=[round(100*(mean+s*1.96*se),4) for s in (-1,1)],
                auuc=round(area,7),qini_area_above_random=round(area-mean/2,7),curve=points)

def stress():
    pet=json.loads(Path('pet.json').read_text())['table']
    risk=[pet['cat'][1],pet['dog'][4],pet['cat'][3]]
    policies=['none','random','vet','universal','welfare','uplift','combined','adaptive','oracle']
    families=['stable','shift','flat','adverse','rare','fatigue','refund','crowded','cold','mixed']
    groups=[]
    for f,kind in enumerate(families):
        for j,cap in enumerate([100,200,300,500,1000]):
            results=defaultdict(list)
            for rep in range(200):
                rng=random.Random(810000+1000*f+200*j+rep)
                base=[.12,.06,.09] if f!=4 else [.008,.004,.006]
                eff=[[.01,.08,.035],[.08,.01,.035],[0]*3,[-.02,-.03,-.01],[.001,.003,.002],
                     [.02,.09,.04],[.03,.08,.04],[.02,.07,.05],[.06,.01,.02],[.06,-.04,.03]][f]
                # 600 visitors in sequential randomized pairs (100 pairs per need).
                # Each arm has the same size. Stop exploration as soon as the pot is used.
                pool=cap//10
                limit=pool//2
                pilot=[ [0,0,0] for _ in base ]
                spent=0;weight=0;extra=0
                for k in range(300):
                    i=k%3
                    u,v=rng.random(),rng.random()
                    keep=rng.random()>(.45 if f==6 else .02)
                    if spent>=limit or f==8:continue
                    a=u<base[i] and keep
                    b=v<base[i]+eff[i] and keep
                    pilot[i][0]+=1;pilot[i][1]+=a;pilot[i][2]+=b
                    spent+=b;weight+=risk[i]*b
                    extra+=int(b)-int(v<base[i] and keep)
                lo=[]
                for n,a,b in pilot:
                    p,q=(a+1)/(n+2),(b+1)/(n+2)
                    floor=q-p-1.96*math.sqrt((p*(1-p)+q*(1-q))/(n+2))
                    lo.append(floor if n>=100 and floor>.01 else 0)
                def pick(s):return max(range(3),key=s.__getitem__) if max(s)>0 else -1
                combo=[x*r for x,r in zip(lo,risk)]
                chosen=[-1,None,1,3,pick(risk),pick(lo),pick(combo),pick([x/(1+b/n) if n else 0 for x,(n,a,b) in zip(lo,pilot)])]
                # Same visitors, alternative offers. Only changes relative to no offer enter.
                streams=[[] for _ in range(5)]
                positive=0
                for k in range(400):
                    i=rng.randrange(3)
                    if f==7 and k<300:i=0
                    r=rng.randrange(3)
                    u=rng.random()
                    if rng.random()<(.45 if f==6 else .02):continue
                    d=eff[i] if f!=1 else [.01,.08,.035][i]
                    if f==5 and k>=100:d=-.03
                    yes=int(u<base[i]+d)
                    delta=yes-int(u<base[i])
                    if not yes and not delta:continue
                    positive+=delta>0
                    event=(yes,delta,risk[i]*yes)
                    streams[i].append(event);streams[3].append(event)
                    if r==i:streams[4].append(event)
                for m,choice in enumerate(chosen):
                    # Non-learning comparators skip pilot offers and keep full budget.
                    cost,gain,w=(spent,extra,weight) if m>=5 else (0,0,0)
                    if choice!=-1:
                        for yes,d,wt in streams[4 if choice is None else choice]:
                            if cost>=pool:break
                            cost+=yes;gain+=d;w+=wt
                    assert 0<=cost<=pool
                    results[policies[m]].append((10*gain,10*cost,round(10*w,6),10*spent if m>=5 else 0))
                results['oracle'].append((10*(extra+min(positive,pool-spent)),10*(spent+min(positive,pool-spent)),None,10*spent))
            row=dict(case=kind,cap=cap)
            for name,vals in results.items():
                gains,costs,w,pilots=zip(*vals)
                g=stats.mean(gains)
                radius=1.96*stats.stdev(gains)/math.sqrt(len(vals))
                row[name]=dict(delta=round(g,2),spend=round(stats.mean(costs),2),pilot=round(stats.mean(pilots),2),
                    welfare=round(stats.mean(w),2) if name!='oracle' else None,loss=sum(x<0 for x in gains),
                    ci=[round(g-radius,2),round(g+radius,2)])
            groups.append(row)
    return groups

def run_v8(rows):
    trial=stress()
    out={'runs':len(trial)*200,'mail':mail_check(rows),'grid':trial}
    print('10,000 paired stress cases. RM10 match. Up to half the cap for exploration. No real receipts.')
    print('Cross-fit historical donor response',out['mail'])
    for k in trial[0].keys()-{'case','cap'}:
        print(k,'mean incremental donor RM',round(stats.mean(r[k]['delta'] for r in trial),3))
    Path('stress.json').write_text(json.dumps(out,sort_keys=True))
run_v8(FIELD_ROWS)
