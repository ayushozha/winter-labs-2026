import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {start,step,won,lost,labels,status,stages,intro} from './rules.mjs'
import {scene} from './scene.mjs'
const solutions=[[0, 2, 1], [3, 0, 2, 1], [2, 0, 3, 1, 0], [0, 3, 0, 4, 2], [1, 3, 0, 4, 3], [4, 2, 4, 4, 3, 3], [1, 0, 0, 4, 3], [2, 3, 1, 1, 3, 4, 0]]
const broken=/NaN|undefined|Infinity/
const play=(level,moves)=>moves.reduce((s,a)=>step(s,a),start(level))
const freeze=o=>{if(o&&typeof o==='object'){Object.values(o).forEach(freeze);Object.freeze(o)}return o}
// Breadth-first over every state that has not missed: the first layer holding a win is the shortest solution.
const shortest=level=>{
 let layer=[start(level)]
 const seen=new Set()
 for(let depth=0;layer.length;depth++){
  if(layer.some(won))return depth
  const next=[]
  for(const s of layer)for(let i=0;i<5;i++){
   const z=step(s,i),id=[z.x,z.t.length,z.spin].join()
   if(!lost(z)&&!seen.has(id)){seen.add(id);next.push(z)}
  }
  layer=next
 }
 return -1
}
// Every winning line of a stage, as lists of tilts.
const wins=(s,line=[])=>won(s)?[line]:lost(s)?[]:[0,1,2,3,4].flatMap(i=>wins(step(s,i),line.concat(i)))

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
        assert.doesNotMatch(scene(z),broken)
        next.push(z)
      })
    }
    pile=next
   }
 })
 test('Stage '+(level+1)+' is winnable, and the shortest win uses every return',()=>{
  assert.equal(shortest(level),start(level).t.length)
  assert.equal(shortest(level),answer.length)
  const all=wins(start(level))
  assert.equal(all.length,[2,4,2,2,1,1,2,2][level])
  assert.ok(all.some(line=>line.join()===answer.join()))
 })
}
test('There are eight stages, and each start is a fresh state',()=>{
 assert.equal(stages,8)
 assert.equal(solutions.length,stages)
 for(let l=0;l<stages;l++){
  const s=start(l)
  s.t.length=0
  s.lights.push(9)
  assert.deepEqual(start(l).lights,[])
  assert.equal(start(l).t.length,solutions[l].length)
 }
})
test('Stages 1 to 3 keep their starting states and their scene art',()=>{
 const rallies=[[1,1,2],[4,3,3,4],[2,1,3,4,3]],art=['a79923ff88716a92','99a11dbf9dcde52f','dc65d9cbb037da1e']
 for(let l=0;l<3;l++){
  let s=start(l),drawn=scene(s)
  assert.deepEqual(s,{x:2,t:rallies[l],last:null,miss:false,lights:[]})
  for(const a of solutions[l]){s=step(s,a);drawn+=scene(s)}
  assert.equal(createHash('sha256').update(drawn).digest('hex').slice(0,16),art[l])
  // No spin before stage 4: a bank is followed by a true Straight.
  const banked=step(start(l),3)
  assert.equal('spin' in banked,false)
  assert.equal(step(banked,2).x,banked.x)
  assert.equal(intro(l),'')
 }
})
test('step leaves the state it was given untouched, hit or miss',()=>{
 for(let l=0;l<stages;l++){
  let s=freeze(start(l))
  for(const a of solutions[l]){
   for(let i=0;i<5;i++){const before=JSON.stringify(s);freeze(step(s,i));assert.equal(JSON.stringify(s),before)}
   s=freeze(step(s,a))
  }
 }
})
test('A miss ends the rally, keeps the target on show and says why',()=>{
 const s=step(start(0),3)
 assert.ok(lost(s)&&!won(s))
 assert.deepEqual([s.x,s.t,s.lights],[4,[1,1,2],[]])
 assert.equal(status(s),'Missed. Bank +2 landed on lane 5, but the target was lane 2.')
 assert.match(scene(s),/M-19 -19L19 19/)
 const late=play(0,[0,2,3])
 assert.ok(lost(late)&&!won(late))
 assert.equal(late.t.length,1)
 const wall=step(play(3,[0,3,0,4]),0)
 assert.equal(status(wall),'Missed. Left curved left on the spin, bounced off the wall and landed on lane 2, but the target was lane 1.')
})
test('From stage 4 a bank leaves spin and the next return curves one extra lane',()=>{
 for(let l=3;l<stages;l++)assert.equal(start(l).spin,0)
 const spun=play(3,[0,3])
 assert.deepEqual([spun.x,spun.spin],[3,1])
 assert.match(status(spun),/spin right/)
 assert.match(scene(spun),/>spin</)
 assert.deepEqual([step(spun,2).x,lost(step(spun,2))],[4,true])
 assert.match(status(step(spun,2)),/Straight curved right on the spin and landed on lane 5/)
 // Left cancels the spin, and only a bank leaves new spin behind.
 for(const i of [0,1])assert.deepEqual([step(spun,i).x,step(spun,i).spin,lost(step(spun,i))],[3,0,false])
 const left=play(3,[0,3,0,4])
 assert.deepEqual([left.x,left.spin],[1,-1])
 assert.match(status(left),/spin left/)
 assert.ok(won(step(left,2)))
})
test('Spin follows the last direction of travel, so a wall bounce flips it',()=>{
 const offRight=play(4,[1,3])
 assert.deepEqual([offRight.x,offRight.last[1],offRight.spin],[3,5,-1])
 const offLeft=play(4,[1,3,0,4])
 assert.deepEqual([offLeft.x,offLeft.last[1],offLeft.spin],[1,-1,1])
 // Spin is the only way to cross three lanes: the same bank misses without it.
 assert.ok(won(step(offLeft,3)))
 assert.ok(lost(step(play(4,[1,2,4,1]),3)))
 assert.match(scene(offLeft),/L38 284L226 142/)
 assert.equal(scene(offLeft).split('#8cd5ff77').length,3)
 assert.equal(scene(start(2)).includes('#8cd5ff77'),false)
})
test('A free ball accepts any lantern and lets the player choose lane and spin',()=>{
 const free=play(6,[1,0])
 assert.equal(free.t[0],-1)
 assert.match(status(free),/Free ball ★/)
 assert.equal(scene(free).split('stroke-dasharray="9 10"').length,6)
 const landings=[0,1,2,3,4].map(i=>step(free,i))
 assert.ok(landings.every(z=>!lost(z)&&z.t.length===2))
 assert.deepEqual(landings.map(z=>[z.x,z.spin]),[[1,0],[3,0],[2,0],[4,1],[0,-1]])
 assert.match(intro(6),/Free ball/)
 assert.match(intro(3),/Spin is on/)
})
test('Every reachable state has a status and a clean scene',()=>{
 let seen=0
 const visit=s=>{
  seen++
  assert.ok(status(s).length>3)
  assert.doesNotMatch(scene(s)+scene(s,true),broken)
  if(!won(s)&&!lost(s))for(let i=0;i<5;i++)visit(step(s,i))
 }
 for(let l=0;l<stages;l++)visit(start(l))
 assert.ok(seen>500,String(seen))
})
