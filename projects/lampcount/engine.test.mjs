import test from 'node:test'
import assert from 'node:assert/strict'
import * as model from './engine.mjs'
const e={rep:1,phase:'up',depth:'full',leg:'left'}
test('duplicates ignored',()=>assert.equal(model.replay([e,e]).count.left,1))
test('leg scoped numbers',()=>assert.deepEqual(model.replay([e,{...e,leg:'right'}]).count,{left:1,right:1}))
test('partial ignored',()=>assert.equal(model.replay([{...e,depth:'half'}]).count.left,0))
