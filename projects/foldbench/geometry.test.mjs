import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pattern,faces,layout,sheet,shrink,validate,papers,defaults} from './geometry.mjs'
const size=p=>Math.hypot(...p),edge=(p,q)=>size(p.map((x,i)=>x-q[i]))
test('all nine rigid faces preserve all edge lengths through folding',()=>{
 const ref=faces(defaults,0)
 assert.equal(ref.length,9)
 for(let t=1;t<=100;t++)for(const [i,f] of faces(defaults,t/100).entries()){
   const p=f.p,q=ref[i].p
   for(let j=0;j<4;j++)for(let k=0;k<4;k++)assert.ok(Math.abs(edge(p[j],p[k])-edge(q[j],q[k]))<1e-8)
 }
})
test('all four tabs lie on the end walls and inside their bounds when closed',()=>{
 for(const s of [defaults,{...defaults,depth:20,height:90}]){
   const tabs=faces(s,1).filter(f=>f.kind==='tab')
   assert.equal(tabs.length,4)
   for(const tab of tabs)for(const [x,y,z] of tab.p){
     assert.ok(Math.abs(Math.abs(x)-s.width/2)<1e-8)
     assert.ok(Math.abs(y)<=s.depth/2+1e-8&&z>=0&&z<=s.height+1e-8)
   }
 }
})
test('fit tool honors margins, checks both rotations and blocks oversize output',()=>{
 for(const paper of Object.keys(papers))for(let width=20;width<=500;width+=31)for(let depth=20;depth<=500;depth+=29)for(let height=6;height<=90;height+=14){
   const s={paper,width,depth,height},f=layout(s),[a,b]=papers[paper]
   assert.equal(f.fits,(f.a<=a-16&&f.b<=b-31)||(f.a<=b-16&&f.b<=a-31))
   const adjusted=shrink(s)
   assert.ok(validate(adjusted)&&layout(adjusted).fits)
   if(f.fits)assert.equal(s,adjusted)
 }
 assert.throws(()=>sheet({...defaults,width:400}))
 assert.ok(!validate({...defaults,width:20.4}))
})
test('cut lines form a single closed boundary with eight hinge segments',()=>{
 const p=pattern(defaults),neighbors=new Map()
 for(const [,a,b] of p.cut.matchAll(/M([^L]+)L([^M]+)/g))for(const [u,v] of [[a,b],[b,a]]){
   if(!neighbors.has(u))neighbors.set(u,[])
   neighbors.get(u).push(v)
 }
 assert.equal(neighbors.size,20)
 for(const v of neighbors.values())assert.equal(v.length,2)
 const found=new Set()
 function follow(u){if(found.has(u))return;found.add(u);neighbors.get(u).forEach(follow)}
 follow([...neighbors.keys()][0]);assert.equal(found.size,20)
 assert.equal(p.fold.split('M').length,9)
})
test('print has correct physical dimensions, positive sheet area and a reference bar',()=>{
 const svg=sheet(defaults)
 assert.match(svg,/width="297mm" height="210mm"/)
 assert.match(svg,/50 mm at 100%/)
 assert.match(svg,/h50/)
 assert.throws(()=>layout({...defaults,width:NaN}))
})
