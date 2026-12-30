import test from 'node:test'
import assert from 'node:assert/strict'
import * as model from './engine.mjs'
test('identical vectors',()=>{const a=model.vector('bananas');assert.equal(model.similarity(a,a),1)})
test('empty comparison',()=>assert.equal(model.similarity(new Map(),new Map()),0))
test('normalization',()=>assert.deepEqual(model.vector('a!b',true),model.vector('ab')))
