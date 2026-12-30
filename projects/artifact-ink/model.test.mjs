import test from "node:test"
import assert from "node:assert/strict"
import {annotate} from './model.mjs'
test('code point boundaries and literal plus signs',()=>{
 const out=annotate('🦊 C++ JavaScript JavaPython PyTorch')
 assert.deepEqual(out.map(x=>x.text),['C++','JavaScript','PyTorch'])
 assert.equal(out[0].start,2)
 assert.equal(out[0].end,5)
})
test('overlapping expressions prefer longer span',()=>assert.equal(annotate('Deep Blue',{Project:['Deep','Deep Blue']})[0].text,'Deep Blue'))
