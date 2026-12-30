import test from "node:test"
import assert from "node:assert/strict"
import {seed,classify} from './model.mjs'
test('known words and equal priors',()=>{
 assert.equal(classify(seed,'parcel tracking').label,'Delivery')
 assert.equal(classify(seed,'refund').label,'Uncertain')
 const data=structuredClone(seed);data.Billing.push('refund duplicate purchase')
 assert.equal(classify(data,'refund').label,'Billing')
 assert.equal(classify(seed,'refund').label,'Uncertain')
})
test('stable normalisation',()=>{
 const {rankings}=classify(seed,'profile '.repeat(5000))
 assert.ok(Math.abs(1-rankings.reduce((n,[,p])=>n+p,0))<1e-9)
})
