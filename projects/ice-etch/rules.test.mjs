import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {start,step,won,lost,labels,status,stages,tell} from './rules.mjs'
import {scene,finale} from './scene.mjs'

const film=[[1, 2, 3], [2, 1, 0, 3], [0, 3, 2, 1, 0]]
const safe=svg=>assert.doesNotMatch(svg,/NaN|undefined|Infinity/)
const play=(s,moves)=>moves.reduce(step,s)
// Frozen states make any mutation inside step throw, so every search below also proves step is pure.
const freeze=s=>{Object.values(s).forEach(v=>Array.isArray(v)&&Object.freeze(v));return Object.freeze(s)}
const key=s=>JSON.stringify([s.x,s.y,s.stars,s.thin,[...s.open].sort()])
// Breadth-first search of everything reachable inside the allotted slides. The first win met is a shortest one.
function search(level){
 const first=freeze(start(level)),seen=new Map([[key(first),first]])
 let layer=[{s:first,path:[]}],shortest
 while(layer.length){
  const next=[]
  for(const {s,path} of layer)labels(s).forEach((name,i)=>{
   if(!name)return
   const z=freeze(step(s,i))
   if(won(z))shortest??=[...path,i]
   if(won(z)||lost(z)||seen.has(key(z)))return
   seen.set(key(z),z)
   next.push({s:z,path:[...path,i]})
  })
  layer=next
 }
 return {shortest,live:[...seen.values()]}
}

for(const [level,stage] of stages.entries()){
 test('Stage '+(level+1)+' is winnable and its fewest slides is '+stage.par,()=>{
  const {shortest}=search(level)
  assert.ok(shortest,'no solution inside the allotted slides')
  assert.equal(shortest.length,stage.par)
  assert.ok(stage.par<=stage.n)
  let s=start(level)
  assert.equal(s.n,stage.n)
  assert.equal(won(s),false)
  for(const a of shortest){
   assert.ok(labels(s)[a])
   assert.equal(lost(s),false)
   assert.ok(status(s).length>3)
   const next=step(s,a)
   assert.equal(next.n,s.n-1)
   safe(scene(next))
   safe(scene(next,{from:s,lit:s.stars.filter(k=>!next.stars.includes(k))}))
   s=next
  }
  assert.ok(won(s),JSON.stringify(s))
  assert.equal(status(s),'The village lights are on.')
 })
 test('Every state reachable at stage '+(level+1)+' is sound',()=>{
  const {live}=search(level)
  for(const s of live){
   assert.ok(labels(s).some(Boolean),'boxed in at '+key(s))
   assert.ok(status(s).length>3)
   safe(scene(s))
   labels(s).forEach((name,i)=>{
    if(!name)return assert.equal(step(s,i),s)
    const z=step(s,i)
    assert.deepEqual(step(s,i),z)
    assert.notDeepEqual(z,s)
    assert.ok(!won(z)||!lost(z))
    assert.ok(z.stars.every(k=>s.stars.includes(k)))
    assert.ok(tell(s,z,i).length>3||z.fell)
    safe(scene(z))
    if(won(z)||lost(z))[0,1,2,3].forEach(j=>assert.equal(step(z,j),z))
   })
  }
 })
}

test('The three filmed stages keep their starts, solutions and art',()=>{
 const starts=[[1,0,[2,7,14],3],[0,0,[8,14,7,2],4],[2,3,[6,1,8,13,7],5]]
 let art=''
 film.forEach((moves,level)=>{
  let s=start(level)
  const [x,y,stars,n]=starts[level]
  assert.deepEqual([s.x,s.y,s.stars,s.n,s.drifts,s.thin],[x,y,stars,n,[],[]])
  art+=scene(s)
  for(const a of moves){s=step(s,a);art+=scene(s)}
  assert.ok(won(s)&&s.n===0)
 })
 assert.equal(createHash('sha256').update(art).digest('hex'),'e8d8b286717b092b1d29c3e41ec56155526197bc756b58824cac5f0a09ba6659')
})

