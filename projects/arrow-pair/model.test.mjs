import test from "node:test"
import assert from "node:assert/strict"
import {infer} from './model.mjs'
test('ordered entailment and exclusions',()=>{
 assert.equal(infer('blue coat','coat'),'FORWARD_ENTAILMENT')
 assert.equal(infer('coat','blue coat'),'BACKWARD_ENTAILMENT')
 assert.equal(infer('no coat','coat'),'NEGATIVE_OTHER')
 assert.equal(infer('kid follows cat','cat follows kid'),'NEGATIVE_OTHER')
 assert.equal(infer('a small car','the little automobile'),'EQUIVALENCE')
})
