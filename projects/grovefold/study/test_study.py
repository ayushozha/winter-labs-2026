"""Small checks of the research method, fit isolation and delivered statistics."""
import json
import unittest
from collections import Counter
import numpy as np
from prepare import HERE, grid, genus
from experiment import BUDGETS, METHODS, N_FOLDS, REPEATS, match, split, surveys, data, predict


class TestStudy(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.input = json.loads((HERE/'grid.json').read_text())
        cls.built = json.loads((HERE.parent/'results.json').read_text())
        cls.cells = cls.input['cells']
        cls.xs = [row[0] for row in cls.cells]

    def test_clean(self):
        self.assertEqual(genus("Gingko biloba :: common"), "Ginkgo")
        self.assertEqual(genus("patanus racemosa :: Sycamore"), "Platanus")
        for name in ["", "Tree(s) ::", "Planting Site", "New Tree", "Paved", ":: Unknown"]:
            self.assertIsNone(genus(name))
        self.assertIsNone(grid(-123, 37.77))
        self.assertIsNone(grid(float("nan"), 37.77))
        self.assertEqual(grid(-122.52, 37.70), (0, 0))

    def test_inventory(self):
        a = self.input['audit']
        self.assertEqual(a['rows'], sum(a.get(k, 0) for k in ['missingLocation','outside','noGenus','retained','sparseSites']))
        self.assertEqual(a['retained'], sum(sum(r[3].values()) for r in self.cells))
        self.assertEqual(len(self.cells), len({(x, y) for x, y, *_ in self.cells}))
        self.assertTrue(all(0 <= r[2] <= sum(r[3].values()) and sum(r[3].values()) >= 25 for r in self.cells))

    def test_pair_statistic(self):
        self.assertEqual(match([10]), 1)
        self.assertEqual(match([1, 1]), 0)
        self.assertEqual(match([2, 2, 1]), .2)
        with self.assertRaises(ValueError):
            match([1])

    def test_no_replacement(self):
        for cell, draws in zip(self.cells, surveys(self.cells)):
            self.assertEqual(len(draws), REPEATS)
            self.assertTrue(all(len(d) == max(BUDGETS) and Counter(d) <= Counter(cell[3]) for d in draws))

    def test_columns(self):
        folds = split(self.xs)
        self.assertEqual(set(folds), set(range(N_FOLDS)))
        self.assertEqual(list(folds), sorted(folds))
        for x in set(self.xs):
            self.assertEqual(len(set(folds[np.array(self.xs) == x])), 1)

    def test_holdout(self):
        # Poison only test labels and ensure estimates in that band cannot change.
        cells = self.cells[::16]
        X = data(cells, list(surveys(cells)), BUDGETS[0])
        y = np.repeat([match(r[3].values()) for r in cells], REPEATS)
        folds = split(self.xs[::16]).repeat(REPEATS)
        a = predict(X, y, folds)
        y[folds == 2] = .95
        b = predict(X, y, folds)
        np.testing.assert_allclose(a[folds == 2], b[folds == 2])

    def test_shipped_metrics(self):
        for b in map(str, BUDGETS):
            saved = self.built["metrics"][b]
            err = np.asarray([r['runs'][b]['avg'] for r in self.built["cells"]])
            self.assertEqual(err.shape, (len(self.cells), len(METHODS)))
            np.testing.assert_allclose(err.mean(axis=0), saved['mae'], atol=.000001)
            for c in self.built['cells']:
                self.assertAlmostEqual(match(Counter(c['draws'][:int(b)]).values()), c['runs'][b]['first'][0], 5)


if __name__ == '__main__':
    unittest.main()
