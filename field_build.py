"""Recreate public field.py counts from the pinned AEA file. python field_build.py [AERtables1-5.dta]
Uses the sibling process_real.py mirror, digest and core trial checks. No row data is saved.
License in the same archive as the pinned file (LICENSE.txt), data CC BY 4.0.
"""
import sys
from io import BytesIO
from pathlib import Path
from random import Random
from urllib.request import urlopen
import pandas as pd
from process_real import URL, aggregate

def build_field(raw):
    totals = aggregate(raw)
    d = pd.read_stata(BytesIO(raw), columns=['ratio','amount','gave','MRM2'], convert_categoricals=False)
    d = d[d.ratio.isin([0,1])].copy()
    assert len(d)==27820 and d.MRM2.between(0,100).all()
    # Split once at the recipient level. Neither segmentation nor the split uses outcomes.
    d['segment']=pd.cut(d.MRM2, [-1,6,12,24,100], labels=['0-6','7-12','13-24','25+'])
    split=['train']*(len(d)*3//5) + ['test']*(len(d)-len(d)*3//5)
    Random(20261228).shuffle(split)
    d['split']=split
    rows=[]
    for (band,split,ratio),s in d.groupby(['segment','split','ratio'], observed=True, sort=True):
        cents=(100*s.amount.astype(float)).round().astype('int64')
        assert len(s)>=500
        rows.append((str(band),str(split),int(ratio),len(s),int(s.gave.sum()),int(cents.sum()),int((cents**2).sum())))
    for arm in range(2):
        assert tuple(map(sum,zip(*(row[3:] for row in rows if row[2]==arm))))==totals[arm]
    assert len(rows)==16
    return rows

if __name__=='__main__':
    raw=Path(sys.argv[1]).read_bytes() if len(sys.argv)>1 else urlopen(URL,timeout=60).read()
    rows=build_field(raw)
    if '--print-rows' in sys.argv[2:]:
        print('FIELD_ROWS = [')
        for row in rows:
            print('   ',repr(row)+',')
        print(']')
    else:
        from field import FIELD_ROWS
        assert rows==FIELD_ROWS
        print('PASS. 16 aggregate cells match the pinned trial data, including cents and squared cents.')
