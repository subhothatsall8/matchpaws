"""Offline comparison only. Never authenticates a statement or verifies revenue."""
import csv, json, re, sys
from pathlib import Path
from datetime import date
from hashlib import sha256
from io import StringIO

def reconcile(folder):
    hashes={}
    def read(name):
        data=(folder/name).read_bytes()
        hashes[name]=sha256(data).hexdigest()
        return data.decode('utf-8-sig')
    def require(ok,reason):
        if not ok:
            raise ValueError(reason)
    cfg=json.loads(read('approval.json'))
    ident=lambda x: isinstance(x,str) and re.fullmatch(r'[A-Za-z0-9_-]{2,80}',x)
    for key in ['shelter','campaign','consent_ref','sponsor_terms_ref']:
        require(ident(cfg[key]) and cfg[key].upper()!='PENDING','Missing approval reference')
    start,end=date.fromisoformat(cfg['start']),date.fromisoformat(cfg['end'])
    require(start<=end<=date.today(),'Close the reporting period before reviewing')
    cap=cfg['cap_sen']
    require(type(cap)==int and cap>=0,'Invalid sponsor cap')
    def rows(file,fields):
        reader=csv.DictReader(StringIO(read(file)))
        require(reader.fieldnames==fields.split(),'Unexpected columns in '+file)
        seen=set()
        for n,r in enumerate(reader,2):
            reason=f'{file} row {n} invalid'
            require(None not in r and all(r.values()),reason)
            require(r['currency']=='MYR' and r['shelter']==cfg['shelter'] and r['campaign']==cfg['campaign'],reason)
            require(start<=date.fromisoformat(r['date'])<=end and ident(r['batch']),reason)
            for key in fields.split():
                if key.endswith('_sen'):
                    require(re.fullmatch('[0-9]{1,12}',r[key]),reason)
                    r[key]=int(r[key])
            key=r.get('event',r['batch'])
            require(ident(key) and key not in seen,reason+' or duplicate')
            seen.add(key)
            yield r
    amounts={'donor':0,'sponsor':0}
    ledger={}
    latest={}
    breakdown={kind:dict.fromkeys(('gross_sen','fee_sen','refund_sen','reversal_sen'),0) for kind in amounts}
    for r in rows('provider.csv','shelter campaign currency date batch event kind status gross_sen fee_sen refund_sen reversal_sen'):
        require(r['status']=='settled' and r['kind'] in amounts,'Unsettled or unknown event')
        require(r['gross_sen']>0 and r['refund_sen']+r['reversal_sen']<=r['gross_sen'],'Invalid event amounts')
        net=r['gross_sen']-r['refund_sen']-r['reversal_sen']-r['fee_sen']
        require(net>=0,'Negative transaction requires manual review')
        batch=r['batch']
        latest[batch]=max(latest.get(batch,date.min),date.fromisoformat(r['date']))
        for field in breakdown[r['kind']]:
            breakdown[r['kind']][field]+=r[field]
        amounts[r['kind']]+=net
        ledger[r['batch']]=ledger.get(r['batch'],0)+net
    bank={}
    for r in rows('shelter.csv','shelter campaign currency date batch credit_sen'):
        batch=r['batch']
        require(batch in latest and date.fromisoformat(r['date'])>=latest[batch],'Review payout chronology')
        bank[batch]=r['credit_sen']
    require(ledger and ledger==bank,'Missing or unmatched payout batches')
    require(0<=amounts['sponsor']<=min(cap,amounts['donor']),'Check 1:1 terms or cap')
    return dict(status='matched records only - independent review required',verified_revenue=None,
                breakdown_sen=breakdown,net_sen=amounts,total_sen=sum(bank.values()),batches=len(bank),sha256=hashes)

if __name__=='__main__':
    try:
        print(json.dumps(reconcile(Path(sys.argv[1])),indent=2))
    except (ValueError,KeyError,TypeError,IndexError,OSError,csv.Error):
        sys.exit('Review blocked. Check approval, currency, dates, settlement, duplicates, fees and bank totals. No verified revenue.')
