import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {start,step,won,lost,labels,status,count,par,brief,face} from './rules.mjs'
import {scene} from './scene.mjs'
const solutions=[[0, 1, 2], [1, 2, 0, 1], [2, 1, 0, 2, 1], [3, 1], [2, 3, 2], [1, 2, 0, 1, 0], [1, 2, 1, 2, 1, 2, 1, 2]]
for (const [level,answer] of solutions.entries()){
 test('Finish stage '+(level+1)+' and verify every legal prefix',()=>{
  let s=start(level)
  assert.equal(!!won(s),false)
  for(const a of answer){
   assert.ok(labels(s)[a])
   const original=JSON.stringify(s)
   assert.ok(!lost(s))
   assert.ok(status(s).length>3)
   assert.doesNotMatch(scene(s),/NaN|undefined|Infinity/)
   const next=step(s,a)
   assert.equal(JSON.stringify(s),original)
   assert.notDeepEqual(next,s)
   s=next
  }
  assert.ok(won(s),JSON.stringify(s))
  assert.doesNotMatch(scene(s),/NaN|undefined|Infinity/)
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
        assert.doesNotMatch(scene(z),/NaN|undefined|Infinity/)
        next.push(z)
      })
    }
    pile=next
   }
 })
}

const clean=/NaN|undefined|Infinity/
const play=(s,moves)=>moves.reduce(step,s)
const tidy=(f,n=9)=>f?{a:[1,2,3,4],n,f:1}:{a:[1,2,3,4],n}
// Breadth-first search from a stage start with the flip budget lifted, using only the public rules:
// every arrangement the switches can reach, and the fewest flips to the first tidy one.
function search(level){
 const first={...start(level),n:99},seen=new Map([[first.a.join(),first]])
 let rim=[first],fewest=0
 for(let depth=1;rim.length;depth++){
  const next=[]
  for(const s of rim)labels(s).forEach((name,i)=>{
   const z=step(s,i)
   if(!name||seen.has(z.a.join()))return
   seen.set(z.a.join(),z)
   next.push(z)
   if(won(z)&&!fewest)fewest=depth
  })
  rim=next
 }
 return {fewest,reach:[...seen.values()]}
}
test('Every stage is winnable and par is its shortest solution',()=>{
 assert.equal(count,solutions.length)
 const fewest=solutions.map((answer,level)=>search(level).fewest)
 assert.deepEqual(fewest,[3,4,4,2,3,5,8])
 fewest.forEach((n,level)=>{
  assert.equal(par(level),n)
  assert.ok(n<=start(level).n,'the budget covers the shortest solution')
  assert.ok(solutions[level].length>=n&&solutions[level].length<=start(level).n)
 })
 assert.deepEqual(solutions.map((answer,level)=>search(level).reach.length),[24,24,24,384,384,384,384])
})
test('The three filmed stages keep their starts, status line and art',()=>{
 assert.deepEqual([0,1,2].map(start),[{a:[3,2,4,1],n:3},{a:[3,1,4,2],n:4},{a:[3,1,4,2],n:5}])
 assert.equal(status(start(0)),'3  ·  2  ·  4  ·  1     /     3 flips left')
 assert.deepEqual(labels(start(2)),['Flip 2','Flip 3','Flip 4'])
 const orders=[]
 const permute=(a,rest)=>{if(!rest.length)orders.push(a);rest.forEach((v,i)=>permute([...a,v],[...rest.slice(0,i),...rest.slice(i+1)]))}
 permute([],[1,2,3,4])
 // fingerprint of the original drawing of all 24 plain arrangements, taken before the fragile stages were added
 assert.equal(createHash('sha256').update(orders.map(a=>scene({a,n:1})).join()).digest('hex').slice(0,12),'5ab563a3d558')
})
test('step is pure and ignores switches that are not fitted',()=>{
 for(let level=0;level<count;level++){
  const s=start(level),copy=JSON.stringify(s)
  Object.freeze(s);Object.freeze(s.a)
  labels(s).forEach((name,i)=>{
   const z=step(s,i)
   assert.notEqual(z,s)
   assert.equal(z.n,s.n-1)
   assert.deepEqual(step(z,i).a,s.a,'throwing the same switch again undoes it')
  })
  for(const i of [labels(s).length,9,-1,1.5])assert.equal(step(s,i),s)
  assert.equal(JSON.stringify(s),copy)
 }
})
test('Running out of flips loses, and the status says why',()=>{
 const spent=play(start(0),[2,1,2])
 assert.ok(lost(spent)&&!won(spent))
 assert.equal(status(spent),'Out of flips! Parcels 1, 2, 3 and 4 are out of place. Undo a flip or try again.')
 assert.equal(status(play(start(3),[0,1,0,1])),'Out of flips! Parcels 1 and 2 are out of place. Undo a flip or try again.')
 assert.equal(status(play(start(4),[3,3,3,3,3])),'Out of flips! Parcels 1 and 4 are upside down. Undo a flip or try again.')
 assert.equal(status({a:[2,1,3,-4],n:0,f:1}),'Out of flips! Parcels 1 and 2 are out of place. Parcel 4 is upside down. Undo a flip or try again.')
 assert.match(status({a:[1,2,3,-4],n:1,f:1}),/4↓ {5}\/ {5}1 flip left$/)
 solutions.forEach((answer,level)=>{
  const done=play(start(level),answer)
  assert.ok(won(done)&&!lost(done),'winning on the last flip is still a win')
  assert.equal(status(done),'Ready for the chimney!')
 })
})
test('Fragile cargo turns over whatever a switch flips',()=>{
 assert.deepEqual(labels(tidy(1)),['Flip 2','Flip 3','Flip 4','Turn 1'])
 assert.deepEqual(labels(tidy(1)).map((name,i)=>step(tidy(1),i).a),[[-2,-1,3,4],[-3,-2,-1,4],[-4,-3,-2,-1],[-1,2,3,4]])
 assert.deepEqual(labels(tidy(0)).map((name,i)=>step(tidy(0),i).a),[[2,1,3,4],[3,2,1,4],[4,3,2,1]])
 assert.ok(!won({a:[1,2,3,-4],n:3,f:1}),'in order but upside down is not delivered')
 assert.deepEqual([-3,2].map(face),['3↓','2'])
 assert.equal(brief(0),brief(2))
 assert.match(brief(3),/upside down/)
 // stage 6 is the stage 1 scramble again, but the stage 1 answer now leaves three parcels upside down
 assert.deepEqual(start(5).a,start(0).a)
 assert.deepEqual(play(start(5),solutions[0]).a,[-1,-2,-3,4])
 assert.deepEqual(start(6).a,[-1,-2,-3,-4])
})
test('A place-the-biggest-first routine clears every fragile stage within its budget',()=>{
 // fetch parcel k to the front, tip it so the flip home lands it the right way up, then flip it home: no search, so the budgets are fair
 for(let level=3;level<count;level++){
  let s=start(level)
  const front=n=>{s=step(s,n>1?n-2:3)}
  for(let k=4;k>0;k--){
   const at=s.a.findIndex(v=>Math.abs(v)===k)
   if(s.a[at]===k&&at===k-1)continue
   if(at)front(at+1)
   if(k>1?s.a[0]>0:s.a[0]<0)front(1)
   if(k>1)front(k)
  }
  assert.ok(won(s)&&s.n>=0,'stage '+(level+1)+' ends '+JSON.stringify(s))
 }
})
test('Every reachable arrangement draws cleanly with every overlay',()=>{
 for(const level of [0,3]){
  for(const s of search(level).reach){
   const down=s.a.filter(v=>v<0).length
   assert.equal(scene(s).split('rotate(180 0 35)').length-1,down)
   assert.equal(scene(s,{lost:true}).split('#c83231" stroke-width="6"').length-1,s.a.filter((v,i)=>v!==i+1).length)
   assert.doesNotMatch(scene(s,{lost:true,finale:true})+status({...s,n:0})+status({...s,n:1}),clean)
   for(let moved=1;moved<=4;moved++){
    const art=scene(s,{moved})
    assert.equal(art.split('class="moved"').length-1,moved)
    assert.doesNotMatch(art,clean)
   }
  }
 }
})
