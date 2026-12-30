import test from 'node:test'
import assert from 'node:assert/strict'
import * as model from './engine.mjs'
test('best pair beats one expensive task',()=>{const x=model.plan([{minutes:20,score:8},{minutes:10,score:6},{minutes:10,score:5}],20);assert.equal(x.score,11);assert.equal(x.used,20)})
test('closed items and PRs are skipped',()=>assert.deepEqual(model.normalize([{state:'closed'},{state:'open',pull_request:{}}]),[]))
test('bounds and invalid data',()=>{assert.throws(()=>model.plan([],10000));assert.throws(()=>model.normalize([{state:'open'}]))})
