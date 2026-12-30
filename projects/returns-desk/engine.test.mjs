import test from 'node:test'
import assert from 'node:assert/strict'
import * as model from './engine.mjs'
test('flags child failure before a failing wrapper',()=>{
 const steps=[{status:'ERROR',key:'root',name:'Agent'},{status:'ERROR',parent:'root',key:'leaf',name:'Lookup'}]
 assert.equal(model.inspect(steps,[]).first.key,'leaf')
})
test('retry and comparison',()=>{
 const run=[{name:'Read',status:'ERROR'},{name:'Read',status:'OK'}]
 assert.equal(model.inspect(run,[]).status,'retry');assert.equal(model.inspect(run,run).same,2)
})
test('malformed spans refused',()=>assert.throws(()=>model.read('{}')))
