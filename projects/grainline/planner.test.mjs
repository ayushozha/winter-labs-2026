import {test} from 'node:test'
import assert from 'node:assert/strict'
import {calculate,cleanPlan,evaluate,tileIndices,sample,rail} from './planner.mjs'

test('moving the largest piece down admits the second square',()=>{
 const plan=sample(),answer=calculate(plan)
 assert.equal(answer.firstFit.fitted,3)
 assert.deepEqual(answer.firstFit.omitted,[{name:'C',count:1}])
 assert.equal(answer.best.fitted,4)
 assert.equal(answer.best.available,66)
 assert.equal(answer.best.area,53)
 assert.equal(answer.best.remaining,13)
 assert.equal(answer.best.percent.toFixed(1),'80.3')
 assert.equal(answer.verified,true)
 assert.equal(answer.best.placed[1].y,3)
 assert.deepEqual(answer,calculate(plan))
 assert.deepEqual(plan,sample())
})
test('the rail must rotate around the three blocked tiles',()=>{
 const p=rail(),a=calculate(p)
 assert.equal(a.best.fitted,3)
 assert.equal(a.verified,true)
 assert.deepEqual(a.best.omitted,[{name:'A',count:1}])
 p.parts[0].lock=false
 const b=calculate(p)
 assert.equal(b.best.fitted,4)
 assert.deepEqual(b.best.placed[0],{part:0,serial:1,x:5,y:0,w:2,h:7})
 assert.throws(()=>evaluate(rail(),b.best.placed),/grain/)
})
test('the search limit never makes an incomplete layout appear proven',()=>{
 for(const budget of [0,1,2,12]){
  const r=calculate(sample(),budget)
  assert.equal(r.verified,false)
  assert.equal(r.visited,budget)
  assert.ok(r.best.fitted>=r.firstFit.fitted)
 }
 assert.throws(()=>calculate(sample(),Infinity))
})
test('every result checks boundaries, distinct identities and material',()=>{
 const p=sample()
 const moves=calculate(p).best.placed
 for(const overrides of [{serial:2},{x:5.1},{x:6},{part:7},{x:1,y:0},{x:5,y:0},{w:3,h:5}]){
  const invalid=moves.map((piece,i)=>i===0?{...piece,...overrides}:piece)
  assert.throws(()=>evaluate(p,invalid))
 }
 assert.throws(()=>evaluate(p,[...moves,moves[2]]))
 assert.deepEqual(tileIndices({x:1,y:1,w:2,h:2},10),[11,12,21,22])
})
test('malformed and overlarge files are rejected, unused fields are discarded',()=>{
 const p=sample()
 for(const v of [null,{},[p],{...p,version:0},{...p,columns:1},{...p,blocked:[1,1]},{...p,blocked:[70]},{...p,rows:9},
  {...p,parts:[]},{...p,parts:[{...p.parts[0],lock:'false'}]},{...p,parts:[{...p.parts[0],wide:1.5}]},
  {...p,parts:Array(4).fill({...p.parts[0],qty:4})}
 ])assert.throws(()=>cleanPlan(v))
 assert.deepEqual(cleanPlan({...p,extra:'unrecognized'}),p)
})
test('a sheet with no usable area reports zero utilization',()=>{
 const p={...sample(),blocked:Array.from({length:70},(_,i)=>i)}
 const r=calculate(p)
 assert.equal(r.best.percent,0)
 assert.equal(r.best.fitted,0)
 assert.equal(r.verified,true)
})
test('count takes priority, then occupied area breaks ties',()=>{
 const piece=(w,h,q)=>({wide:w,high:h,qty:q,lock:true})
 const p={version:1,columns:3,rows:3,blocked:[],parts:[piece(3,3,1),piece(2,2,1),piece(1,1,2)]}
 const r=calculate(p)
 assert.equal(r.best.fitted,3)
 assert.equal(r.best.area,6)
 const q={...p,parts:[piece(2,2,1),piece(3,2,1)]}
 assert.equal(calculate(q).best.area,6)
})

// Independent tiny-sheet oracle. Enumerate every labelled placement, including every omission,
// in the user's original row order with plain strings for occupied squares.
function oracle(p){
 const jobs=p.parts.flatMap(part=>Array(part.qty).fill(part))
 const initial=p.blocked.map(n=>n%p.columns+','+Math.floor(n/p.columns))
 let record=[0,0]
 function visit(k,used,count,area){
  if(k===jobs.length){
   if(count>record[0]||count===record[0]&&area>record[1])record=[count,area]
   return
  }
  visit(k+1,used,count,area)
  const part=jobs[k]
  for(const turn of part.lock?[0]:[0,1]){
   const w=turn?part.high:part.wide,h=turn?part.wide:part.high
   for(let y=0;y<=p.rows-h;y++)for(let x=0;x<=p.columns-w;x++){
    const spots=[]
    for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)spots.push(i+','+j)
    if(spots.every(key=>!used.includes(key)))visit(k+1,used.concat(spots),count+1,area+w*h)
   }
  }
 }
 visit(0,initial,0,0)
 return record
}
test('independent exhaustive check of all 512 defect maps on a three by three sheet',()=>{
 for(let mask=0;mask<512;mask++){
  const p={version:1,rows:3,columns:3,blocked:[],parts:[
   {wide:2,high:1,qty:2,lock:false},{wide:2,high:2,qty:1,lock:true}
  ]}
  for(let k=0;k<9;k++)if(mask&(1<<k))p.blocked.push(k)
  const a=calculate(p)
  assert.equal(a.verified,true)
  assert.deepEqual([a.best.fitted,a.best.area],oracle(p),'defect mask '+mask)
 }
})
test('mixed quantity and rotation cases also agree with the oracle',()=>{
 for(let k=0;k<40;k++){
  const p={version:1,rows:3+k%2,columns:4,blocked:[1,6,k%4+8],parts:[
   {wide:2,high:1+k%3,qty:1,lock:k%5===1},
   {wide:1+k%4,high:2,qty:1+k%2,lock:k%3===0},
   {wide:3,high:1+k%2,qty:1,lock:k%4===1}
  ]}
  const a=calculate(p)
  assert.equal(a.verified,true)
  assert.deepEqual([a.best.fitted,a.best.area],oracle(p),'sample '+k)
 }
})
