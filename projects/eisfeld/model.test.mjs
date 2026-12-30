import test from "node:test"
import assert from "node:assert/strict"
import {solve} from './model.mjs'
test('ranking and absent words',()=>{
 const d=solve('Wälder','ice\nforest')
 assert.equal(d.rows[0].id,2)
 assert.equal(solve('hallo','sea').rows[0].score,0)
 assert.throws(()=>solve('',''))
})
