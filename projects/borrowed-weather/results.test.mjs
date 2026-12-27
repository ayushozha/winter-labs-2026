import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=n=>readFileSync(new URL('data/'+n,import.meta.url),'utf8')
const {groups:g,sourceRows,source2012,splits,ciSensitivity}=JSON.parse(read('results.json'))
function close(a,b,tol=.000105){assert.ok(Math.abs(a-b)<tol,a+' vs '+b)}
test('the eligibility filter and the rolling-origin dates agree',()=>{
 assert.equal(sourceRows,17379)
 assert.equal(source2012-g.all.n,88)
 assert.equal(splits.length,12)
 splits.forEach(({month,last_train,first_test,ntrain,ntest},i)=>{
  assert.equal(month,i+1)
  assert.ok(Date.parse(first_test+'Z')-Date.parse(last_train+'Z')>=86400000)
  assert.equal(ntest,g.all.byMonth[i].n)
  assert.ok(i===0||splits[i-1].ntrain<ntrain)
 })
})
test('daily sufficient statistics reproduce the five annual MAEs',()=>{
 const data=read('daily.csv').trim().split(/\r?\n/).slice(1).map(v=>v.split(','))
 assert.equal(data.length,366)
 const totals=Array(6).fill(0)
 data.forEach(([stamp,...a],j)=>{
  assert.equal(stamp,new Date(Date.UTC(2012,0,j+1)).toISOString().slice(0,10))
  assert.equal(a.length,6)
  assert.ok(+a[0]<=24)
  a.forEach((v,i)=>{assert.ok(+v>=0);totals[i]+=Number(v)})
 })
 assert.equal(totals[0],8646)
 g.all.mae.forEach((v,i)=>close(totals[i+1]/totals[0],v))
})
test('all estimator and subgroup aggregates match their partitions',()=>{
 function check(full,parts){
  assert.equal(parts.reduce((s,m)=>s+m.n,0),full.n)
  for(const model of ['mae','trees'])for(let i=0;i<5;i++)close(
   parts.reduce((s,m)=>s+(m.n?m.n*m[model][i]:0),0)/full.n,full[model][i])
 }
 for(const group of Object.values(g))check(group,group.byMonth)
 for(const [p,q] of [[g.wet,g.dry],[g.peak,g.other]]){
  check(g.all,[p,q])
  g.all.byMonth.forEach((m,i)=>check(m,[p.byMonth[i],q.byMonth[i]]))
 }
})
test('film and paper agree with the measured effects and sensitivity checks',()=>{
 const gap=(s,k='mae')=>s[k][2]-s[k][3]
 assert.equal(g.wet.n,634)
 assert.equal(g.shift.n,588)
 assert.equal(g.all.byMonth.filter(m=>gap(m)>0).length,12)
 close(gap(g.all),11.36,.005)
 close(gap(g.all,'trees'),8.01,.005)
 close(gap(g.wet),36.94,.005)
 close(gap(g.wet,'trees'),35.88,.005)
 close(g.wet.mae[4]-g.wet.mae[2],5.47,.005)
 assert.deepEqual(g.all.ci,ciSensitivity[7])
 for(const [lo,hi] of Object.values(ciSensitivity))assert.ok(0<lo&&lo<gap(g.all)&&gap(g.all)<hi)
})