test('step returns a new state and never changes the one it was given',()=>{
 stages.forEach((stage,level)=>{
  const s=freeze(start(level)),before=JSON.stringify(s)
  for(const i of [0,1,2,3]){
   const z=step(s,i)
   assert.equal(JSON.stringify(s),before)
   assert.equal(z===s,!labels(s)[i])
  }
  assert.notEqual(start(level).stars,start(level).stars)
  assert.deepEqual(start(level),JSON.parse(before))
 })
})

test('Running out of slides loses the stage',()=>{
 const s=play(start(0),[2,0,2])
 assert.equal(s.n,0)
 assert.equal(lost(s),true)
 assert.equal(won(s),false)
 assert.match(status(s),/^Out of slides with 3 stars unlit/)
 assert.match(status(play(start(0),[1,2,0])),/with 1 star unlit/)
})

test('A snowdrift stops a slide one tile short',()=>{
 const s=step(start(3),2)
 assert.deepEqual([s.x,s.y],[0,2])
 assert.deepEqual(labels(s),['W ↑','D →','',''])
 assert.equal(step(s,2),s)
 assert.equal(tell(start(3),s,2),'Slid down to a snowdrift.')
 const bank=step(start(3),1)
 assert.deepEqual([bank.x,bank.y],[3,0])
 assert.equal(tell(start(3),bank,1),'Slid right.')
 assert.equal(tell(bank,step(bank,2),2),'Slid down, lit 2 stars.')
})

test('Cracked ice holds once, breaks behind the skater, then is open water',()=>{
 const before=start(5),over=step(before,1)
 assert.deepEqual([over.x,over.y,over.thin,over.open,over.fell],[3,1,[],[6],false])
 assert.equal(tell(before,over,1),'Slid right, ice broke behind you.')
 assert.notEqual(scene(over),scene({...over,open:[],thin:[6]}))
 const splash=step(over,3)
 assert.deepEqual([splash.x,splash.y,splash.fell],[2,1,true])
 assert.equal(lost(splash),true)
 assert.equal(won(splash),false)
 assert.match(status(splash),/^Splash! The ice at C2 was already broken/)
 safe(scene(splash))
})

test('Standing on cracked ice is safe until the skater slides off it',()=>{
 const on=play(start(7),[2,1,0,3,2,3,0,1])
 assert.deepEqual([on.x,on.y],[3,1])
 assert.ok(on.thin.includes(7)&&!on.open.includes(7)&&!on.fell)
 const off=step(on,2)
 assert.ok(off.open.includes(7)&&!off.thin.includes(7)&&won(off))
})

test('Lighting the last star on the way into open water is still a loss',()=>{
 const s=step({x:0,y:0,stars:[2],n:3,drifts:[],thin:[],open:[3],fell:false},1)
 assert.deepEqual([s.x,s.stars,s.fell],[3,[],true])
 assert.equal(won(s),false)
 assert.equal(lost(s),true)
})

test('The easy three-star sweep on the last pond can no longer be finished',()=>{
 const sweep=step(start(7),1)
 assert.equal(sweep.stars.length,2)
 let layer=[sweep],wins=0
 for(let turn=0;turn<sweep.n;turn++)layer=layer.flatMap(s=>[0,1,2,3].map(i=>step(s,i)).filter(z=>z!==s&&!lost(z)&&!(won(z)&&++wins)))
 assert.equal(wins,0)
})

test('The end scene draws one star per cleared stage',()=>{
 for(const marks of [[0,0,0,0,0,0,0,0],[2,2,2,1,2,2,2,2],[1,1,1,1,1,1,1,1],[2,1,0,2,1,0,2,1]]){
  const svg=finale(marks)
  safe(svg)
  assert.equal(svg.split('★').length-1,marks.filter(Boolean).length)
 }
})
