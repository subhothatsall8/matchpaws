"""Long-stay benchmark and browser lookup. Python standard library, CPU, offline.
Source: PetFinder.my Adoption Prediction, via the AI Fur Good competition input.
https://www.kaggle.com/competitions/petfinder-adoption-prediction/data
AdoptionSpeed 4 means no recorded adoption after 100 days. Historical listings
are not a measured cost, a donation propensity, or a current shelter census.
"""
def pet_benchmark():
    import csv, json, os, random
    from pathlib import Path
    from collections import defaultdict, Counter
    explicit = os.environ.get('MP_PET_CSV')
    base=Path('/kaggle/input')
    suffix='petfinder-adoption-prediction/train/train.csv'
    # Avoid a recursive scan of the image mounts.
    paths=[Path(explicit)] if explicit else [
        f for prefix in ('','*/','*/*/','*/*/*/') for f in base.glob(prefix+suffix)]
    if len(paths) != 1 or not paths[0].is_file():
        raise FileNotFoundError('Attach petfinder-ai-fur-good or set MP_PET_CSV to its adoption train.csv')
    cuts = [2, 5, 11, 35, 255]
    # A group listing has a different endpoint. Exclude it before fitting.
    rows = defaultdict(list)
    total = 0
    with paths[0].open(encoding='utf-8-sig', newline='') as stream:
        for r in csv.DictReader(stream):
            total += 1
            if int(r['Quantity']) != 1:
                continue
            age = int(r['Age'])
            speed = int(r['AdoptionSpeed'])
            assert r['RescuerID'] and 0 <= age <= 255 and 0 <= speed <= 4
            species = {'1':'dog','2':'cat'}[r['Type']]
            band = next(i for i, cap in enumerate(cuts) if age <= cap)
            rows[r['RescuerID']].append((species, band, int(speed == 4)))
    groups = sorted(rows)
    n = sum(map(len, rows.values()))
    assert total == 14993 and n == 11565 and len(groups) == 4305

    def fit(ids):
        sums = defaultdict(lambda:[0,0])
        for g in ids:
            for species, band, y in rows[g]:
                for key in ('all', band, (species,band)):
                    sums[key][0] += y
                    sums[key][1] += 1
        a,b = sums['all']
        prior = a/b
        # Fixed strength, estimated training-fold prior. No outcome-based bin search.
        return {k:(a+30*prior)/(b+30) for k,(a,b) in sums.items()}

    # Fold assignment uses only group sizes and a seeded tie break.
    rng = random.Random(1307)
    rng.shuffle(groups)
    folds = [[] for _ in range(5)]
    sizes = [0]*5
    for g in sorted(groups, key=lambda g:-len(rows[g])):
        k = sizes.index(min(sizes))
        folds[k].append(g)
        sizes[k] += len(rows[g])
    oof = {}
    for test in folds:
        train = sorted(set(groups)-set(test))
        assert set(train).isdisjoint(test)
        est = fit(train)
        for g in test:
            oof[g] = [(s, y, est[s,b], est[b], est['all']) for s,b,y in rows[g]]
    predictions = [r for g in groups for r in oof[g]]
    assert len(predictions) == n

    def auc(counts):
        # Tie-corrected positive vs negative concordance.
        wins = positives = negatives = 0
        for score,(neg,pos) in sorted(counts.items()):
            wins += pos*(negatives + neg/2)
            positives += pos
            negatives += neg
        return wins/(positives*negatives)

    def metrics(sample, column):
        buckets = defaultdict(lambda:[0,0])
        for row in sample:
            buckets[row[column]][row[1]] += 1
        return {'auc':round(auc(buckets),6),
                'brier':round(sum((row[column]-row[1])**2 for row in sample)/len(sample),6),
                'n':len(sample), 'observed':round(sum(r[1] for r in sample)/len(sample),6),
                'predicted':round(sum(r[column] for r in sample)/len(sample),6)}

    full = metrics(predictions,2)
    age = metrics(predictions,3)
    prior = metrics(predictions,4)
    # Resample whole rescuer accounts. This percentile interval conditions on
    # the five fitted models. It omits retraining and geographic drift.
    compressed = [list(Counter((r[2],r[1]) for r in oof[g]).items()) for g in groups]
    rng = random.Random(9701)
    draws = []
    for _ in range(400):
        buckets = defaultdict(lambda:[0,0])
        for batch in rng.choices(compressed,k=len(groups)):
            for (p,y),count in batch:
                buckets[p][y] += count
        draws.append(auc(buckets))
    draws.sort()
    final = fit(groups)
    table = {s:[round(final[s,b],8) for b in range(len(cuts))] for s in ('dog','cat')}
    assert all(0<p<1 for arr in table.values() for p in arr)
    report = dict(n=n, groups=len(groups), age_max=cuts, table=table, baseline=full['observed'],
                  auc=full['auc'], auc_ci=[round(draws[i],6) for i in (9,389)],
                  age_auc=age['auc'], brier=full['brier'], age_brier=age['brier'],
                  prior_brier=prior['brier'], fold_sizes=sizes,
                  species={s:metrics([r for r in predictions if r[0]==s],2) for s in table})
    print('PetFinder.my single pets / total', n, '/',total)
    print('OOF age only',age,'OOF age + species',full)
    print('Rescuer bootstrap 95% AUC interval',report['auc_ci'],'Constant training-fold Brier',prior['brier'])
    print('Check mean forecasts against observations by species', report['species'])
    print('Deployment table refit on all eligible listings',table)
    Path('pet.json').write_text(json.dumps(report,indent=2),encoding='utf-8')

pet_benchmark()
