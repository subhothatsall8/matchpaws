"""Rebuild outreach.py counts locally from the pinned trial. No raw data output."""
from collections import defaultdict
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from random import Random
import sys
from urllib.request import urlopen
import pandas as pd
from process_real import DIGEST, URL
from outreach import OUTREACH_COUNTS, audit_outreach


def rebuild_outreach(raw):
    if sha256(raw).hexdigest() != DIGEST:
        raise ValueError('Unexpected source data version')
    df = pd.read_stata(BytesIO(raw), columns=['control','freq','MRM2','dormant','gave'],
                       convert_categoricals=False)
    s = df[df.control==1]
    assert len(s)==16687 and not s.isna().any().any()
    assert (s.MRM2.ge(8)==s.dormant).all() and (s.freq>=1).all()
    assert s.gave.isin([0,1]).all() and s.dormant.isin([0,1]).all()
    observations = list(zip(s.dormant, s.freq, s.gave))
    Random(90715).shuffle(observations)
    counts = defaultdict(lambda:[0]*4)
    for i,(old,gifts,gave) in enumerate(observations):
        cell = counts[int(old),0 if gifts==1 else 1 if gifts<6 else 2]
        j = 0 if 5*i < 3*len(observations) else 2
        cell[j] += 1
        cell[j+1] += int(gave)
    return [(*key,*values) for key,values in sorted(counts.items())]


if __name__ == '__main__':
    raw = Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else urlopen(URL,timeout=60).read()
    counts = rebuild_outreach(raw)
    assert counts == OUTREACH_COUNTS
    report = audit_outreach(counts)
    assert report['n']==16687 and report['test_n']==6674
    print('PASS: all six response cells match the original control arm.')
