import test from "node:test"
import assert from "node:assert/strict"
import {solve} from './model.mjs'
test('caption plus nonredundant source',()=>{
const s='F1 | score\nP1 | score\nP2 | loss'
assert.deepEqual(solve('score loss',s).paragraph_ids,['P2'])
assert.deepEqual(solve('loss',s).hits,[])
assert.deepEqual(solve('score',s).paragraph_ids,[])
assert.throws(()=>solve('score',s+'\nP2 | loss'))
})
