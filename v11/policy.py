import numpy as np
from scipy.stats import hypergeom
def priority11(n,a,b,risk,urgent):
    p=(1+a)/(n+10); q=(1+b)/(n+10)
    lift=q-p
    sd=np.sqrt((p*(1-p)+q*(1-q))/(n+11))
    protected=(n>=20)&(hypergeom.sf(b-1,2*np.maximum(n,1),a+b,np.maximum(n,1))<=.05/9)&(lift-.84*sd>.005)
    return dict(funds=lift,efficient=lift/q,protected=protected*(lift-.84*sd)/q,
                balanced=(lift-.65*sd)/np.sqrt(q),
                welfare=(lift-.65*sd)/np.sqrt(q)*(1+risk+urgent))
def select11(values):
    return np.where(values.max(axis=1)>0,values.argmax(axis=1),-1)
