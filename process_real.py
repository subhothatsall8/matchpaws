"""Verify offline sufficient statistics against all 50,083 rows. Requires pandas."""
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from urllib.request import urlopen
import sys
import pandas as pd

URL = ('https://raw.githubusercontent.com/benjaminma26/Benjaminwebsite/'
       '25bd3dd65f99f3ae1b0bc6f3268df52d37093d49/blog/project10/'
       'hw2_questions_files/113224-V1/AERtables1-5.dta')
DIGEST = '93ce857827992d17d1057aa9999b1d336197893eb71094bc61206d308a0c42cc'

def aggregate(raw):
    if sha256(raw).hexdigest() != DIGEST:
        raise ValueError('Unexpected archive version. Inspect the source before proceeding.')
    d = pd.read_stata(BytesIO(raw),columns=['treatment','control','ratio','gave','amount'],
                      convert_categoricals=False)
    assert len(d)==50130 and d.isna().all(axis=1).sum()==47
    d = d.dropna(how='all')
    assert len(d)==50083 and not d.isna().any().any()
    assert d.ratio.isin([0,1,2,3]).all()
    assert (d.treatment == (d.ratio>0).astype(int)).all()
    assert (d.control + d.treatment == 1).all()
    assert (d.amount >= 0).all() and (d.gave == (d.amount>0).astype(int)).all()
    totals = []
    for _, rows in d.groupby('ratio',sort=True):
        cents = rows.amount.astype(float)*100
        assert (cents-cents.round()).abs().max() < .001
        cents = cents.round().astype('int64')
        totals.append((len(rows), int(rows.gave.sum()), int(cents.sum()), int((cents**2).sum())))
    return totals

if __name__ == '__main__':
    data = Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else urlopen(URL, timeout=60).read()
    observed = aggregate(data)
    print(observed)
    from real import TRIAL_TOTALS, benchmark, trial_report
    assert observed == TRIAL_TOTALS and benchmark(observed)==trial_report
    print('PASS: raw trial, counts, donation cents and squared cents match offline report.')

