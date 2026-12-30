import csv,json,subprocess,sys
from pathlib import Path
csv.field_size_limit(1024*1024)
with open(sys.argv[1],newline='',encoding='utf-8-sig') as f:
    data=list(csv.DictReader(f))
ids=[x['id'] for x in data]
if sorted(ids)!=[f'scored_{i:04d}' for i in range(1,1001)]: raise ValueError('Expected the 1000 scored IDs')
programs=[json.loads(x['program']) for x in data]
packed=json.loads(subprocess.check_output(['node',str(Path(__file__).with_name('pack.mjs'))],input=json.dumps(programs).encode()))
cells=[json.dumps(p,separators=(',',':')) for p in packed]
assert len(cells)==1000 and max(map(len,cells))<=131072
with open('submission.csv','x',encoding='utf-8',newline='') as f:
    writer=csv.writer(f)
    writer.writerow(['id','program'])
    writer.writerows(zip(ids,cells))
print(sum(map(len,programs))-sum(map(len,packed)),'instructions removed')
