"""Sparse tree survey benchmark. All fitting happens inside the spatial split."""
from collections import Counter
import json
from pathlib import Path
import numpy as np
from sklearn.ensemble import ExtraTreesRegressor
from prepare import HERE, write

SEED = 274
REPEATS = 16
BUDGETS = (5, 10, 15)
N_FOLDS = 5
METHODS = ['sample', 'pooled', 'forest', 'spatial']


def match(counts):
    n = sum(counts)
    if n < 2 or min(counts) < 0:
        raise ValueError('Need nonnegative counts with at least two records')
    return sum(v*(v-1) for v in counts)/(n*(n-1))


def split(xs):
    """Hold back entire grid columns, west to east, with an approximately equal number of cells."""
    unique, counts = np.unique(xs, return_counts=True)
    cuts = (np.cumsum(counts) - counts/2) / sum(counts)
    return np.asarray([int(np.floor(cuts[np.searchsorted(unique, v)]*N_FOLDS)) for v in xs])


def surveys(cells):
    rng = np.random.default_rng(SEED)
    for x, y, curb, species in cells:
        population = np.repeat(list(species), list(species.values()))
        rows = [rng.choice(population, size=max(BUDGETS), replace=False).tolist() for _ in range(REPEATS)]
        yield rows


def data(cells, samples, budget):
    a = []
    for (x, y, curb, counts), draws in zip(cells, samples):
        n = sum(counts.values())
        for draw in draws:
            vals = Counter(draw[:budget]).values()
            a.append([match(vals), len(vals), max(vals)/budget, n, curb/n, x, y])
    return np.asarray(a)


def predict(X, y, folds):
    """Compare direct observation, shrinkage, a nonspatial forest and a spatial forest."""
    estimates = np.zeros((len(y), len(METHODS)))
    estimates[:, 0] = X[:, 0]
    for hold in range(N_FOLDS):
        test = folds == hold
        train = ~test
        assert train.any() and test.any()
        target = y[train]
        mu = target.mean()
        noise = np.mean((X[train, 0] - target)**2)
        weight = target.var() / max(1e-12, target.var() + noise)
        estimates[test, 1] = mu + weight * (X[test, 0] - mu)
        for m, width in [(2, 5), (3, 7)]:
            model = ExtraTreesRegressor(n_estimators=56, min_samples_leaf=24, n_jobs=1, random_state=SEED)
            model.fit(X[train, :width], target)
            estimates[test, m] = model.predict(X[test, :width])
    assert np.isfinite(estimates).all() and estimates.min() >= 0 and estimates.max() <= 1
    return estimates


def benchmark(content, verbose=False):
    cells = content['cells']
    n = len(cells)
    folds = split([c[0] for c in cells])
    samples = list(surveys(cells))
    truth = np.array([match(row[3].values()) for row in cells])
    origin = content['origin']
    table = []
    for i, (x, y, curb, counts) in enumerate(cells):
        center = [round(origin[k]+(j+.5)*content['step']/content['meters'][k], 5) for k,j in enumerate((x,y))]
        table.append(dict(x=x, y=y, center=center, fold=int(folds[i])+1, n=sum(counts.values()),
                          curb=curb, truth=round(float(truth[i]), 6), draws=samples[i][0],
                          genera=len(counts), top=Counter(counts).most_common(3), runs={}))
    results = {}
    for b in BUDGETS:
        X = data(cells, samples, b)
        pred = predict(X, truth.repeat(REPEATS), folds.repeat(REPEATS)).reshape(n, REPEATS, -1)
        error = np.abs(pred - truth[:, None, None])
        mae = error.mean(axis=(0, 1))
        bands = [error[folds == f].mean(axis=(0,1)).round(7).tolist() for f in range(N_FOLDS)]
        large = (error >= .10).mean(axis=(0,1))
        results[b] = dict(mae=mae.round(7).tolist(), bands=bands, large=large.round(7).tolist())
        if verbose:
            print(str(b).rjust(2), 'trees |', '   '.join(f'{m} {100*v:.2f}' for m, v in zip(METHODS, mae)))
        for i, entry in enumerate(table):
            entry['runs'][b] = dict(first=pred[i, 0].round(6).tolist(),
                                   avg=error[i].mean(axis=0).round(6).tolist(),
                                   spread=pred[i].std(axis=0).round(6).tolist())
    return dict(audit=content['audit'], dates=content['dates'], seed=SEED, repeats=REPEATS, methods=METHODS,
                cells=table, metrics=results)


if __name__ == '__main__':
    raw = json.loads((HERE/'grid.json').read_text())
    output = benchmark(raw, verbose=True)
    write(output, HERE.parent/'results.json')
    print(output['metrics'][5])
