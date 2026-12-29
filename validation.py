"""Five rescuer-held-out benchmarks. No fitted trees or record IDs leave this run."""
import random, hashlib, platform, csv, json, os
from pathlib import Path
from collections import Counter
import numpy as np
from sklearn.metrics import roc_auc_score, brier_score_loss
import sklearn

def assignments(g):
    sizes=Counter(g)
    groups=sorted(sizes)
    random.Random(1307).shuffle(groups)
    totals=[0]*5
    fold={}
    for key in sorted(groups,key=lambda k:-sizes[k]):
        i=totals.index(min(totals))
        fold[key]=i
        totals[i]+=sizes[key]
    return fold

def benchmarks(x,y,tr,te):
    # Standardized logistic regression with fixed full-batch gradient updates.
    z=(x-x[tr].mean(0))/np.maximum(x[tr].std(0),1e-8)
    z=np.column_stack([np.ones(len(x)),z])
    w=np.zeros(z.shape[1])
    sigmoid=lambda v: 1/(1+np.exp(-np.clip(v,-35,35)))
    a=z[tr]
    for _ in range(250):
        residual=sigmoid((a*w).sum(1))-y[tr]
        w=np.round(w-0.5*(a*residual[:,None]).mean(0),12)
    yield 'logistic',sigmoid((z[te]*w).sum(1))

    # Fixed grids. Each split minimizes squared error (equivalent to Gini for binary y).
    grids=[[1,2,3,5,8,11,18,24,35,60,96],[1],[0,10,30,50,100,200,500],
           [1,2,3,4,6,8,12,20],[0,1,2],[1,2,3],[1,2]]
    bins=[np.searchsorted(c,x[:,i]) for i,c in enumerate(grids)]
    rng=random.Random(41)
    def tree(target,train,depth,forest):
        out=np.empty(len(y))
        def grow(ix,dest,d):
            if not len(dest):return
            best=0
            if d and len(ix)>=50:
                for j in (sorted(rng.sample(range(7),3)) if forest else range(7)):
                    b=bins[j][ix]
                    n=np.bincount(b).cumsum()[:-1]
                    ok=np.flatnonzero((n>=25)&(len(ix)-n>=25))
                    if not len(ok):continue
                    s=np.bincount(b,weights=target[ix]).cumsum()[:-1]
                    total=target[ix].sum()
                    for cut in ok:
                        gain=round(float(s[cut]**2/n[cut]+(total-s[cut])**2/(len(ix)-n[cut])-total**2/len(ix)),9)
                        if gain>best:
                            best,feature,threshold=gain,j,cut
            if not best:
                out[dest]=round(float(target[ix].mean()),10)
                return
            left=bins[feature][ix]<=threshold
            route=bins[feature][dest]<=threshold
            grow(ix[left],dest[route],d-1)
            grow(ix[~left],dest[~route],d-1)
        grow(train,te if forest else np.arange(len(y)),depth)
        return out[te] if forest else out
    forest=np.zeros(len(te))
    for _ in range(48):
        forest+=tree(y,tr[rng.choices(range(len(tr)),k=len(tr))],7,True)
    yield 'forest',forest/48
    # Squared-error gradient boosting for bounded probability estimates.
    pred=np.full(len(y),y[tr].mean())
    for _ in range(60):
        pred=np.round(pred+0.1*tree(y-pred,tr,3,False),10)
    yield 'boost',np.clip(pred[te],0,1)

def compare():
    path=os.getenv('MP_PET_CSV')
    if not path:
        path=next(Path('/kaggle/input').rglob('petfinder-adoption-prediction/train/train.csv'))
    rows=[]
    with open(path,encoding='utf-8-sig',newline='') as f:
        for r in csv.DictReader(f):
            if int(r['Quantity'])==1:
                rows.append(([int(float(r[k])) for k in ['Age','Type','Fee','PhotoAmt','VideoAmt','MaturitySize','FurLength']],r['RescuerID'],int(r['AdoptionSpeed']=='4')))
    rows.sort()
    x,g,y=map(np.asarray,zip(*rows))
    assert len(y)==11565 and len(set(g))==4305
    pred={k:np.zeros(len(y)) for k in ('age','lookup','logistic','forest','boost')}
    band=np.searchsorted([2,5,11,35,255],x[:,0])
    fold=assignments(g)
    assert fold==assignments(reversed(g))
    index=np.array([fold[k] for k in g])
    digest=lambda obj:hashlib.sha256(json.dumps(obj,separators=(',',':')).encode()).hexdigest()
    manifest=dict(input_sha256=digest(rows),fold_sha256=digest(sorted(fold.items())),
                  fold_sizes=np.bincount(index).tolist(),groups=len(fold),seed=1307)
    assert manifest['fold_sizes']==[2313]*5
    for i in range(5):
        tr,te=np.flatnonzero(index!=i),np.flatnonzero(index==i)
        assert not set(g[tr])&set(g[te])
        for name,key in [('age',band),('lookup',band+5*(x[:,1]-1))]:
            rate=(np.bincount(key[tr],y[tr],minlength=10)+30*y[tr].mean())/(np.bincount(key[tr],minlength=10)+30)
            pred[name][te]=rate[key[te]]
        for name,p in benchmarks(x,y,tr,te):
            pred[name][te]=np.round(p,8)
    report={}
    for name,p in pred.items():
        bins=[]
        for j in range(10):
            ix=np.minimum((10*p).astype(int),9)==j
            if ix.any(): bins.append([int(ix.sum()),round(float(p[ix].mean()),4),round(float(y[ix].mean()),4)])
        report[name]=dict(auc=round(float(roc_auc_score(y,p)),5),brier=round(float(brier_score_loss(y,p)),5),calibration=bins)
    ids=np.unique(g,return_inverse=True)[1].reshape(-1)
    rng=np.random.default_rng(37)
    delta=[]
    for _ in range(200):
        w=np.bincount(rng.integers(4305,size=4305),minlength=4305)[ids]
        delta.append(roc_auc_score(y,pred['lookup'],sample_weight=w)-roc_auc_score(y,pred['age'],sample_weight=w))
    report['paired_auc_gap95']=np.quantile(delta,[.025,.975]).round(5).tolist()
    pet=json.loads(Path('pet.json').read_text())
    for name,prefix in [('age','age_'),('lookup','')]:
        for metric in ['auc','brier']:
            assert abs(report[name][metric]-pet[prefix+metric])<0.000006
    manifest['scores_sha256']=digest(report)
    Path('manifest.json').write_text(json.dumps(manifest,indent=2))
    Path('runtime.json').write_text(json.dumps(dict(python=platform.python_version(),numpy=np.__version__,sklearn=sklearn.__version__)))
    print(manifest)
    print('Five fixed rescuer folds shared with the main benchmark. Calibration rows: n, prediction, observed. Paired rescuer bootstrap on fixed OOF predictions.')
    print(report)
    Path('validation.json').write_text(json.dumps(report,indent=2))
compare()

