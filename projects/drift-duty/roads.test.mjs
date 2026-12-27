import test from 'node:test'
import assert from 'node:assert/strict'
import {roads,start,step,dest,keys,plan,xy,position,leg} from './streets.mjs'

roads.forEach((l,i)=>test('can finish '+l.title+' under time',()=>{
 let s=start(l),duration=0
 const route=plan(l)
 assert.equal(route.length,[5,11,13,18][i])
 for(const d of route){
  const m=leg(l,s,d)
  assert.deepEqual(position(m,0),xy(s.pos))
  assert.deepEqual(position(m,1),xy(m.to))
  duration+=m.time
  let old=s;s=step(l,s,d);assert.ok(s.salt>=0&&s.salt<=l.cap)
  if(old.salt===0)assert.equal(s.done,old.done)
 }
 assert.equal(s.done,7)
 assert.ok(duration<l.seconds)
 assert.equal(step(l,s,'right'),null)
}))
test('cannot cross a barrier or wrap onto another street',()=>{
 assert.equal(dest(roads[1],2,'down'),-1)
 assert.equal(dest(roads[0],3,'right'),-1)
 assert.equal(dest(roads[0],0,'left'),-1)
 assert.equal(dest(roads[0],5,'nonsense'),-1)
})
test('reachable turns always have a route to all three driveways',()=>{
 for(const l of roads){
  const q=[start(l)],seen=new Set()
  for(const s of q){
   const k=[s.pos,s.done,s.salt].join('-')
   if(seen.has(k))continue
   seen.add(k)
   assert.ok(plan(l,s))
   for(const d in keys){const v=step(l,s,d);if(v)q.push(v)}
  }
 }
})
