import test from 'node:test'
import assert from 'node:assert/strict'
import {session,practice,score,results,csv} from './engine.mjs'
test('balanced randomization and no reused or repeated digits in 10,000 sessions',()=>{
 let seed=717
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 const seen=new Set()
 for(let n=0;n<10000;n++){
  const s=session(rand)
  assert.equal(s.filter(t=>t.grouped).length,4)
  assert.equal(s.filter((t,i)=>i%2===0&&t.grouped).length,2)
  assert.equal(new Set([practice,...s.map(t=>t.digits)]).size,9)
  s.forEach((t,i)=>{
    assert.equal(new Set(t.digits).size,9)
    assert.equal(t.round,i+1)
    if(i%2===0)assert.notEqual(t.grouped,s[i+1].grouped)
  })
  seen.add(s.map(t=>+t.grouped).join(''))
 }
 assert.equal(seen.size,6)
})
test('missing digits hold a slot and transposition loses both places',()=>{
 const t={digits:'012345678'}
 assert.equal(score(t,'012?45678').total,8)
 assert.equal(score(t,'102345678').total,7)
 assert.equal(score(t,'?????????').total,0)
 for(const s of ['12345678','01234?6A8','0123456789','-12345678'])assert.throws(()=>score(t,s))
})
test('denominators, lead direction, perfect lines, and position counts agree',()=>{
 const complete=session().map(t=>score({...t,elapsed:4000},t.digits))
 const matched=results(complete)
 assert.equal(matched.lead,0)
 assert.equal(matched.even.total,36)
 assert.equal(matched.spaced.perfect,4)
 const missing=complete.map(t=>t.grouped?score(t,t.digits.slice(0,4)+'?'+t.digits.slice(5)):t)
 const r=results(missing)
 assert.equal(r.lead,-4)
 assert.deepEqual(r.spaced.positions,[4,4,4,4,0,4,4,4,4])
 assert.equal(r.spaced.perfect,0)
 assert.equal(csv(missing).split('\r\n').length,9)
 assert.throws(()=>results(missing.slice(1)))
})
