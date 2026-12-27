import {test} from 'node:test'
import assert from 'node:assert/strict'
import {valid,initial,arm,six,svg,vary,radial} from './crystal.mjs'
test('six rotations repeat the complete motif',()=>{
 const a={...initial,strokes:[[[15,30],[60,75]]]}
 const result=six(a)
 assert.deepEqual([...result.matchAll(/rotate\((\d+)\)/g)].map(x=>+x[1]),[0,60,120,180,240,300])
 assert.equal(result.split('M15,30L60,75').length,7)
 assert.ok(!svg(a).includes('href'))
})
test('a variation is deterministic, cumulative and leaves ink intact',()=>{
 const s={...initial,strokes:[[[15,30],[60,75]]]}
 assert.deepEqual(vary(s),vary(s));assert.notEqual(vary(s).seed,s.seed)
 assert.equal(vary(vary(s)).strokes,s.strokes)
})
test('styles produce different geometry, with bounded coordinates',()=>{
 assert.equal(new Set([0,1,2].map(form=>arm({...initial,form}).ice)).size,3)
 let s=initial
 for(let i=0;i<300;i++){
   s=vary({...s,form:i%3})
   assert.ok(valid(s));const a=arm(s)
   assert.doesNotMatch(a.ice+a.threads,/NaN|Infinity/)
   for(const [,x,y] of (a.ice+a.threads).matchAll(/([.\d-]+),([.\d-]+)/g))
     assert.ok(Math.hypot(+x,+y)<=497)
 }
})
test('maximum plate size still fits at the two-branch setting',()=>{
 const {ice}=arm({...initial,branches:2,form:1,span:100})
 for(const [,x,y] of ice.matchAll(/([.\d-]+),([.\d-]+)/g))assert.ok(Math.hypot(+x,+y)<491)
})
test('clamp the brush at the rim, reject malformed stored drawings',()=>{
 assert.equal(Math.hypot(...radial(900,1200)),480)
 for(const input of [{ink:8},{form:3},{strokes:[[['<','>']]]},{strokes:[[[490,1]]]},{branches:2.5}])assert.equal(valid({...initial,...input}),false)
})
