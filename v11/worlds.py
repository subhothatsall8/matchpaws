from pathlib import Path
import json
def challenge11():
    rng=np.random.RandomState(980143)
    B=300
    cases=['neutral','adverse','tiny','holiday','fatigue','turnover','large','refund','crowded','repeat','withdraw','displacement']
    caps=[50,100,250,500,1000]
    pet=json.loads(Path('pet.json').read_text())['table']
    risk=np.array([pet['cat'][1],pet['dog'][4],pet['cat'][3]])
    raw={}; checks=[]; breakdown=[]
    def mean(x):return round(float(x.mean()),5)
    def ci(x):
        d=1.96*x.std(ddof=1)/np.sqrt(len(x))
        return [mean(x),round(float(x.mean()-d),5),round(float(x.mean()+d),5)]
    for kind in cases:
        ix=np.arange(B)[:,None]
        arm=rng.randint(3,size=(B,1000))
        # Every six visitors give each need one randomized pair.
        arm[:,:360]=np.tile(np.repeat(np.arange(3),2),60)
        if kind=='crowded':arm[:,360:850]=2
        urgent=np.eye(3)[rng.randint(3,size=B)]
        baseline=rng.uniform(.025,.18,(B,3))
        effect=rng.uniform(-.025,.115,(B,3))
        if kind=='neutral':effect*=0
        if kind=='adverse':effect=-abs(effect)
        if kind=='tiny':baseline*=.12;effect*=.08
        prob=baseline[ix,arm]; change=effect[ix,arm]
        if kind=='holiday':prob[:,420:650]*=2.5
        if kind=='fatigue':change[:,490:]=-.028
        if kind=='turnover':change[:,360:]=effect[:,::-1][ix,arm[:,360:]]
        u=rng.rand(B,1000)
        if kind=='repeat':u[:,550:]=u[:,100:550]
        y=u<prob+change
        no=u<prob
        keep=rng.rand(B,1000)>(.38 if kind=='refund' else .03)
        gifts=rng.choice([5,10,25,50],size=(B,1000),p=[.35,.4,.2,.05])
        if kind=='large':gifts[:,::18]=150
        gain=(y.astype(int)-no)*gifts*keep
        if kind=='displacement':gain-=5*(y&keep)
        # Pilot demand uses identical pair assignments at every cap.
        flip=rng.rand(B,180)<.5
        offered=np.column_stack((flip.ravel(),~flip.ravel())).reshape(B,360)
        rand=rng.randint(3,size=(B,640))
        active=np.ones_like(y)
        if kind=='withdraw':active[:,540:]=False
        urgenthit=urgent[ix,arm]>0
        for cap in caps:
            paid=offered&y[:,:360]
            count=paid.cumsum(1)-paid
            pilot=offered&(count<cap//25)
            complete=np.zeros((B,3),int)
            a=complete.copy();b=complete.copy()
            for k in (20,40,60):
                for i in range(3):
                    end=6*(k-1)+2*i+2
                    full=(pilot[:,2*i:end:6]|pilot[:,2*i+1:end:6]).sum(1)==k
                    complete[full,i]=k
                    for matrix,mask in [(a,~offered),(b,offered)]:
                        matrix[full,i]=(mask&y[:,:360])[:,2*i:end].reshape(B,-1)[:,np.arange(end-2*i)%6<2].sum(1)[full]
            assert np.all((a<=complete)&(b<=complete))
            ranking=priority11(complete,a,b,risk,urgent)
            actions={k:np.column_stack((pilot,arm[:,360:]==select11(v)[:,None])) for k,v in ranking.items()}
            actions.update(random=np.column_stack((pilot,arm[:,360:]==rand)),all=active.copy(),none=np.zeros_like(active),pilot=np.column_stack((pilot,np.zeros_like(rand,dtype=bool))))
            for name,mask in actions.items():
                mask=mask&active
                hit=mask&y
                live=mask&((hit.cumsum(1)-hit)<cap//5)
                used=5*(live&y).sum(1)
                spend=5*(live&y&keep).sum(1)
                lift=(live*gain).sum(1)
                net=.98*lift-.02*spend-5
                welfare=5*(live&y&keep&urgenthit).sum(1)
                goals=np.zeros(B)
                for i in range(3):
                    cash=np.where(live,y,no)*keep*gifts+5*(live&y&keep)
                    goals+=((cash*(arm==i)).sum(1)>=500)
                assert (used<=cap).all()
                if name not in ('all','none'):assert ((5*(live[:,:360]&y[:,:360]).sum(1))<=cap*.2).all()
                raw.setdefault((cap,name),[]).append(np.array([net,spend,lift,used,welfare,goals]))
                breakdown.append([kind,cap,name,mean(net),mean(spend)])
            checks.append([kind,cap,mean((complete>0).any(1)),mean((complete==60).all(1))])
    final=[]
    for (cap,k),arr in raw.items():
        net,cost,lift,used,welfare,goals=np.hstack(arr)
        other=np.hstack(raw[cap,'random'])[0]
        final.append(dict(cap=cap,policy=k,net=ci(net),paired=ci(net-other),lift=mean(lift),spend=mean(cost),
            unused=mean(cap-used),loss=mean(net<0),staffed=mean(net-30),urgent=mean(welfare),funded=mean(goals)))
    output=dict(worlds=B*len(cases),results=final,byCase=breakdown,coverage=checks)
    assert len(final)==45 and len(breakdown)==540
    Path('v11.json').write_text(json.dumps(output,separators=(',',':'),allow_nan=False))
    print('V11 independent worlds',output['worlds'],'x five preassigned caps, including RM50 fixed voucher pool')
    for r in final:
        if r['cap']==250:print(r['policy'],r['net'],r['spend'],r['loss'],r['urgent'])
challenge11()
