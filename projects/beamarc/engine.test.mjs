import test from 'node:test'
import assert from 'node:assert/strict'
import * as model from './engine.mjs'
test('ranking returns task IDs',()=>assert.deepEqual(model.rank([1,3,4,6,2,9]).slice(0,2).map(x=>x.id),[66,65]))
test('stable ties',()=>assert.equal(model.rank(Array(6).fill(1))[0].id,42))
test('rejects incomplete input',()=>assert.throws(()=>model.rank([5])))
