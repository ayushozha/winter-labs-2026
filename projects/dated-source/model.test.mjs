import test from "node:test"
import assert from "node:assert/strict"
import {solve} from './model.mjs'
test('date-sensitive retrieval does not reward formatting',()=>{
 const q='bus'
 const d='Bus   2003\nBus 1982'
 assert.equal(solve(q,'1980-1989',d).rows[0].id,2)
 assert.equal(solve(q,'',d).rows[0].id,1)
 assert.throws(()=>solve(q,'2010-2003',d))
})
