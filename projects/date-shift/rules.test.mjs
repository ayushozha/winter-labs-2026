import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,won,lost,labels,status,count,why,brief,told} from './rules.mjs'
import {scene,caption,planner} from './scene.mjs'
// One shortest route per stage: 0 is Day, 1 is Week.
const solutions=[[0, 1, 0], [1, 1, 0, 0], [1, 0, 0, 1, 1, 1],
 [0, 1, 1, 0, 1], [1, 0, 0, 1, 0, 0, 1], [0, 1, 1, 0, 0, 1, 0, 0],
 [1, 0, 1, 0, 1], [1, 1, 0, 0, 1, 0, 0], [1, 0, 0, 1, 1, 0, 0, 0, 0]]
const BAD=/NaN|undefined|Infinity/
const play=(level,moves)=>moves.reduce((s,i)=>step(s,i),start(level))
const times=(text,part)=>text.split(part).length-1
// Breadth-first search with the move budget lifted: the fewest moves that win from s0, or -1 when nothing does.
function shortest(s0){
 let layer=[{...s0,n:99}]
 const seen=new Set()
 for(let depth=0;layer.length;depth++){
  const next=[]
  for(const s of layer){
   if(won(s))return depth
   const key=s.d+'|'+s.stops
   if(lost(s)||seen.has(key))continue
   seen.add(key)
   next.push(step(s,0),step(s,1))
  }
  layer=next
 }
 return -1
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
        assert.equal(lost(z),!!why(z))
        assert.doesNotMatch(scene(z)+caption(z)+status(z)+brief(z)+told(s,z,i),BAD)
        next.push(z)
      })
    }
    pile=next
   }
 })
 test('Stage '+(level+1)+' can be won, and never in fewer moves than its budget',()=>{
  assert.equal(shortest(start(level)),start(level).n)
  assert.equal(answer.length,start(level).n)
 })
}
test('Nine stages: three months, played three ways',()=>{
 assert.equal(count,solutions.length)
 const all=solutions.map((_,l)=>start(l))
 assert.deepEqual(all.map(s=>s.m),[0,1,11,0,1,11,0,1,11])
 assert.deepEqual(all.map(s=>[!!s.stops.length,!!s.shut.length]),[...Array(3).fill([false,false]),...Array(3).fill([true,false]),...Array(3).fill([true,true])])
 // The first three stages are the original puzzles.
 assert.deepEqual(all.slice(0,3).map(s=>[s.m,s.d,s.goal,s.locked,s.n]),[[0,1,12,[8],3],[1,1,17,[2,9],4],[11,1,31,[2,15,23],6]])
 // Every marked date is a real day of its month, and errands are listed in date order before the target.
 for(const s of all){
  const days=new Date(Date.UTC(2026,s.m+1,0)).getUTCDate()
  for(const d of [s.goal,...s.locked,...s.stops,...s.shut])assert.ok(d>s.d&&d<=days,JSON.stringify(s))
  assert.deepEqual(s.stops,[...s.stops].sort((a,b)=>a-b).filter(d=>d<s.goal))
 }
})
test('step is pure: frozen states survive every move',()=>{
 const freeze=s=>Object.freeze({...s,locked:Object.freeze([...s.locked]),stops:Object.freeze([...s.stops]),done:Object.freeze([...s.done]),shut:Object.freeze([...s.shut])})
 for(const level of solutions.keys()){
  let pile=[freeze(start(level))]
  while(pile.length){
   const s=pile.pop(),before=JSON.stringify(s)
   if(s.d>31)continue
   for(const i of [0,1]){
    const z=step(s,i)
    assert.notEqual(z,s)
    assert.equal(z.n,s.n-1)
    assert.ok(z.d>s.d)
    if(z.d<s.goal)pile.push(freeze(z))
   }
   assert.equal(JSON.stringify(s),before)
  }
  assert.deepEqual(start(level),start(level))
  assert.notEqual(start(level).locked,start(level).locked)
 }
})
test('A loss says why: crossed out, past the target, or out of moves',()=>{
 const cases=[[[1],'Thu 8 is crossed out.'],[[0,1,1],'Went past the target, Mon 12.'],[[0,0,0],'Out of moves on Tue 6, short of Mon 12.']]
 for(const [moves,reason] of cases){
  const s=play(0,moves)
  assert.ok(lost(s)&&!won(s))
  assert.equal(why(s),reason)
  assert.equal(status(s),'Missed the appointment. '+reason)
 }
 assert.equal(why(start(0)),'')
 assert.equal(why(play(0,solutions[0])),'')
 assert.equal(status(play(0,solutions[0])),'Right on time.')
 assert.equal(status(play(0,[0,1])),'Today 9 · Target 12 · 1 move left')
})
test('Errands: each ringed date must be visited, in order, before the target',()=>{
 let s=start(3)
 assert.deepEqual([s.stops,s.done],[[2,19],[]])
 assert.match(status(s),/Errand 2 · Target 26/)
 s=step(s,0)
 assert.deepEqual([s.d,s.stops,s.done],[2,[19],[2]])
 assert.ok(!lost(s))
 assert.match(told(start(3),s,0),/Errand done\.$/)
 // Jumping over an errand, or arriving at the target with one still open, loses.
 assert.equal(why(step(start(3),1)),'Went past the errand on Fri 2.')
 const early=play(3,[0,1,1,1,0])
 assert.equal(early.d,early.goal)
 assert.ok(!won(early)&&lost(early))
 assert.equal(why(early),'Reached the target before the errand on Mon 19.')
 // A Sunday errand can only be reached by Week.
 assert.deepEqual(step(start(4),1).done,[8])
 assert.equal(why(play(4,[0,0,0,0,0,0])),'Went past the errand on Sun 8.')
 const end=play(3,solutions[3])
 assert.deepEqual([end.stops,end.done],[[],[2,19]])
})
test('Closed days: Day skips them like a weekend, Week may land on them',()=>{
 const friday=play(6,[1,0,1])
 assert.equal(friday.d,16)
 const tuesday=step(friday,0)
 assert.equal(tuesday.d,20)
 assert.equal(told(friday,tuesday,0),'Day: Fri 16 → Tue 20, skipping the weekend and a closed day.')
 // Week lands on a closed Thursday without losing, and the next Day leaves over the other closed day and the weekend.
 const before=play(8,[1,0,0,1]),closed=step(before,1)
 assert.equal(closed.d,24)
 assert.ok(closed.shut.includes(24)&&!lost(closed))
 assert.match(told(before,closed,1),/Thu 24, a closed day\.$/)
 assert.deepEqual([step(closed,0).d,step(closed,0).done],[28,[9,17,28]])
 // Each closure is a shortcut: without it the stage needs one more move than its budget.
 for(const level of [6,7,8])assert.equal(shortest({...start(level),shut:[]}),start(level).n+1)
})
test('Scene: stages 1 to 3 keep the plain calendar, later stages add rings, ticks and shading',()=>{
 for(const level of [0,1,2]){
  let s=start(level)
  for(const a of [...solutions[level],0]){
   assert.doesNotMatch(scene(s),/stop|done|miss|shut|key/)
   s=step(s,a)
  }
 }
 assert.equal(scene(start(0)).split('<b class="').length-1,35)
 assert.equal(times(scene(start(0)),'<b class="today ">1</b>'),1)
 const errands=scene(start(3))
 assert.equal(times(errands,' stop">'),2)
 assert.match(errands,/<div class="key">Ringed dates are errands/)
 assert.match(scene(step(start(3),0)),/<b class="today  done">2<\/b>/)
 assert.match(scene(step(start(3),1)),/<b class=" miss">2<\/b>/)
 const closures=scene(start(8))
 assert.equal(times(closures,' shut">'),2)
 assert.match(closures,/Shaded dates are closed/)
 assert.equal(caption(start(8)),'December 2026. Today 1, target 31. Crossed out: 2, 16. Errands: 9, 17, 28. Closed: 24, 25.')
 assert.equal(caption(start(0)),'January 2026. Today 1, target 12. Crossed out: 8.')
})
test('Planner: one row per month, a dot for a clean stage, a number for slips',()=>{
 const months=solutions.map((_,l)=>start(l).m)
 const sheet=planner([0,2,0,1,2,0,0,0,0],months)
 assert.doesNotMatch(sheet,BAD)
 assert.equal(times(sheet,'class="clean">●'),6)
 assert.match(sheet,/<b>January<\/b><b class="clean">●<\/b><b>1<\/b><b class="clean">●<\/b><b>February<\/b><b>2<\/b><b>2<\/b>/)
 // Stages not finished yet show a dash instead of a result.
 assert.equal(times(planner([],months),'–'),9)
 assert.doesNotMatch(planner([],months),BAD)
 assert.equal(brief(start(8)),'Tue 1 to Thu 31 in 9 moves, with errands on Wed 9, Thu 17 and Mon 28.')
 assert.equal(brief(start(0)),'Thu 1 to Mon 12 in 3 moves.')
})
