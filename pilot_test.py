from pilot.reconcile import reconcile
from pathlib import Path
from tempfile import TemporaryDirectory
import json
with TemporaryDirectory() as tmp:
    out=Path(tmp)
    cfg=dict(shelter='TEST',campaign='FAKE',consent_ref='TEST',sponsor_terms_ref='TEST',start='2020-01-01',end='2020-01-30',cap_sen=1000)
    gift='TEST,FAKE,MYR,2020-01-10,B1,T1,donor,settled,2000,50,100,50'
    sponsor='TEST,FAKE,MYR,2020-01-12,B1,T2,sponsor,settled,1000,0,0,0'
    credit='TEST,FAKE,MYR,2020-01-13,B1,2800'
    def run(g=gift,b=credit,**change):
        (out/'approval.json').write_text(json.dumps(cfg|change))
        for name,body in [('provider.csv',g+'\n'+sponsor),('shelter.csv',b)]:
            (out/name).write_text((Path('pilot')/name).read_text().strip()+'\n'+body+'\n')
        return reconcile(out)
    result=run()
    assert result['net_sen']==dict(donor=1800,sponsor=1000) and result['verified_revenue'] is None
    assert result["breakdown_sen"]["donor"]==dict(gross_sen=2000,fee_sen=50,refund_sen=100,reversal_sen=50)
    for case in [dict(b=credit.replace('01-13','01-11')),dict(consent_ref='pending'),dict(g=gift.replace('2000,50','2000,1950')),dict(g=gift+'\n'+gift),dict(b=credit+'\n'+credit),dict(b=credit[:-1]+'1'),dict(g=gift.replace('MYR','USD')),dict(g=gift.replace('settled','pending')),dict(consent_ref='PENDING'),dict(cap_sen=999),dict(g=gift.replace('FAKE','OTHER')),dict(b='')]:
        try: run(**case)
        except ValueError: continue
        raise AssertionError('invalid case accepted')
    print('13 synthetic checks passed. No real proceeds.')
