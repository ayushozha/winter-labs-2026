import test from 'node:test'
import assert from 'node:assert/strict'
import {Intake,proposal} from './agent.mjs'
import {parse,csv} from './parse.mjs'
import {samples} from './samples.mjs'
import {evaluate} from './evaluation.mjs'
const flow=(csv,book)=>{const a=new Intake(parse(csv),book);a.run();return a}
test('header benchmark covers every permutation of each synthetic schema',()=>{
 assert.deepEqual(evaluate(),{schemas:12,cases:288,accepted:216,held:72,mistaken:0})
})
test('CSV quotes, separators, empty cells, BOM, line breaks and guards',()=>{
 const rows=[['sku','name','qty','bin'],['X1','Box "A", 13\npieces','1','']]
 assert.deepEqual(parse('\uFEFF'+csv(rows)).rows,[rows[1]])
 for(const sep of ['\t',',',';','|'])assert.equal(parse('id,name,qty,bin\r\nI,D,2,A'.replaceAll(',',sep)).sep,sep)
 for(const input of ['', 'a,b,c\n1,2,3','a,b,c,d\nx,y,z','a,b,c,b\n1,2,3,4','a,b,c,d\n1,2,3,"a','A,B,C,D\n'+'1,2,3,4\n'.repeat(2001),'x'.repeat(262145)])assert.throws(()=>parse(input))
})
test('quantity conversion, explicit omission and correction rerun every check',()=>{
 const a=flow(samples[0].body)
 assert.deepEqual(a.hold.map(r=>r.id),[4,9,11])
 assert.equal(a.good.length,9)
 assert.throws(()=>a.output())
 assert.equal(proposal('2 DoZ'),'24')
 assert.equal(proposal('2 boxes'),null)
 a.change(4,['NB-3201','Notebook, A5, dot grid','24','B-14'])
 a.change(9,null)
 assert.throws(()=>a.output())
 a.change(11,['PT-7002','Gel pens, black, pack of 12','13','C-11'])
 assert.equal(a.round,4)
 assert.equal(a.state,'done')
 assert.equal(parse(a.output()).rows.length,11)
 assert.equal(JSON.parse(a.audit()).records[8].omit,true)
 assert.equal(a.input.rows[3][2],'2 doz')
 a.change(9,a.input.rows[8])
 assert.throws(()=>a.output())
})
test('ambiguous assignment, one-to-one guard, tab memory and changed values',()=>{
 const book=new Map(),body=samples[1].body
 const a=flow(body,book)
 assert.equal(a.state,'map')
 assert.throws(()=>a.align([1,1,2,4]))
 assert.throws(()=>a.align([0,1,2,12]))
 a.align([0,1,2,4])
 assert.equal(a.state,'done')
 const b=flow(body,book)
 assert.deepEqual(b.fields,[0,1,2,4])
 assert.equal(parse(b.output()).rows[0][2],'80')
 assert.equal(flow(body.replace(';80;',';not sent;').replace(';10;',';later;'),book).state,'map')
 assert.equal(flow(body).state,'map')
})
test('the planner maps reordered fields and ignores surplus fields',()=>{
 const a=flow(samples[2].body)
 assert.deepEqual(a.fields,[3,2,1,0])
 assert.deepEqual(parse(a.output()).rows[0],['KB-04','Kraft bags','55','R-15'])
})
test('conflicting counts hold both rows while identical SKUs in distinct bins are allowed',()=>{
 const a=flow('sku,item,qty,bin\nA1,pencils,2,B1\na1,pencils,4,b1\nA1,pencils,5,B2')
 assert.deepEqual(a.hold.map(r=>r.id),[1,2])
 a.change(1,null)
 assert.equal(a.state,'done')
 assert.equal(a.good.length,2)
 assert.throws(()=>a.change(2,['a1','  =3+4','4','B1']))
 assert.throws(()=>a.change(2,['a1','Pencils','-9','B1']))
})
test('empty batches, formula-like cell values and out-of-range counts do not export',()=>{
 const a=flow('sku,item,qty,bin\nx1,pencil,1,R1\nx2,=2+3,2,R2\nx3,paper,99999999,R3')
 assert.equal(a.hold.length,2)
 for(const {id} of a.items)a.change(id,null)
 assert.equal(a.state,'empty')
 assert.throws(()=>a.output())
})
