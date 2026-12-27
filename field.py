"""Can a recency-only matching rule generalize? US charity letters, 1:1 versus no offer.

Karlan and List (2007), doi:10.1257/aer.97.5.1774, Table 1.
Adapted from https://doi.org/10.3886/E113224V1 (AERtables1-5.dta).
Data copyright 2007 American Economic Association, CC BY 4.0
https://creativecommons.org/licenses/by/4.0/ . No endorsement implied.

MRM2 is the number of months since the last gift, measured before mailing.
Only the 0 and 1 match-ratio groups enter this exploratory comparison. No names,
identifiers or individual gifts are needed. field_build.py reproduces these totals
from the pinned file. Columns are months, partition, offer, number mailed,
number giving, sum of donor cents, sum of squared donor cents.
"""
import json
import math
from pathlib import Path

FIELD_ROWS = [
    ('0-6', 'test', 0, 2880, 77, 315500, 2675630000),
    ('0-6', 'test', 1, 1803, 43, 158500, 967750000),
    ('0-6', 'train', 0, 4348, 125, 519600, 3719640000),
    ('0-6', 'train', 1, 2925, 96, 419900, 3801970000),
    ('7-12', 'test', 0, 1333, 18, 131500, 1717250000),
    ('7-12', 'test', 1, 921, 22, 166400, 3024560000),
    ('7-12', 'train', 0, 1971, 30, 189500, 1715750000),
    ('7-12', 'train', 1, 1346, 24, 118000, 960500000),
    ('13-24', 'test', 0, 1114, 10, 62500, 590750000),
    ('13-24', 'test', 1, 803, 14, 55500, 278750000),
    ('13-24', 'train', 0, 1722, 20, 87000, 615500000),
    ('13-24', 'train', 1, 1128, 17, 72000, 485000000),
    ('25+', 'test', 0, 1382, 7, 19000, 68500000),
    ('25+', 'test', 1, 892, 7, 23500, 132250000),
    ('25+', 'train', 0, 1937, 11, 32500, 162750000),
    ('25+', 'train', 1, 1315, 8, 29000, 158500000),
]

def field_contrast(delta, variance):
    # Normal approximation for independent arm means. Marginal, not simultaneous.
    half=1.959963984540054*math.sqrt(variance)
    return dict(usd_delta=delta, usd_ci=[delta-half,delta+half])

def field_evaluate(rows):
    def stats(n, gifts, cents, squares):
        assert n>=500 and 0<=gifts<=n and squares*n>=cents**2
        return n,gifts,cents/(100*n),(squares-cents**2/n)/(n*(n-1)*10000)
    table={(k,s,a):stats(*numbers) for k,s,a,*numbers in rows}
    assert len(table)==len(rows)==16
    assert [sum(r[3] for r in rows if r[2]==a) for a in (0,1)]==[16687,11133]
    assert [sum(r[4] for r in rows if r[2]==a) for a in (0,1)]==[298,231]
    bands=['0-6','7-12','13-24','25+']
    def summary(k,s):
        n,g,v,b=table[k,s,0]
        m,h,w,c=table[k,s,1]
        return dict(control_n=n,match_n=m,control_gifts=g,match_gifts=h,
                    control_usd=v,match_usd=w,**field_contrast(w-v,b+c))

    # Freeze the decision before using any holdout outcomes. Stable tie break.
    selected=max(bands,key=lambda k:summary(k,'train')['usd_delta'])
    segments=[dict(key=k,label=k+' months',train=summary(k,'train'),test=summary(k,'test')) for k in bands]
    counts={k:sum(table[k,'test',a][0] for a in [0,1]) for k in bands}
    test_n=sum(counts.values())
    assert test_n==11128
    weights={k:counts[k]/test_n for k in bands}
    share=weights[selected]
    policies={'none':{k:0.0 for k in bands}, 'all':{k:1.0 for k in bands},
              'random':{k:share for k in bands},'targeted':{k:float(k==selected) for k in bands}}
    # Standardize to the holdout recency mix. The control means are shared across
    # policies. Compare the paired contrasts directly, without adding their SEs.
    def compare(p,q):
        diff=var=0.0
        for k in bands:
            weight=weights[k]*(p[k]-q[k])
            diff+=weight*(table[k,'test',1][2]-table[k,'test',0][2])
            var+=weight**2*(table[k,'test',1][3]+table[k,'test',0][3])
        return field_contrast(diff,var)
    base=sum(weights[k]*table[k,'test',0][2] for k in bands)
    reports={}
    for name,p in policies.items():
        c=compare(p,policies['none'])
        reports[name]=dict(usd=base+c['usd_delta'],**c)
    gap=compare(policies['targeted'],policies['random'])
    assert math.isclose(gap['usd_delta'],reports['targeted']['usd']-reports['random']['usd'],abs_tol=1e-10)
    return dict(source='https://doi.org/10.3886/E113224V1',
                license='Data copyright 2007 American Economic Association, CC BY 4.0. Recency aggregates by MatchPaws.',
                n=27820,train_n=27820-test_n,test_n=test_n,segments=segments,
                selected_key=selected,selected_share=share,policies=reports,vs_random=gap,
                units='Donor USD per mailed letter, including zeros and excluding sponsor funds.',
                limits='One exploratory split. Approximate marginal 95% intervals condition on the trained rule and test mix. Sparse gifts and outliers limit precision. Equal offer share does not imply equal spend. No shelter revenue prediction.')

field_report=field_evaluate(FIELD_ROWS)
Path('field.json').write_text(json.dumps(field_report,indent=2,allow_nan=False),encoding='utf-8')
print('US direct mail comparison, 16,692 training and 11,128 test letters. Training pick:',field_report['selected_key'],'months.')
for group in field_report['segments']:
    print(group['label'],'train, test USD per letter lifts:',*[round(group[s]['usd_delta'],4) for s in ('train','test')])
for name,row in field_report['policies'].items():
    print(name,'estimated donor USD per letter on holdout:',round(row['usd'],4))
print('Targeted minus random, USD per letter, estimated difference and approximate 95% interval:',field_report['vs_random'])
print(field_report['limits'])
