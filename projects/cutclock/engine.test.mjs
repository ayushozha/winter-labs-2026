import test from 'node:test'
import assert from 'node:assert/strict'
import * as model from './engine.mjs'
test('two observations needed',()=>{const a=Array(21).fill(6);a[6]=7;a[7]=4;assert.equal(model.recover(a,90).time,.3)})
test('late recoveries censored',()=>assert.ok(model.recover([10,10,10,...Array(18).fill(2)],90).censored))
test('short track excluded',()=>assert.throws(()=>model.recover([2,4],90)))
