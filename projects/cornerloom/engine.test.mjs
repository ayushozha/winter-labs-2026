import test from 'node:test'
import assert from 'node:assert/strict'
import * as model from './engine.mjs'
test('tilted construction clears all corners',()=>{
 for(let m=1;m<=15;m++){
  const {tiles,side}=model.arrange(m)
  assert.equal(tiles.length,4*m*m+1);assert.ok(side<2*m+1)
  for(const [x,y] of tiles.slice(1)){
   assert.ok(Math.abs(x-side/2)+Math.abs(y-side/2)-1>Math.SQRT1_2)
   assert.ok(Math.min(x,y,side-x,side-y)>.4999999)
  }
 }
})
test('reject impossible sizes',()=>assert.throws(()=>model.arrange(16)))
test('partial entry row count',()=>assert.equal(model.csv().trim().split('\n').length,4976))
