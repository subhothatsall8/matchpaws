"""Matching offers in a US direct-mail RCT. This is a benchmark, not a pet forecast.
Dean Karlan and John A. List (2007), https://doi.org/10.3886/E113224V1
Data copyright 2007 American Economic Association. Adapted as group totals.
CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ . No endorsement implied.
"""
import json
from math import hypot, sqrt
from pathlib import Path

# From AERtables1-5.dta, no donor records. Rows ordered 0:1, 1:1, 2:1, 3:1.
# Fields: mailed, gave, sum of cents, sum of squared cents.
TRIAL_TOTALS = [
    (16687, 298, 1357100, 11265770000),
    (11133, 231, 1042800, 9809280000),
    (11134, 252, 1142500, 9877730000),
    (11129, 253, 1043670, 7454436900),
]
Z95 = 1.959963984540054

def rate_limits(row):
    """Wilson score interval for one response proportion."""
    n, gifts, *_ = row
    p = gifts/n
    center = p + Z95**2/(2*n)
    half = Z95 * sqrt(p*(1-p)/n + Z95**2/(4*n*n))
    return ((center-half)/(1+Z95**2/n), (center+half)/(1+Z95**2/n))

def arm(row):
    n, gifts, cents, _ = row
    return dict(n=n, gifts=gifts, rate=gifts/n, usd_per_letter=cents/(100*n))

def mean_variance(row):
    n, _, cents, squares = row
    return (squares-cents**2/n)/(n*(n-1)*10000)

def contrast(row, baseline):
    # Newcombe's hybrid score CI for two independent proportions (method 10).
    out = arm(row)
    p, q = out['rate'], arm(baseline)['rate']
    lo1, hi1 = rate_limits(row)
    lo0, hi0 = rate_limits(baseline)
    delta = p-q
    amount = out['usd_per_letter'] - arm(baseline)['usd_per_letter']
    margin = Z95 * sqrt(mean_variance(row) + mean_variance(baseline))
    out.update(lift_pp=100*delta,
               ci_pp=[100*(delta-hypot(p-lo1,hi0-q)),100*(delta+hypot(hi1-p,q-lo0))],
               extra_per_1000=1000*delta, usd_delta=amount,
               usd_ci=[amount-margin,amount+margin])
    return out

def benchmark(totals):
    control = totals[0]
    pooled = tuple(map(sum,zip(*totals[1:])))
    assert control[0]+pooled[0]==50083 and control[1]+pooled[1]==1034
    return dict(title='Karlan & List (2007) | US charity mail experiment',
                source='https://doi.org/10.3886/E113224V1',
                license='Data copyright 2007 American Economic Association, CC BY 4.0. Aggregated by MatchPaws.',
                control=arm(control), match=arm(pooled), one_to_one=contrast(totals[1],control),
                two_to_one=contrast(totals[2],control), three_to_one=contrast(totals[3],control),
                **{k:v for k,v in contrast(pooled,control).items() if k not in arm(pooled)})

trial_report = benchmark(TRIAL_TOTALS)
assert trial_report['ci_pp'][0] > 0
assert trial_report['one_to_one']['ci_pp'][0] < 0 < trial_report['one_to_one']['ci_pp'][1]
Path('real.json').write_text(json.dumps(trial_report, indent=2),encoding='utf-8')
print('50,083 US recipients. Any match vs control and 1:1 vs control, respectively:')
for result in (trial_report, trial_report['one_to_one']):
    print('Lift (pp), 95% score interval:',round(result['lift_pp'],4),[round(x,4) for x in result['ci_pp']])
    print('USD per letter difference, approximate 95% interval:',round(result['usd_delta'],4),[round(x,4) for x in result['usd_ci']])
