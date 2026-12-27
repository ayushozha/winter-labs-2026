import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {annual,verify,profile,sequence,compare,rankingData,profileData} from './model.mjs'
const input=JSON.parse(readFileSync(new URL('./data/ages.json',import.meta.url),'utf8'))
const rows=verify(input),tha=rows.find(row=>row.id==='THA')
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b)
test('snapshot validates the WDI series, all years, and the size of reconciliation differences',()=>{
 assert.equal(rows.length,217)
 const values=rows.flatMap(r=>r.counts)
 assert.equal(values.length,6727)
 assert.equal(Math.max(...values.map(([c,m,o,p])=>Math.abs(c+m+o-p))),9)
 const altered=structuredClone(input)
 altered.economies[0].counts[1][1]=null
 assert.throws(()=>verify(altered))
 assert.throws(()=>verify({...input,economies:rows.slice(1)}))
 assert.throws(()=>verify({...input,vintage:'2030-01-01'}))
})
test('reported 2000 and 2025 ratios and count changes agree with source counts',()=>{
 const r=profile(tha,2000,2025)
 near(r.a.both,43.8829877665989)
 near(r.b.both,43.7434423954487)
 near(r.child,-14.361025421428)
 near(r.older,14.22148005027766)
 near(r.both,-.1395453711501986)
 near(r.offset,r.older)
 assert.ok(r.reversal)
 const c=profile(tha,2000,2025,true)
 assert.deepEqual([c.child,c.older,c.both,c.b.working-c.a.working],[-5038673,7616946,2578273,6033776])
})
test('the Thai combined series reaches its lower intermediate level in 2013',()=>{
 const points=sequence(tha,2000,2025)
 assert.equal(points.length,26)
 const trough=points.reduce((a,b)=>a.both<b.both?a:b)
 assert.equal(trough.year,2013)
 near(trough.both,39.49401293153025)
 assert.ok(points.find(p=>p.year===2023).child>points.find(p=>p.year===2023).older)
 assert.ok(points.find(p=>p.year===2024).child<points.find(p=>p.year===2024).older)
})
test('offset identity holds for all 100,905 pairs of years in the study',()=>{
 let n=0
 for(const row of rows)for(let a=1995;a<2025;a++)for(let b=a+1;b<=2025;b++){
   const r=profile(row,a,b)
   near(r.child+r.older,r.both)
   near((Math.abs(r.child)+Math.abs(r.older)-Math.abs(r.both))/2,r.offset)
   assert.ok(r.offset>=0)
   n++
 }
 assert.equal(n,100905)
})
test('selected economy list follows thresholds and ranks by offset',()=>{
 const c=compare(rows,2000,2025)
 assert.equal(c.eligible.length,154)
 assert.deepEqual(c.close.map(r=>r.row.id),['THA','TTO','SGP','PRK','NOR','COD'])
 assert.equal(c.shifts.length,5)
 assert.equal(c.close.at(-1).offset,0)
 assert.ok(c.close.every(r=>Math.abs(r.both)<=2))
})
test('sensitivity checks include earlier endpoints, tolerance and population size',()=>{
 for(const [a,b,t,f,n,c,h] of [[2000,2025,1,1e6,154,4,4],[2000,2025,3,1e6,154,12,10],[2000,2023,2,1e6,154,10,7],[2000,2025,2,0,217,13,10],[1995,2020,2,1e6,153,16,10],[2005,2025,2,1e6,155,9,6]]){
   const d=compare(rows,a,b,t,f)
   assert.deepEqual([d.eligible.length,d.close.length,d.shifts.length],[n,c,h])
 }
})
test('CSV rows keep denominators, precision, scope and projection flags',()=>{
 const d=profileData(tha,2000,2025)
 assert.equal(d.length,27)
 assert.equal(d[1][3],43791011)
 assert.equal(d.at(-3).at(-1),'no')
 assert.equal(d.at(-2).at(-1),'yes')
 near(d.at(-1)[8],43.7434423954487)
 const c=rankingData(compare(rows,2000,2025),2,1e6)
 assert.equal(c.length,155)
 assert.equal(c.slice(1).reduce((sum,row)=>sum+row.at(-1),0),5)
})
test('invalid ranges are rejected, tiny and empty subgroups are explicit',()=>{
 assert.throws(()=>annual(tha,2026))
 assert.throws(()=>profile(tha,2010,2009))
 assert.throws(()=>sequence(tha,2003,2003))
 assert.throws(()=>compare(rows,2000,2025,-1))
 assert.equal(compare(rows,2000,2025,2,1e12).eligible.length,0)
 assert.equal(compare([tha],2000,2025,.1).close.length,0)
})
