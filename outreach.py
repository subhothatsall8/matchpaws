"""Outreach under no matching. Historical US responses, not incremental gifts.

Adapted from Karlan & List (2007), American Economic Association, CC BY 4.0.
https://doi.org/10.3886/E113224V1 · https://creativecommons.org/licenses/by/4.0/
The same study's control arm overlaps the matching evaluation. These are not
independent datasets. No inference about Malaysian shelter donors is implied.
"""
import json
from collections import defaultdict

# outreach_build.py can independently regenerate these sufficient statistics.
# Last donation at least 8 months ago, gift-count band, training n and gifts,
# held-out n and gifts. Split on shuffled control row positions before fitting.
OUTREACH_COUNTS = [
    (0, 0, 814, 6, 530, 8),
    (0, 1, 1423, 39, 973, 19),
    (0, 2, 2547, 83, 1674, 68),
    (1, 0, 1527, 11, 1068, 3),
    (1, 1, 1941, 13, 1259, 12),
    (1, 2, 1761, 23, 1170, 13),
]


def audit_outreach(rows):
    """Historical response at fixed capacity. Random tie breaks in expectation."""
    assert len(rows) == 6 and len({r[:2] for r in rows}) == 6
    assert all(0 <= a <= n and 0 <= b <= m and min(n,m)>0 for _,_,n,a,m,b in rows)
    train_n, train_y, test_n, test_y = (sum(r[j] for r in rows) for j in range(2,6))
    assert (train_n + test_n, train_y + test_y) == (16687,298)
    capacity = test_n // 5
    # Smooth to the training base rate with fixed prior weight 50.
    base = train_y / train_n
    def predict(row):
        return (row[3] + 50*base) / (row[2]+50)

    def performance(key):
        # All holdout recipients received the same no-match solicitation.
        # All comparisons use the same cap. No treatment effect is estimated.
        counts = defaultdict(lambda: [0,0])
        for r in rows:
            b = counts[key(r)]
            b[0] += r[4]
            b[1] += r[5]
        hit = concordant = above = 0
        left = capacity
        for _, (n,yes) in sorted(counts.items(), reverse=True):
            count = min(left,n)
            hit += count * yes / n
            left -= count
            concordant += (above + yes/2) * (n-yes)
            above += yes
        assert left == 0
        return hit / capacity, concordant / (test_y*(test_n-test_y))

    top_rate,auc = performance(predict)
    random_rate,random_auc = performance(lambda r: 0)
    assert abs(random_auc - .5) < 1e-12
    assert abs(random_rate - test_y/test_n) < 1e-12
    def brier(key):
        return sum(b*(1-key(r))**2+(m-b)*key(r)**2
                   for r in rows for m,b in [r[4:]]) / test_n
    ranked = sorted(rows,key=predict,reverse=True)
    return dict(n=train_n+test_n,train_n=train_n,test_n=test_n,test_gifts=test_y,
                budget=capacity,top_rate=top_rate,random_rate=random_rate,
                recent_rate=performance(lambda r: -r[0])[0],
                frequency_rate=performance(lambda r: r[1])[0],
                auc=auc,brier=brier(predict),base_brier=brier(lambda r:base),
                cells=[dict(dormant=r[0],group=['1','2–5','6+'][r[1]],
                            rate=predict(r),n=r[2],test_n=r[4],
                            observed=r[5]/r[4]) for r in ranked],
                source='https://doi.org/10.3886/E113224V1',
                license='Adapted from Karlan & List, American Economic Association (2007), CC BY 4.0')


if __name__ == '__main__':
    outreach_report = audit_outreach(OUTREACH_COUNTS)
    with open('outreach.json','w',encoding='utf-8') as outreach_file:
        json.dump(outreach_report,outreach_file,indent=2,allow_nan=False)
    print('No-match mail response. Historical US control arm. Ties averaged at the top 20% cutoff.')
    print({k:v for k,v in outreach_report.items() if k != 'cells'})
