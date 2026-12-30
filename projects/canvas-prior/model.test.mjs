import test from "node:test"
import assert from "node:assert/strict"
import {solve} from './model.mjs'
test('residual transfer and clipping',()=>{
assert.equal(solve(80,80,20).p,.2)
assert.equal(solve(20,100,99).p,.98)
assert.equal(solve(100,0,0).p,.02)
assert.throws(()=>solve('',0,9))
})
