import test from "node:test"
import assert from "node:assert/strict"
import {select} from './model.mjs'
test('diminishing returns represent a second group',()=>{
 const m=['11111000','11111000','00000111'].map(r=>[...r].map(Number))
 assert.equal(select(m,2,false).reach,5)
 assert.equal(select(m,2,true).reach,8)
 assert.deepEqual(select([[0,0]],1,true).picks,[])
})
