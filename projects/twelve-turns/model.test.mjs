import test from "node:test"
import assert from "node:assert/strict"
import {months,seed,progress} from './model.mjs'
test('all months and completed check-ins',()=>{
 assert.equal(months.length,12)
 assert.deepEqual(progress(seed()),{checked:5,score:80})
 assert.equal(progress([]).score,0)
})
