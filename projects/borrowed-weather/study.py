"""Reproduce Borrowed Weather. Run from this folder after installing requirements.txt."""
import csv, io, json, hashlib, sys, urllib.request, zipfile
from pathlib import Path
from datetime import datetime, timedelta
import numpy as np
from sklearn.ensemble import HistGradientBoostingRegressor, ExtraTreesRegressor
from threadpoolctl import threadpool_limits

ROOT=Path(__file__).resolve().parent
URL='https://archive.ics.uci.edu/static/public/275/bike+sharing+dataset.zip'
DIGEST='b70182d0d0508e9abbb79306ce5c0cec34869000f8220175ac83d11dbe845401'
DAY=timedelta(days=1)
WEEK=DAY*7
YEAR=datetime(2012,1,1)
labels=['week','plain','lag','observed','swap']
def raw_data(source):
    archive=Path(source).read_bytes() if source else urllib.request.urlopen(URL,timeout=45).read()
    if hashlib.sha256(archive).hexdigest()!=DIGEST:
        raise ValueError('Unexpected archive version')
    data=zipfile.ZipFile(io.BytesIO(archive)).read('hour.csv').decode('utf8')
    rows=list(csv.DictReader(io.StringIO(data)))
    def time(r):
        return datetime.fromisoformat(r['dteday'])+timedelta(hours=int(r['hr']))
    indexed={time(r):r for r in rows}
    assert len(rows)==len(indexed)==17379
    return indexed

def frames(records):
    times=[t for t in sorted(records) if t-DAY in records and t-WEEK in records]
    def weather(r):
        return [float(r[k]) for k in ['temp','atemp','hum','windspeed','weathersit']]
    def count(t):return int(records[t]['cnt'])
    def features(t):
        return [int(records[t][k]) for k in ['hr','weekday','workingday','holiday','mnth']]+[count(t-DAY),count(t-WEEK)]
    X=np.array([features(t) for t in times],float)
    Y=np.array([count(t) for t in times],float)
    old=np.array([weather(records[t-DAY]) for t in times])
    actual=np.array([weather(records[t]) for t in times])
    return np.array(times),Y,[X,np.c_[X,old],np.c_[X,actual]]

def fit_models(times,y,xs,model):
    out=np.full((len(y),len(labels)),np.nan)
    out[:,0]=xs[0][:,6]
    splits=[]
    for m in range(1,13):
        start=datetime(2012,m,1)
        end=datetime(2012,m+1,1) if m<12 else datetime(2013,1,1)
        # Even the first forecast in this month gets a full 24 hour gap.
        train=times<=start-DAY
        test=(times>=start)&(times<end)
        assert times[train].max()<=times[test].min()-DAY
        splits.append(dict(month=m,ntrain=int(train.sum()),ntest=int(test.sum()),
                           last_train=times[train].max().isoformat(),first_test=times[test].min().isoformat()))
        for j,x in enumerate(xs):
            estimator=model()
            estimator.fit(x[train],y[train])
            out[test,j+1]=np.maximum(0,estimator.predict(x[test]))
            if j==2:out[test,4]=np.maximum(0,estimator.predict(xs[1][test]))
        print(m,end=' ',flush=True)
    print()
    assert np.isfinite(out[times>=YEAR]).all()
    return out[times>=YEAR],splits

def counts(errors,days):
    return np.stack([np.bincount(days,v,minlength=366) for v in [np.ones(len(days)),*errors.T]],axis=1)

def paired(daily,block=7):
    rng=np.random.default_rng(260127)
    # Circular moving blocks start at any calendar date including a day with no qualifying hours.
    starts=rng.integers(0,366,(4000,(366+block-1)//block))
    idx=(starts[:,:,None]+np.arange(block))%366
    b=daily[idx.reshape(4000,-1)[:,:366]].sum(axis=1)
    diff=(b[:,3]-b[:,4])/b[:,0]
    return [round(float(v),4) for v in np.quantile(diff,[.025,.975])]

def execute(source=None):
    records=raw_data(source)
    times,y,xs=frames(records)
    with threadpool_limits(limits=2):
        preds,splits=fit_models(times,y,xs,lambda:HistGradientBoostingRegressor(
            max_iter=120,max_leaf_nodes=24,min_samples_leaf=18,l2_regularization=1,
            learning_rate=.08,random_state=19,early_stopping=False))
        alternative,_=fit_models(times,y,xs,lambda:ExtraTreesRegressor(
            n_estimators=40,min_samples_leaf=4,max_features=1.,n_jobs=2,random_state=19))
    test=times>=YEAR
    days=np.array([(t-YEAR).days for t in times[test]])
    months=np.array([t.month for t in times[test]])
    target=y[test]
    errs=np.abs(target[:,None]-preds)
    alt=np.abs(target[:,None]-alternative)
    wet=xs[2][test,-1]>=3
    shifted=wet&(xs[1][test,-1]<=2)
    commute=(xs[0][test,2]==1)&np.isin(xs[0][test,0],[7,8,9,16,17,18])
    all_hours=np.ones(len(days),dtype=bool)
    samples=dict(all=all_hours,wet=wet,dry=~wet,shift=shifted,peak=commute,other=~commute)
    def summary(mask):
        n=int(mask.sum())
        if not n:return dict(n=0)
        return dict(n=n,mean=round(float(target[mask].mean()),4),
            mae=errs[mask].mean(0).round(4).tolist(),trees=alt[mask].mean(0).round(4).tolist())
    groups={}
    for k,mask in samples.items():
        full=summary(mask)
        full['byMonth']=[summary(mask&(months==m)) for m in range(1,13)]
        full['ci']=paired(counts(errs[mask],days[mask]))
        groups[k]=full
    daily=counts(errs,days)
    directory=ROOT/'data'
    directory.mkdir(exist_ok=True)
    output=dict(sourceRows=len(records),source2012=sum(t>=YEAR for t in records),labels=labels,
        groups=groups,splits=splits,ciSensitivity={str(b):paired(daily,b) for b in [1,7,14,28]})
    (directory/'results.json').write_text(json.dumps(output,separators=(',',':'))+'\n',encoding='utf8')
    with (directory/'daily.csv').open('w',encoding='utf8',newline='') as f:
        writer=csv.writer(f,lineterminator='\n')
        writer.writerow(['date','valid_hours',*['absolute_error_sum_'+label for label in labels]])
        for i,row in enumerate(daily):
            writer.writerow([(YEAR+DAY*i).date().isoformat(),int(row[0]),*row[1:].round(6)])
    print('Source',output['source2012'],'matched test',len(target),'days',len(set(days)))
    for k,v in groups.items():print(k,v['n'],v['mae'],v['trees'],v['ci'])
    print(output['ciSensitivity'])
    print('Monthly lag minus oracle',[round(v['mae'][2]-v['mae'][3],2) for v in groups['all']['byMonth']])
    print(splits[0],splits[-1])

if __name__=='__main__':execute(sys.argv[1] if len(sys.argv)>1 else None)
