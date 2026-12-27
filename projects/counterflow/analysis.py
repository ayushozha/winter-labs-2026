"""Independent calculations for the poster. Uses only Python's standard library."""
import csv
from fractions import Fraction
from pathlib import Path
import argparse,json

DATA=Path(__file__).resolve().parent/'data'/'ages.json'

def calc(rows,first,last,minimum=1_000_000,limit=2):
    out=[]
    for row in rows:
        a,b=(row['counts'][y-1995] for y in (first,last))
        if a[3]<minimum or b[3]<minimum:continue
        change=lambda i: Fraction(100*b[i],b[1])-Fraction(100*a[i],a[1])
        child,older=change(0),change(2)
        both=child+older
        offset=(abs(child)+abs(older)-abs(both))/2
        flat=abs(both)<=limit
        out.append(dict(iso=row['id'],year_a=first,year_b=last,name=row['name'],child=float(child),older=float(older),
                        combined=float(both),offset=float(offset),near=flat,aging=flat and child<=-5 and older>=5))
    return sorted(out,key=lambda r:(-r['offset'],r['iso']))

def summarize(rows,start,end,floor=1_000_000,tol=2):
    result=calc(rows,start,end,floor,tol)
    close=[r for r in result if r['near']]
    shift=[r for r in result if r['aging']]
    print(start,end,floor,tol,len(result),len(close),len(shift),' '.join(r['iso'] for r in shift))
    return result

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--csv',type=Path,help='Optional full-precision comparison CSV')
    args=parser.parse_args()
    source=json.loads(DATA.read_text(encoding='utf-8'))
    rows=source['economies']
    assert len(rows)==217 and source['vintage']=='2026-12-16'
    main=summarize(rows,2000,2025)
    assert len(main)==154
    assert [r['iso'] for r in main if r['aging']]==['THA','TTO','SGP','PRK','NOR']
    assert len([r for r in main if r['near']])==6
    for r in main:
        if r['near']:
            print(r['iso'],r['name'],*[round(r[k],4) for k in ('child','older','combined','offset')])
    for tol in (1,3):summarize(rows,2000,2025,tol=tol)
    for start,end in [(2000,2023),(1995,2020),(2005,2025)]:summarize(rows,start,end)
    summarize(rows,2000,2025,floor=0)
    profile=next(x for x in rows if x['id']=='THA')['counts']
    series=[(100*(p[0]+p[2])/p[1],year) for year,p in enumerate(profile,1995) if year>=2000]
    print('Thailand trough',min(series))
    print('Thailand endpoints',profile[5],profile[-1])
    print('Thailand counts change',*[b-a for a,b in zip(profile[5],profile[-1])])
    if args.csv:
        with args.csv.open('w',encoding='utf-8',newline='') as file:
            writer=csv.DictWriter(file,fieldnames=list(main[0]))
            writer.writeheader()
            writer.writerows(main)

if __name__=='__main__':
    main()
