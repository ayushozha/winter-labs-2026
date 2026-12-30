import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {start,step,won,lost,labels,status,why,par,tip,count} from './rules.mjs'
import {scene} from './scene.mjs'
const solutions=[[0, 2, 1, 2], [1, 0, 2, 2], [2, 1, 0, 2], [0, 1, 2, 0], [1, 2, 0, 0, 0], [1, 0, 0, 2, 0], [0, 0, 0, 0, 2], [0, 0, 0, 0, 1, 0]]
const clean=/NaN|undefined|Infinity/
const moves=s=>won(s)||lost(s)?[]:[0,1,2].filter(i=>labels(s)[i])
const walk=(s,visit)=>{visit(s);for(const i of moves(s))walk(step(s,i),visit)}
const fly=(s,...keys)=>keys.reduce(step,s)
// Fewest wind switches on any winning flight from a state.
const switches=(s,used=0)=>won(s)?used:Math.min(Infinity,...moves(s).map(i=>{const z=step(s,i);return switches(z,used+(z.w!==s.w))}))
// Breadth-first search over every position, wind and seed set: the fewest jumps to a full nest, or 0.
const shortest=s=>{
 const seen=new Set()
 for(let tier=[s],jumps=1;tier.length;jumps++){
  const next=[]
  for(const a of tier)for(const i of moves(a)){
   const z=step(a,i),id=[z.x,z.w,z.food]+''
   if(won(z))return jumps
   if(!seen.has(id)){seen.add(id);next.push(z)}
  }
  tier=next
 }
 return 0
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
}
test('Every stage is winnable and the listed answer is a shortest one',()=>{
 assert.equal(count,8)
 const fewest=[4,4,4,4,5,5,5,6]
 for(let level=0;level<count;level++){
  assert.equal(shortest(start(level)),fewest[level],'stage '+(level+1))
  assert.equal(par(level),fewest[level])
  assert.equal(solutions[level].length,fewest[level])
  assert.ok(start(level).n>=fewest[level])
 }
})
test('The first three stages keep their layouts, labels, losing rule and drawings',()=>{
 const layouts=[[[1,4,6],[2,5,7]],[[2,3,6],[1,4,8]],[[3,5,6],[2,4,7]]],drawn=createHash('sha256')
 for(const[level,[food,bad]]of layouts.entries()){
  assert.deepEqual(start(level),{l:level,x:0,food,bad,n:4,w:0,vane:[]})
  assert.equal(tip(level),'')
  walk(start(level),s=>{
   drawn.update(scene(s))
   assert.equal(lost(s),!won(s)&&(s.bad.includes(s.x)||s.n===0||s.x===9||s.food.some(f=>f<s.x)))
   assert.deepEqual(labels(s),['Hop 1','Skip 2','Soar 3'].map((name,i)=>s.x+i>=9?'':name))
  })
 }
 assert.equal(drawn.digest('hex'),'7416a2e17c2e714dfab9aa4b3d6e946750b9fce8fedbdbbc74ecacf6540cf05c')
})
test('step never changes the state it is given',()=>{
 const freeze=s=>Object.freeze({...s,food:Object.freeze([...s.food]),bad:Object.freeze([...s.bad]),vane:Object.freeze([...s.vane])})
 for(let level=0;level<count;level++)walk(freeze(start(level)),s=>{
  const before=JSON.stringify(s)
  for(const i of moves(s)){
   const z=freeze(step(s,i))
   assert.notEqual(z,s)
   assert.equal(z.n,s.n-1)
   assert.deepEqual(step(s,i),z)
  }
  assert.equal(JSON.stringify(s),before)
 })
 assert.notEqual(start(3).food,start(3).food)
})
test('Each way to lose is detected and explained',()=>{
 const cases=[
  [fly(start(0),1),'thorn',/thorn on branch 2/],
  [fly(start(0),2),'missed',/seed at 1 was left behind/],
  [{...start(0),x:8},'missed',/seeds at 1, 4, 6 were left behind/],
  [{...start(0),x:6,food:[],n:0},'tired',/Wings tired on branch 6/],
  [fly(start(4),2,2,1),'early',/seeds at 7, 8 are still out there/],
  [fly(start(5),1,1,2),'stuck',/overshoots the nest from branch 8/]
 ]
 for(const[s,reason,text]of cases){
  assert.equal(why(s),reason)
  assert.ok(lost(s)&&!won(s))
  assert.match(status(s),text)
  assert.deepEqual(moves(s),[])
 }
 for(let level=0;level<count;level++)walk(start(level),s=>{
  assert.equal(lost(s),!!why(s))
  assert.ok(!(won(s)&&lost(s)))
  if(!moves(s).length)assert.ok(won(s)||lost(s),'a live state always has a move')
 })
})
test('Weathervanes switch the tailwind and change how far each jump goes',()=>{
 const calm=fly(start(3),0)
 assert.deepEqual([calm.x,calm.w],[1,0])
 assert.deepEqual(labels(calm),['Hop 1','Skip 2','Soar 3'])
 const windy=step(calm,1)
 assert.deepEqual([windy.x,windy.w],[3,1])
 assert.deepEqual(labels(windy),['Hop 2','Skip 3','Soar 4'])
 assert.match(status(windy),/Tailwind/)
 assert.match(scene(windy),/class="gust"/)
 assert.equal(step(windy,2).x,7)
 assert.deepEqual(labels(step(windy,2)),['Hop 2','',''])
 const again=fly(start(4),1,2)
 assert.deepEqual([again.x,again.w],[6,0])
 assert.doesNotMatch(scene(again),/class="gust"/)
 for(let level=3;level<count;level++)assert.ok(tip(level).length>20)
 assert.deepEqual(solutions.map((_,level)=>switches(start(level))),[0,0,0,1,2,2,3,3])
 for(const level of[3,6])assert.equal(shortest({...start(level),vane:[]}),0,'three thorns in a row need a tailwind')
})
test('Drawings stay well formed with the hop, missed-seed and dusk options',()=>{
 for(let level=0;level<count;level++)walk(start(level),s=>{
  for(const i of moves(s)){
   const z=step(s,i),art=scene(z,{from:s.x,miss:z.food,end:won(z)})
   assert.doesNotMatch(art,clean)
   assert.match(art,/class="hop"/)
   assert.equal((art.match(/<g/g)||[]).length,(art.match(/<\/g>/g)||[]).length)
  }
 })
})
