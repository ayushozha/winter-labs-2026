import test from 'node:test'
import assert from 'node:assert/strict'
import * as model from './engine.mjs'
test('takes and swings outside only',()=>assert.equal(model.rate([{x:1,swing:true},{x:2,swing:false},{x:160,y:180,swing:true}]).rate,.5))
test('empty denominator',()=>assert.equal(model.rate([]).rate,null))
test('border is inside',()=>assert.ok(!model.outside({x:126,y:312})))
