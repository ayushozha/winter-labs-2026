import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {offset,resolve,decision} from './clock.mjs'
const json=file=>JSON.parse(readFileSync(new URL(file,import.meta.url)))
const db=json('./data/clock.json')
test('Every boundary sample agrees with Python ZoneInfo',()=>{
 const list=json('./tools-local/oracle.json')
 assert.equal(list.length,2405)
 for(const [zone,time,expected] of list){
  const s=resolve(db,zone,time)
  assert.deepEqual(s.candidates.map(c=>c.instant),expected,zone+' '+time)
  if(!expected.length){
   assert.throws(()=>decision(s,0))
   assert(s.gap.from<=time&&time<s.gap.until)
  }
 }
})
test('Every preset, leading zeros, calendar date carry and explicit choice',()=>{
 for(const [id,zone,time,title,expected] of db.examples){
  const s=resolve(db,zone,time)
  assert.deepEqual(s.candidates.map(c=>c.instant),expected,id)
  if(id==='apia')assert.equal(s.gap.minutes,1440)
  if(id==='lord-howe')assert.equal(s.candidates[0].offsetMinutes-s.candidates[1].offsetMinutes,30)
  if(id==='new-york'){
   assert.equal(decision(s,1).selected.instant,'2026-11-01T06:30Z')
   assert.throws(()=>decision(s,null))
  }
 }
 assert.equal(offset(345),'UTC+05:45')
 assert.equal(offset(-210),'UTC−03:30')
})
test('No normalization or unsupported zones',()=>{
 for(const value of ['2026-03-01T24:00','2011-02-29T01:00','2020-04-31T12:00','2010-11-11T12:00','2029-10-01T01:00','']){
  assert.throws(()=>resolve(db,'UTC',value))
 }
 assert.throws(()=>resolve(db,'constructor','2026-12-01T12:00'))
})
test('Calendar arithmetic in the weekly guide',()=>{
 const [a,b]=['01','08'].map(d=>Date.parse(resolve(db,'America/New_York','2026-03-'+d+'T09:00').candidates[0].instant))
 assert.equal((b-a)/3600000,167)
})
test('Published queries, pins and original CLI responses agree',()=>{
 const kit=json('data/proofs.json')
 assert.equal(kit.guides.length,8)
 assert.deepEqual(kit.verify,json('knowledge/bundle/verify.json'))
 assert.deepEqual(kit.cite,json('knowledge/bundle/cite.json'))
 assert.equal(kit.queries.every(q=>q.hits===1),true)
 assert.equal(kit.verify.stateRoot,kit.cite.pack.stateRoot)
 assert.equal(kit.verify.byteSha256,kit.pin.sha256)
})
