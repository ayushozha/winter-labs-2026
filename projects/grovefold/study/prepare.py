"""Aggregate the public DataSF tree list. No addresses or identifiers are saved."""
import csv
import re
import hashlib
import json
import math
import sys
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
SNAPSHOT_SHA = '9f594f8bab01081e18048abda2e4543f011bc94139f5c1eaaeb18b3bc40ea316'
EXCLUDE = set('Landscape Laurel New Ornamental Other Palm Paved Pavedtemp Planting Potential Private Privet Shrub Stump Tree Pave'.split())
ALIAS = dict(Patanus='Platanus', Plantanus='Platanus', Gingko='Ginkgo', Crateagus='Crataegus',
             Pistachia='Pistacia', Casurina='Casuarina', Angohpora='Angophora')
MIN_COUNT = 25
ORIGIN = (-122.52, 37.70)
DX = 111320 * math.cos(math.radians(37.77))
DY = 111000
STEP = 300


def genus(label):
    parts = (label or '').split('::', 1)[0].strip().split()
    if not parts or not re.fullmatch('[a-zA-Z]{3,}', parts[0]):
        return None
    first = parts[0].capitalize()
    return None if first in EXCLUDE else ALIAS.get(first, first)


def grid(longitude, latitude):
    if not (-122.52 <= longitude <= -122.345 and 37.70 <= latitude <= 37.835):
        return None
    return math.floor((longitude - ORIGIN[0])*DX/STEP), math.floor((latitude - ORIGIN[1])*DY/STEP)


def prepare(path):
    digest = hashlib.sha256(Path(path).read_bytes()).hexdigest()
    site = defaultdict(Counter)
    curb = Counter()
    log = Counter()
    dates = Counter()
    seen = set()
    positions = set()
    with open(path, encoding='utf-8-sig', newline='') as source:
        for r in csv.DictReader(source):
            key = r['treeid']
            if not key or key in seen:
                raise ValueError('A non-empty unique tree id is required for every row')
            seen.add(key)
            log['rows'] += 1
            if r.get('data_as_of'):
                dates[r['data_as_of']] += 1
            try:
                coords = float(r['longitude']), float(r['latitude'])
            except (TypeError, ValueError):
                log['missingLocation'] += 1
                continue
            k = grid(*coords)
            if k is None:
                log['outside'] += 1
                continue
            g = genus(r['species'])
            if g is None:
                log['noGenus'] += 1
                continue
            site[k][g] += 1
            curb[k] += (r['siteinfo'] or '').startswith('Sidewalk: Curb side')
            positions.add(coords)
    cells = []
    for (x, y), counts in sorted(site.items()):
        total = counts.total()
        log['locatedWithLabel'] += total
        if total < MIN_COUNT:
            log['sparseSites'] += total
            log['sparseCells'] += 1
            continue
        log['retained'] += total
        cells.append([x, y, curb[x, y], dict(sorted(counts.items()))])
    log['excessAtSharedLocation'] = log['locatedWithLabel'] - len(positions)
    log['cells'] = len(cells)
    assert log['rows'] == sum(log[k] for k in ('missingLocation', 'outside', 'noGenus', 'sparseSites', 'retained'))
    return dict(source='DataSF tkzw-k3nq', sha256=digest, audit=dict(log), origin=ORIGIN,
                dates=[min(dates), max(dates)], meters=[DX, DY], step=STEP, cells=cells)


def write(data, path):
    path.write_text(json.dumps(data, separators=(',', ':'), sort_keys=True) + '\n', encoding='utf-8')


if __name__ == '__main__':
    data = prepare(sys.argv[1])
    if data['sha256'] != SNAPSHOT_SHA and '--new-snapshot' not in sys.argv:
        sys.exit('Source changed. Review first, then explicitly use --new-snapshot for a new study.')
    write(data, HERE/'grid.json')
    print(data['audit'], data['dates'])
