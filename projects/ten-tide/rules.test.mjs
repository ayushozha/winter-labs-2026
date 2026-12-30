import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {start,step,won,lost,labels,status,need,par,total,pair,opening,TAPS,COUNT} from './rules.mjs'
import {scene} from './scene.mjs'
// One shortest clear per stage. The first three are the original single-line stages.
const solutions=[[0, 1, 1, 0, 1], [1, 0, 2, 1, 0, 2, 2], [0, 2, 1, 0, 1, 2, 1, 0, 2, 2], [0, 1, 2, 0, 1, 2, 0], [0, 0, 1, 1, 2, 2, 0, 1], [0, 1, 2, 2, 0, 1, 2, 0, 1], [0, 0, 1, 2, 0, 1, 2, 1], [2, 0, 1, 1, 2, 2, 0, 1, 0]]
const crabs=[5, 7, 10, 10, 12, 13, 12, 16]
const clean=/NaN|undefined|Infinity/
const out=s=>s.q.length+(s.r?s.r.length:0)
// Breadth-first search over every position a stage can reach inside the tap budget.
function search(level){
 const first=start(level),key=s=>JSON.stringify([s.q,s.r,s.taps]),seen=new Set([key(first)]),all=[first]
 let layer=[first],shortest=null
 for(let depth=0;layer.length;depth++){
  const next=[]
  for(const s of layer){
   if(won(s)){shortest??=depth;continue}
   if(lost(s))continue
   labels(s).forEach((_,a)=>{
    const z=step(s,a)
    if(z.miss||seen.has(key(z)))return
    seen.add(key(z));next.push(z);all.push(z)
   })
  }
  layer=next
 }
 return {shortest,all}
}
for (const [level,answer] of solutions.entries()){
 test('Finish stage '+(level+1)+' and verify every legal prefix',()=>{
  let s=start(level)
  assert.equal(!!won(s),false)
  for(const a of answer){
   assert.ok(labels(s)[a])
   const original=JSON.stringify(s)
   assert.ok(!lost(s))
   assert.ok(status(s).length>3)
   assert.doesNotMatch(scene(s),clean)
   const next=step(s,a)
   assert.equal(JSON.stringify(s),original)
   assert.notDeepEqual(next,s)
   s=next
  }
  assert.ok(won(s),JSON.stringify(s))
  assert.doesNotMatch(scene(s),clean)
 })
 test('Explore alternate decisions at stage '+(level+1),()=>{
   let pile=[start(level)]
   for(let turn=0;turn<6;turn++){
    const next=[]
    for(const s of pile.slice(0,40)){
      if(lost(s)||won(s))continue
      labels(s).forEach((v,i)=>{
        if(!v)return
        const z=step(s,i)
        assert.ok(status(z))
        assert.ok(!won(z)||!lost(z))
        assert.doesNotMatch(scene(z),clean)
        next.push(z)
      })
    }
    pile=next
   }
 })
 test('Stage '+(level+1)+' is winnable: the shortest clear found by search is '+answer.length+' taps',()=>{
  const {shortest,all}=search(level)
  assert.equal(shortest,answer.length)
  assert.equal(par(level),shortest)
  assert.ok(shortest<=TAPS)
  assert.equal(total(level),crabs[level])
  for(const s of all){
   assert.doesNotMatch(scene(s),clean)
   assert.ok(status(s).length>3)
   assert.ok(!(won(s)&&lost(s)))
   assert.equal(s.rescued+out(s),crabs[level])
   // need() must agree with the search everywhere: zero only on a clear beach, else one more than its best follow-up.
   if(won(s))assert.equal(need(s),0)
   else assert.equal(need(s),1+Math.min(...labels(s).map((_,a)=>step(s,a)).filter(z=>!z.miss).map(z=>need(z))))
  }
 })
}
test('There are eight stages and the first three are the filmed puzzles, picture for picture',()=>{
 assert.equal(COUNT,8)
 assert.deepEqual(solutions.map(answer=>answer.length),[5,7,10,7,8,9,8,9])
 assert.deepEqual([0,1,2].map(l=>start(l).q),solutions.slice(0,3))
 assert.ok([0,1,2].every(l=>!start(l).r))
 assert.deepEqual([0,1,2].map(l=>labels(start(l)).length),[2,3,3])
 assert.equal(status(start(0)),'0 safe · Next up Red · 5 left')
 const film=[]
 solutions.slice(0,3).forEach((answer,l)=>{let s=start(l);film.push(scene(s));for(const a of answer){s=step(s,a);film.push(scene(s))}})
 assert.equal(createHash('sha256').update(film.join('\n')).digest('hex'),'f7e4116fb7c0171fb0f9459ce46ad380ef56269ab7afe0913beeb149641f2058')
})
test('Hints open a real shortest clear on every stage',()=>{
 for(let level=0;level<COUNT;level++){
  const line=opening(level,99)
  assert.equal(line.length,par(level))
  assert.ok(won(line.reduce(step,start(level))))
  assert.deepEqual(opening(level,2),line.slice(0,2))
  assert.deepEqual(opening(level,0),[])
 }
})
test('step never changes the state it is given',()=>{
 for(let level=0;level<COUNT;level++)for(const s of search(level).all){
  Object.freeze(s.q);Object.freeze(s.r);Object.freeze(s)
  const before=JSON.stringify(s)
  for(let a=0;a<4;a++)assert.notEqual(step(s,a),s)
  assert.equal(JSON.stringify(s),before)
 }
 const used=start(3)
 used.q.length=0;used.r.length=0
 assert.deepEqual([start(3).q.length,start(3).r.length],[5,5])
})
test('A wrong shell, the tap budget and the clock each end the run and say why',()=>{
 const miss=step(start(0),1)
 assert.ok(lost(miss)&&!won(miss))
 assert.deepEqual([miss.rescued,miss.taps],[0,0])
 assert.equal(status(miss),'Wrong shell! You tapped Blue, but the nearest crab is Red.')
 assert.equal(need(miss),5,'a wrong tap does not change what the beach still needs')
 assert.equal(status(step(start(4),2)),'Wrong shell! You tapped Gold, but the nearest crabs are Red and Blue.')
 // Stage 5 has twelve crabs. Emptying the left line first wastes the matches and the ten taps run out.
 let s=start(4)
 for(const a of [0,0,2,2,0,1,1,2,2]){assert.ok(!lost(s));s=step(s,a)}
 assert.deepEqual([s.taps,s.rescued,lost(s)],[9,10,false])
 assert.ok(s.taps+need(s)>TAPS)
 assert.equal(status(s),'Not enough taps for 2 crabs now. Undo or restart!')
 s=step(s,0)
 assert.deepEqual([s.taps,lost(s),won(s),s.miss],[TAPS,true,false,false])
 assert.equal(status(s),'Ten taps spent with 1 crab still out. Match the nearest crabs so one tap saves two.')
 const late={...start(1),timeout:true}
 assert.ok(lost(late)&&!won(late))
 assert.equal(status(late),'The sea came in with 7 crabs still out. Try again!')
 // Ten taps that clear the beach are a win: stage 3 needs exactly ten.
 let ten=start(2)
 for(const a of solutions[2])ten=step(ten,a)
 assert.deepEqual([ten.taps,won(ten),lost(ten)],[TAPS,true,false])
})
test('Two lines: one tap saves every nearest crab that fits, so a match is two for one',()=>{
 const s=start(3)
 assert.ok(pair(s))
 assert.equal(status(s),'Next up Red + Red ×2 · 10 left')
 const two=step(s,0)
 assert.deepEqual([two.rescued,two.taps,two.gain,two.q.length,two.r.length],[2,1,2,4,4])
 assert.ok(!pair(two))
 const one=step(two,1)
 assert.deepEqual([one.rescued,one.taps,one.gain,one.q.length,one.r.length],[3,2,1,3,4])
 assert.ok(lost(step(s,1)))
 assert.match(scene(s),/×2/)
 assert.match(scene(two),/\+2/)
 assert.doesNotMatch(scene(one),/×2|\+2/)
 // From stage 5 on there are more crabs than taps, so only matched pairs can clear the beach.
 for(const level of [4,5,6,7]){
  assert.ok(total(level)>TAPS&&par(level)<=TAPS)
  assert.ok(search(level).all.some(z=>lost(z)&&!z.miss),'some orders must run out of taps')
 }
 // A finished line is marked while the other one is still out, and a clear beach returns to the shared picture.
 const half={...s,q:[],rescued:5,taps:5}
 assert.match(scene(half),/clear/)
 assert.ok(!won(half)&&!pair(half))
 assert.doesNotMatch(scene({...half,r:[],rescued:10}),/clear|ff7a59/)
})
test('Pearl crabs fit any color and pair with whatever is nearest in the other line',()=>{
 const s=start(6)
 assert.deepEqual([s.q[0],s.r[0],pair(s)],[3,0,true])
 assert.equal(labels(s).length,3)
 for(const a of [0,1,2]){
  const z=step(s,a)
  assert.deepEqual([z.miss,z.q.length,z.gain],[false,5,a?1:2])
 }
 assert.match(scene(s),/f3e3ff/)
 assert.doesNotMatch(scene(start(5)),/f3e3ff/)
 assert.equal(status(s),'Next up Pearl + Red ×2 · 12 left')
 for(const a of [0,1,2])assert.ok(won(step({...s,q:[3],r:[3]},a)))
 assert.ok([0,1,2,3,4,5].every(level=>![...start(level).q,...(start(level).r||[])].includes(3)))
})
