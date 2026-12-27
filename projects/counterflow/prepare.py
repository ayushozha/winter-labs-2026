"""Obtain WDI series from source 2 and recreate the small, inspectable snapshot."""
import argparse
import csv
import io
import json
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

BASE = Path(__file__).resolve().parent
OUTPUT = BASE / 'data' / 'ages.json'
URL = 'https://api.worldbank.org/v2/country/all/indicator/{}?source=2&downloadformat=csv'
CODES = ['SP.POP.'+code for code in ('0014.TO','1564.TO','65UP.TO','TOTL','DPND.YG','DPND.OL','DPND')]
FIRST, LAST = 1995, 2025
YEARS = list(map(str,range(FIRST,LAST+1)))

def csv_rows(archive,prefix):
    names = [n for n in archive.namelist() if n.startswith(prefix)]
    assert len(names)==1 and '_DS2_' in names[0], 'Wrong source. Require WDI (source 2).'
    return io.StringIO(archive.read(names[0]).decode('utf-8-sig'))

def fetch(code,folder):
    if folder:
        raw = (folder/(code+'-wdi.zip')).read_bytes()
    else:
        raw = urlopen(URL.format(code),timeout=90).read()
    with ZipFile(io.BytesIO(raw)) as z:
        meta = list(csv.DictReader(csv_rows(z,'Metadata_Country_')))
        source = csv_rows(z,'API_')
        intro = csv.reader(source)
        assert next(intro)[1]=='World Development Indicators'
        next(intro)
        updated = next(intro)[1]
        next(intro)
        data = list(csv.DictReader(source))
    assert len({d['Country Code'] for d in data})==len(data)
    valid = {d['Country Code']:d['Region'].strip() for d in meta if d['Region'].strip()}
    result = {}
    for d in data:
        iso = d['Country Code']
        if iso not in valid:continue
        assert d['Indicator Code']==code
        assert all(d[y].strip() for y in YEARS), (iso,code,'incomplete series')
        convert = int if code in CODES[:4] else float
        result[iso] = (d['Country Name'],valid[iso],[convert(d[y]) for y in YEARS])
    assert result.keys()==valid.keys()
    print(code,updated,len(result),'economies')
    return updated,result

def prepare(folder):
    tables = [fetch(code,folder) for code in CODES]
    vintage = tables[0][0]
    assert all(t[0]==vintage for t in tables),'Do not combine different releases.'
    sources = [t[1] for t in tables]
    assert all(t.keys()==sources[0].keys() for t in sources)
    records=[]
    max_people,max_ratio=0,0
    for iso in sorted(sources[0]):
        name,region,_ = sources[0][iso]
        assert all(t[iso][:2]==(name,region) for t in sources)
        counts=[]
        for young,adult,older,pop,ry,ro,rt in zip(*(t[iso][2] for t in sources),strict=True):
            assert min(young,adult,older,pop)>0
            max_people=max(max_people,abs(young+adult+older-pop))
            max_ratio=max(max_ratio,abs(100*young/adult-ry),abs(100*older/adult-ro),abs(ry+ro-rt))
            counts.append([young,adult,older,pop])
        records.append(dict(id=iso,name=name,region=region,counts=counts))
    print('Max total population discrepancy',max_people,'people')
    print('Max age ratio discrepancy',max_ratio,'per 100')
    assert max_ratio<1e-8 and max_people<=10,'Source changed. Check discrepancies.'
    dump=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
    meta=dict(first=FIRST,last=LAST,vintage=vintage,fields=CODES[:4])
    return dump(meta)[:-1]+',"economies":[\n'+',\n'.join(map(dump,records))+'\n]}\n'

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--archives',type=Path,help='Optional folder of local <code>-wdi.zip files.')
    parser.add_argument('--output',type=Path,help='Write regenerated snapshot to a new path. Default checks the included copy.')
    opt=parser.parse_args()
    text=prepare(opt.archives)
    if opt.output:
        opt.output.parent.mkdir(parents=True,exist_ok=True)
        with opt.output.open('x',encoding='utf8',newline='') as f:
            f.write(text)
    else:
        assert text==OUTPUT.read_text(encoding='utf8'), 'WDI may have revised its data. Compare the vintages.'
        print('Snapshot verified.')
