import test from 'node:test'
import assert from 'node:assert/strict'
import * as model from './engine.mjs'
function values(p){
 const r=Array.from({length:48},(_,i)=>BigInt(i+1)),v=new Set()
 for(const [op,a,b,d] of p){r[d]=op==='+'?r[a]+r[b]:op==='-'?r[a]-r[b]:r[a]*r[b];v.add(r[d])}
 return v
}
test('shares commutative operands through overwrites',()=>{
 const p=[['+',0,1,2],['+',1,0,3],['*',2,3,2],['-',2,3,1]]
 const q=model.optimize(p);assert.equal(q.length,3);assert.deepEqual(values(q),values(p))
})
test('operand order matters',()=>assert.equal(model.optimize([['-',0,1,2],['-',1,0,3]]).length,2))
test('random rewrites preserve distinct results',()=>{
 let s=31;const rnd=()=>{s=(s*48271)%2147483647;return s%8}
 for(let k=0;k<40;k++){
  const p=Array.from({length:100},()=>['+',rnd(),rnd(),rnd()])
  assert.deepEqual(values(p),values(model.optimize(p)))
 }
})
test('invalid register',()=>assert.throws(()=>model.optimize([['+',0,2,48]])))
