import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {start,step,won,lost,labels,status,stages,size,boarded,used} from './rules.mjs'
import {scene} from './scene.mjs'
import {KEY,load,save} from './store.mjs'
// The routes test/flow_last_ferry.py plays. The first three are the stages the demo film shows.
const solutions=[[0, 2, 4], [1, 2, 4], [1, 2, 3, 4], [1, 2, 3], [2, 3, 0], [1, 2, 3, 4], [2, 0, 3, 4]]
// Fewest boarding calls and number of winning orders per stage, pinned so no puzzle changes by accident.
const fewest=[2,2,4,2,2,3,4],winningOrders=[8,14,24,3,3,5,2]
const broken=/NaN|undefined|Infinity/
const play=(level,moves)=>moves.reduce(step,start(level))
// Every state reachable through the public rules, breadth first: layer k holds the states after k boarding calls.
function reach(level){
 const layers=[[start(level)]]
 for(;;){
  const next=layers.at(-1).filter(s=>!won(s)&&!lost(s)).flatMap(s=>labels(s).flatMap((name,i)=>name?[step(s,i)]:[]))
  if(!next.length)return layers
  layers.push(next)
 }
}
test('There are seven stages and the three filmed ones start exactly as before',()=>{
 assert.equal(stages.length,7)
 assert.equal(solutions.length,stages.length)
 const filmed=[{g:[2,4,5,8,3],cap:10,t:3},{g:[3,4,6,10,7],cap:17,t:3},{g:[5,2,7,8,6],cap:23,t:4}]
 filmed.forEach((x,l)=>assert.deepEqual(start(l),{l,...x,d:[0,0,0,0,0],p:[]}))
 stages.forEach((x,l)=>{
  assert.ok(x.g.length<=9&&x.t<=x.g.length&&x.cap<=24,'stage '+(l+1)+' must fit the number keys and the 24 drawn seats')
  assert.ok(start(l).d.every(v=>[-1,0,1].includes(v)))
  assert.equal(start(l).d.some(Boolean),l>2,'crowds only drift after the filmed stages')
  assert.equal(!!x.note,l>2)
 })
})
for (const [level,answer] of solutions.entries()){
 test('Finish stage '+(level+1)+' and verify every legal prefix',()=>{
  let s=start(level)
  assert.equal(!!won(s),false)
  for(const a of answer){
   assert.ok(labels(s)[a])
   const original=JSON.stringify(s)
   assert.ok(!lost(s))
   assert.ok(status(s).length>3)
   assert.doesNotMatch(scene(s),broken)
   const next=step(s,a)
   assert.equal(JSON.stringify(s),original)
   assert.notDeepEqual(next,s)
   s=next
  }
  assert.ok(won(s),JSON.stringify(s))
  assert.doesNotMatch(scene(s),broken)
 })
 test('Search all of stage '+(level+1)+': winnable, and '+fewest[level]+' calls is the shortest solution',()=>{
  const layers=reach(level)
  assert.equal(layers.findIndex(layer=>layer.some(won)),fewest[level])
  assert.equal(stages[level].par,fewest[level])
  assert.equal(layers.flat().filter(won).length,winningOrders[level])
  assert.ok(layers.length-1<=stages[level].t)
  for(const s of layers.flat()){
   assert.ok(!won(s)||!lost(s))
   assert.ok(status(s).length>3)
   assert.doesNotMatch(scene(s),broken)
   assert.equal(used(s),boarded(s).reduce((a,b)=>a+b,0))
  }
 })
}
test('step is pure: a frozen state survives and the result is a fresh object',()=>{
 for(let level=0;level<stages.length;level++){
  const s=start(level)
  for(const part of [s,s.g,s.d,s.p])Object.freeze(part)
  const before=JSON.stringify(s),next=step(s,1)
  assert.equal(JSON.stringify(s),before)
  assert.deepEqual(step(s,1),next)
  assert.notEqual(next.p,s.p)
  assert.deepEqual([next.p,next.t],[[1],s.t-1])
  assert.deepEqual(start(level),JSON.parse(before),'start is not affected by earlier play')
 }
})
test('Overfilling the ferry loses and the status says by how much',()=>{
 const s=play(0,[3,2])
 assert.ok(lost(s)&&!won(s))
 assert.match(status(s),/13 people for 10 seats, 3 over/)
 assert.ok(!lost(play(0,[3])))
})
test('Running out of boarding calls with seats empty loses and the status counts them',()=>{
 const s=play(0,[0,1,4])
 assert.equal(s.t,0)
 assert.ok(lost(s)&&!won(s))
 assert.match(status(s),/bell rang with 1 seat empty/)
 assert.ok(won(play(0,[0,2,4])),'the same number of calls wins when the seats are all taken')
})
test('Twist: a ▲ party gains one person and a ▼ party loses one after every boarding call',()=>{
 assert.deepEqual(labels(start(3)),['+8','+4 ▲','+3','+6'])
 assert.deepEqual(labels(play(3,[2])),['+8','+5 ▲','','+6'])
 assert.deepEqual(labels(play(3,[2,3])),['+8','+6 ▲','',''])
 assert.deepEqual(labels(start(4)),['+9 ▼','+6','+4','+3'])
 assert.deepEqual(labels(play(4,[2,3])),['+7 ▼','+6','',''])
 assert.equal(size(start(5),1,3),8)
 assert.equal(size(start(5),3,3),4)
})
test('Twist: a party keeps the size it boarded with, so the same parties in another order give another total',()=>{
 assert.deepEqual(boarded(play(3,[1,2,3])),[4,3,6])
 assert.ok(won(play(3,[1,2,3])))
 assert.deepEqual(boarded(play(3,[2,3,1])),[3,6,6])
 assert.ok(lost(play(3,[2,3,1])))
 assert.deepEqual(boarded(play(6,[2,0,3,4])),[8,4,6,6])
 assert.deepEqual(boarded(play(4,[1,0])),[6,8],'waiting one call lets the shrinking party fit')
})
test('Twist: a crowd that thins to nothing goes home and an empty quay is a loss',()=>{
 let s={l:4,g:[1,3,4],d:[-1,0,0],cap:9,p:[],t:3}
 assert.deepEqual(labels(s),['+1 ▼','+3','+4'])
 s=step(s,1)
 assert.deepEqual(labels(s),['','','+4'])
 assert.ok(!lost(s))
 s=step(s,2)
 assert.equal(s.t,1)
 assert.ok(lost(s)&&!won(s))
 assert.match(status(s),/Nobody is left on the quay and 2 seats still empty/)
 assert.doesNotMatch(scene(s),broken)
 assert.match(scene(s),/gone home/)
})
test('Scene: the three filmed stages draw exactly what they drew before the new stages existed',()=>{
 const filmed=['e5535ac135fd9e73','709e807a52c2da94','ada6c17af4253cdc']
 filmed.forEach((digest,level)=>{
  const hash=createHash('sha256')
  for(const s of reach(level).flat())hash.update(scene(s))
  assert.equal(hash.digest('hex').slice(0,16),digest)
 })
})
test('Scene: the quay shows waiting parties from stage 4 on and the last full ferry gets the finale',()=>{
 for(let level=0;level<stages.length;level++){
  const first=scene(start(level)),full=scene(play(level,solutions[level]))
  assert.equal(first.includes('<g><rect x="0" y="448"'),level>2)
  assert.equal(full.includes('HAPPY NEW YEAR')&&full.includes('1 JAN'),level===stages.length-1)
  assert.ok(!first.includes('HAPPY NEW YEAR')&&first.includes('31 DEC'))
 }
 assert.match(scene(start(3)),/\+4 ▲/)
 assert.match(scene(play(3,[2])),/\+5 ▲.*aboard/)
})
const memory=()=>({data:{},getItem(k){return k in this.data?this.data[k]:null},setItem(k,v){this.data[k]=String(v)}})
test('Best results round-trip through storage under the agreed key',()=>{
 const store=memory()
 assert.deepEqual(load(stages,store),[0,0,0,0,0,0,0])
 save([3,2,4,0,0,0,0],store)
 assert.deepEqual(Object.keys(store.data),[KEY])
 assert.equal(KEY,'winterlabs:last-ferry:v1')
 assert.deepEqual(load(stages,store),[3,2,4,0,0,0,0])
})
test('Blocked, missing or corrupt storage never throws and never invents a result',()=>{
 const blocked={getItem(){throw new Error('denied')},setItem(){throw new Error('denied')}}
 for(const store of [blocked,null,{}]){
  assert.deepEqual(load(stages,store),[0,0,0,0,0,0,0])
  assert.doesNotThrow(()=>save([2,2,4,2,2,3,4],store))
 }
 for(const text of ['','{','null','{"best":"3333333"}','{"best":[1,9,"4",2.5,null,-3]}']){
  const store=memory()
  store.data[KEY]=text
  assert.deepEqual(load(stages,store),[0,0,0,0,0,0,0],text)
 }
})
