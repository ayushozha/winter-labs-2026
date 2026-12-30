import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {start,step,won,lost,labels,status,nights,rule,HUSH,bests} from './rules.mjs'
import {scene} from './scene.mjs'
const solutions=[[2, 3, 2], [2, 1, 0, 1], [1, 2, 3, 2, 1],
 [1, 2, HUSH, 1, 0], [2, HUSH, 3, 2, 1, 0], [1, HUSH, 0, 1, 2, 3, 2, HUSH, 3], [HUSH, 3, 2, HUSH, 3, 2, 1, 0, 1, HUSH, 0]]
const clean=/NaN|undefined|Infinity/
const freeze=o=>{Object.values(o).forEach(v=>v&&typeof v==='object'&&freeze(v));return Object.freeze(o)}
const play=(level,line)=>line.reduce(step,start(level))
// Breadth-first search over every legal action of a night: all winning lines (shortest first) and every state met.
const search=level=>{
 const wins=[],states=[]
 for(let pile=[[start(level),[]]];pile.length;){
  const next=[]
  for(const [s,line] of pile){
   states.push(s)
   if(won(s))wins.push(line)
   else if(!lost(s))labels(s).forEach((name,i)=>{if(name)next.push([step(s,i),[...line,i]])})
  }
  pile=next
 }
 return {wins,states}
}
// The plan a night-1 player brings to the frost: lock where it steps, hush only when that window is dark.
const reactive=level=>{
 let s=start(level)
 while(!won(s)&&!lost(s)){const x=s.x+s.v;s=step(s,s.lit[x]||!s.h?x:HUSH)}
 return won(s)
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

test('Every night is winnable and its shortest solution takes exactly its bells',()=>{
 assert.equal(nights,solutions.length)
 const lines=[1,1,1,2,1,1,1]
 for(let level=0;level<nights;level++){
  const {wins}=search(level)
  assert.equal(wins.length,lines[level],'winning lines on night '+(level+1))
  assert.equal(wins[0].length,start(level).n)
  assert.ok(wins.some(line=>line.join()===solutions[level].join()),'documented line wins night '+(level+1))
 }
})

test('Every reachable state draws and describes itself, and step never mutates its input',()=>{
 for(let level=0;level<nights;level++)for(const s of search(level).states){
  assert.ok(!(won(s)&&lost(s)))
  assert.ok(status(s).length>3)
  assert.doesNotMatch(status(s),clean)
  assert.doesNotMatch(scene(s),clean)
  const before=JSON.stringify(freeze(s))
  for(let i=0;i<6;i++)step(s,i)
  assert.equal(JSON.stringify(s),before)
 }
})

test('The first three nights are unchanged: same starts, same art for every state',()=>{
 assert.deepEqual([0,1,2].map(start),[{l:0,x:1,v:1,n:3,breach:false},{l:1,x:3,v:-1,n:4,breach:false},{l:2,x:0,v:1,n:5,breach:false}])
 // digests of scene() over each night's reachable states, recorded from the build the demo film used
 const film=['97dd6f9cc5f0b3a7','2c708156958303b6','12785216e963b042']
 film.forEach((digest,level)=>{
  const hash=createHash('sha256'),seen=new Set()
  for(const s of search(level).states){
   const {pick,...core}=s,key=JSON.stringify(core)
   if(!seen.has(key)){seen.add(key);hash.update(scene(s))}
  }
  assert.equal(hash.digest('hex').slice(0,16),digest)
  assert.equal(rule(level),'')
  assert.equal(labels(start(level)).join(''),'ABCD')
 })
})

test('A wrong lock lets it in and the status says which pane it took',()=>{
 const s=step(start(0),0)
 assert.ok(lost(s)&&!won(s))
 assert.match(status(s),/You locked A, but it went to C/)
 assert.match(status(step(start(4),0)),/You locked A, but it went to C/)
 assert.match(status(play(2,[1,2,3,2])),/^1 bell left/)
})

test('Frost: a lock that holds costs that window one light, and a dark window cannot hold',()=>{
 const s=step(start(3),1)
 assert.deepEqual(s.lit,[2,1,2,0])
 assert.equal(s.h,1)
 assert.match(status(s),/takes a light from B/)
 const edge=step(s,2)
 assert.deepEqual(labels(edge),['A','B','C','','Hush ×1'])
 for(let i=0;i<4;i++){
  const z=step(edge,i)
  assert.ok(lost(z))
  assert.deepEqual(z.lit,edge.lit)
  assert.match(status(z),/No light left at D/)
 }
 // spending a window's last light earlier makes the same window fatal later
 const spent=play(4,[2,1,0,HUSH])
 assert.equal(spent.lit[1],0)
 assert.ok(lost(step(spent,1)))
})

test('Frost: a hush spends a bell, takes no light, and turns it back unless a wall is behind it',()=>{
 const mid=play(3,[1,2])
 const hushed=step(mid,HUSH)
 assert.deepEqual([hushed.x,hushed.v,hushed.n,hushed.h],[mid.x,-mid.v,mid.n-1,0])
 assert.deepEqual(hushed.lit,mid.lit)
 assert.match(status(hushed),/listens and turns back/)
 assert.equal(labels(hushed)[HUSH],'')
 assert.equal(step(hushed,HUSH),hushed)
 assert.equal(step(hushed,1).x,1)
 const wall=step(start(4),HUSH)
 assert.deepEqual([wall.x,wall.v,wall.n,wall.h],[3,-1,5,0])
 assert.match(status(wall),/waits at the wall/)
 assert.equal(labels(start(0)).length,4)
 assert.ok(lost(step(start(0),HUSH)))
})

test('Each frost night opens with a line of its own, or a true hint once asked for',()=>{
 assert.equal(status(start(0),true),status(start(0)))
 for(const level of [3,4,5,6]){
  const said=status(start(level)),hint=status(start(level),true)
  assert.match(said,/ bells left\. Tracks at [A-D] heading /)
  assert.match(hint,/^Hint: /)
  assert.ok(said.length<=80&&hint.length<=80)
  // every pane the hint names for a hush is one where the documented line hushes
  let s=start(level)
  const hushedAt=new Set()
  for(const a of solutions[level]){if(a===HUSH)hushedAt.add('ABCD'[s.x]);s=step(s,a)}
  for(const pane of hint.split('.')[0].replace(/lock [A-D]/,'').match(/\b[A-D]\b/g))assert.ok(hushedAt.has(pane),hint)
  assert.equal(status(step(start(level),solutions[level][0]),true),status(step(start(level),solutions[level][0])))
 }
})

test('Frost changes the reasoning: locking where it steps and hushing only when forced stops working',()=>{
 assert.deepEqual([3,4,5,6].map(reactive),[true,false,false,false])
 // nights 5 to 7 have no light to spare: every light and every hush is used
 for(const level of [4,5,6]){
  const s=start(level),end=play(level,solutions[level])
  assert.equal(s.lit.reduce((a,b)=>a+b),s.n-s.h)
  assert.deepEqual([...end.lit,end.h],[0,0,0,0,0])
 }
})

test('Frost art shows the lights, the dark windows, the hush and the last dawn',()=>{
 const count=(art,what)=>art.split(what).length-1
 const begun=scene(start(3)),hushed=scene(play(3,[1,2,HUSH])),dawn=scene(play(6,solutions[6]))
 assert.equal(count(begun,'fill="#0c0a1699"'),1)
 assert.equal(count(begun,'fill="#3b2a3c"'),3*3+5+1)
 assert.equal(count(scene(start(6)),'fill="#3b2a3c"'),4*3)
 assert.deepEqual([hushed,begun,dawn].map(art=>count(art,'stroke="#ffebcc99"')),[2,0,0])
 assert.equal(count(dawn,'fill="#0c0a1699"'),0)
 assert.ok(count(dawn,'<circle')>count(scene(play(5,solutions[5])),'<circle'))
 assert.match(rule(3),/Hush/)
})

test('Saved results are read defensively',()=>{
 const none=Array(nights).fill(null)
 for(const raw of [undefined,null,'','{','[]','{"best":7}','{"best":"0000000"}'])assert.deepEqual(bests(raw),none)
 assert.deepEqual(bests('{"best":[0,2,-1,1.5,"3",null,4,9,9]}'),[0,2,null,null,null,null,4])
})
