import test from 'node:test'
import assert from 'node:assert/strict'
import './bay.js'
const B=globalThis.Bay
function wait(s,dt){while(dt>0){let q=Math.min(dt,1/60);B.step(s,q);dt-=q}}
function fire(s,center=true){
  assert.equal(B.down(s),true)
  if(center){
    let tries=0
    while(!B.predict(s).bull&&tries++<250)wait(s,.01)
    assert.ok(tries<250)
  }
  const target=B.predict(s)
  assert.ok(B.release(s))
  assert.equal(s.goal,target.goal)
  assert.ok(!B.release(s))
  assert.ok(!B.down(s))
  wait(s,3)
}
test('Every moving beacon has an attainable center on 200 routes',()=>{
  for(let i=0;i<200;i++){
    const s=B.fresh(i)
    for(let j=0;j<12;j++)fire(s)
    assert.equal(s.phase,'won')
    assert.equal(s.history.length,12)
    assert.equal(s.perfect,12)
    assert.equal(s.score,3700)
    assert.equal(s.hearts,3)
    assert.ok(!B.down(s))
  }
})
test('Three misses end a run and a fresh route changes crossings',()=>{
 const s=B.fresh()
 for(let i=0;i<3;i++)fire(s,false)
 assert.equal(s.phase,'lost')
 assert.equal(s.hearts,0)
 assert.equal(s.history.length,0)
 assert.equal(s.score,0)
 assert.notEqual(B.spec({...s,stage:1}).center,B.spec({...B.fresh(2),stage:1}).center)
})
test('Second chances and streak reset',()=>{
 const s=B.fresh()
 fire(s,false)
 fire(s);fire(s);fire(s)
 assert.equal(s.hearts,3)
 assert.equal(s.extra,true)
 fire(s,false)
 assert.equal(s.hearts,2)
 assert.equal(s.streak,0)
 assert.equal(s.bestStreak,3)
})
test('Interrupted charging never spends a heart',()=>{
 const s=B.fresh()
 B.down(s);wait(s,2);B.cancel(s)
 assert.equal(s.phase,'ready')
 assert.equal(s.tries,0)
 assert.equal(s.hearts,3)
 assert.equal(B.release(s),false)
})
test('A glancing hit scores the base reward',()=>{
 const s=B.fresh()
 B.down(s)
 while(!B.predict(s).hit)wait(s,.01)
 B.release(s);wait(s,3)
 assert.equal(s.score,100)
 assert.equal(s.streak,0)
 assert.equal(s.stage,1)
})
test('Aiming retraces smoothly and does not drift beyond the frame',()=>{
 const s=B.fresh()
 for(let i=0;i<12;i++){
   s.stage=i
   const t=B.spec(s).period
   for(let k=0;k<=100;k++){
     let p=t*k/100
     s.charge=p
     const x=B.predict(s).land
     assert.ok(x>=B.start&&x<=1)
     s.charge=t*2-p
     assert.ok(Math.abs(B.predict(s).land-x)<1e-9)
   }
 }
})
