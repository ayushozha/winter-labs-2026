import test from 'node:test'
import assert from 'node:assert/strict'
import {start,step,won,lost,labels,status,stages,rule,describe} from './rules.mjs'
import {scene} from './scene.mjs'
const solutions=[[0, 3], [1, 4, 2], [0, 2, 3, 4], [3, 3], [1, 0, 0], [1, 2, 2, 3], [4, 5, 0], [5, 1, 1, 4, 4]]
const word=taps=>taps.map(i=>'ABCDEF'[i]).join('')
const play=(level,taps)=>[...taps].reduce((s,c)=>step(s,'ABCDEF'.indexOf(c)),start(level))
// Breadth-first search over positions (lit apples + owl). Returns the fewest taps that win and every answer of that length.
function shortest(level){
 let layer=new Map([['',start(level)]]),depth=0
 const key=s=>s.a.map(Number).join('')+s.o,seen=new Set([key(start(level))])
 while(layer.size&&depth<9){
  const wins=[...layer].filter(([,s])=>won(s)).map(([taps])=>taps)
  if(wins.length)return{taps:depth,answers:wins.sort()}
  const next=new Map()
  for(const [taps,s] of layer)labels(s).forEach((name,i)=>{if(name)next.set(taps+name,step(s,i))})
  // Drop positions already reached with fewer taps, but keep every route to a position first reached at this depth.
  const fresh=[...next].filter(([,s])=>!seen.has(key(s)))
  fresh.forEach(([,s])=>seen.add(key(s)))
  layer=new Map(fresh);depth++
 }
 return{taps:-1,answers:[]}
}
test('There are eight stages and each has a recorded answer',()=>{
 assert.equal(stages.length,8)
 assert.equal(solutions.length,stages.length)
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
   assert.doesNotMatch(scene(s),/NaN|undefined|Infinity/)
   const next=step(s,a)
   assert.equal(JSON.stringify(s),original)
   assert.notDeepEqual(next,s)
   assert.doesNotMatch(scene(next,true)+describe(next),/NaN|undefined|Infinity/)
   s=next
  }
  assert.ok(won(s),JSON.stringify(s))
  assert.doesNotMatch(scene(s),/NaN|undefined|Infinity/)
  assert.doesNotMatch(scene(s,true,true),/NaN|undefined|Infinity/)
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
 test('Search proves the fewest taps for stage '+(level+1)+' is '+stages[level].best,()=>{
  const found=shortest(level),g=stages[level]
  assert.equal(found.taps,g.best)
  assert.ok(g.best<=g.n,'the tap allowance covers the shortest answer')
  assert.ok(answer.length<=g.n&&won(play(level,word(answer))),'the recorded answer fits the allowance')
  if(answer.length===g.best)assert.ok(found.answers.includes(word(answer)))
  assert.ok(g.tip.length>10&&rule(level).startsWith('Light every apple.'))
 })
}
test('The first three stages keep their original starts and tap allowances',()=>{
 const lit=level=>start(level).a.map((v,i)=>v?'ABCDEF'[i]:'').join('')
 assert.deepEqual([0,1,2].map(lit),['','BCD','BCEF'])
 assert.deepEqual([0,1,2].map(level=>start(level).n),[2,3,4])
 assert.deepEqual([0,1,2].map(level=>shortest(level).answers),[['AD','BE','CF','DA','EB','FC'],['F'],['BC','CB','EF','FE']])
 assert.ok([0,1,2].every(level=>start(level).o<0&&labels(start(level)).join('')==='ABCDEF'))
})
test('Owl and frost stages allow no spare taps and have few shortest answers',()=>{
 for(let level=3;level<stages.length;level++)assert.equal(stages[level].n,stages[level].best)
 assert.deepEqual(shortest(3).answers,['DD'])
 assert.deepEqual(shortest(4).answers,['ABA','BAA'])
 assert.equal(shortest(5).answers.length,21)
 assert.deepEqual(shortest(6).answers,['EFA'])
 assert.deepEqual(shortest(7).answers,['FBBEE'])
})
test('A tap never changes the state it was given',()=>{
 const freeze=s=>{Object.freeze(s.a);if(s.m)Object.freeze(s.m.hit)&&Object.freeze(s.m);return Object.freeze(s)}
 for(let level=0;level<stages.length;level++){
  let s=freeze(start(level))
  for(const a of solutions[level]){
   const before=JSON.stringify(s),next=step(s,a)
   assert.deepEqual(step(s,a),next)
   assert.equal(JSON.stringify(s),before)
   s=freeze(next)
  }
 }
})
test('The apple under the owl never changes and the owl flies to the tapped tree',()=>{
 const s=start(3)
 assert.equal(s.o,0)
 const beside=step(s,1)
 assert.deepEqual(beside.m,{i:1,hit:[1,2],kept:0,from:0})
 assert.equal(beside.a[0],s.a[0])
 assert.equal(beside.o,1)
 const under=step(beside,1)
 assert.deepEqual(under.m.hit,[0,2])
 assert.equal(under.a[1],beside.a[1])
 const away=step(s,3)
 assert.deepEqual(away.m,{i:3,hit:[2,3,4],kept:-1,from:0})
 assert.match(describe(beside),/owl kept A unchanged/)
 assert.match(status(beside),/Owl on B/)
 assert.doesNotMatch(status(start(0))+describe(step(start(0),0)),/[Oo]wl/)
})
test('Tap order matters once the owl arrives',()=>{
 assert.deepEqual(play(2,'BC').a,play(2,'CB').a)
 assert.notDeepEqual(play(5,'BC').a,play(5,'CB').a)
 assert.ok(won(play(4,'BAA'))&&!won(play(4,'AAB')))
 assert.ok(won(play(0,'AD'))&&won(play(0,'DA')))
})
test('Frosted trees cannot be tapped but still flip with a neighbor',()=>{
 const s=start(6)
 assert.deepEqual(labels(s),['A','B','','D','E','F'])
 assert.equal(step(s,2),s)
 assert.equal(step(s,9),s)
 assert.notEqual(step(s,3).a[2],s.a[2])
 assert.deepEqual(labels(start(7)).filter(Boolean),['B','E','F'])
 assert.match(rule(6),/Frosted trees cannot be tapped/)
 assert.doesNotMatch(rule(5)+rule(0),/[Ff]rost/)
 assert.equal(shortest(7).answers.every(taps=>!/[ACD]/.test(taps)),true)
})
test('Running out of taps loses and the status names the dark apples',()=>{
 const s=play(3,'AA')
 assert.ok(lost(s)&&!won(s))
 assert.equal(status(s),'No taps left: D still dark. Undo or try again.')
 assert.match(status(play(5,'ABCD')),/No taps left: [A-F, and]+ still dark/)
 assert.ok(!lost(play(3,'A'))&&!lost(play(3,'DD')))
 assert.equal(status(play(3,'D')),'1 tap left · Lit trees A B D F · Owl on D')
 assert.equal(status(play(3,'DD')),'The orchard is awake.')
})
test('The scene draws the owl, its guard ring, frost and tappable trees',()=>{
 const count=(art,part)=>art.split(part).length-1
 assert.equal(count(scene(start(0)),'data-t='),6)
 assert.equal(count(scene(start(3)),'data-t='),7)
 assert.equal(count(scene(start(6)),'data-t='),6)
 assert.equal(count(scene(start(7)),'data-t='),3)
 assert.equal(count(scene(start(3)),'stroke-dasharray'),1)
 assert.equal(count(scene(start(0)),'stroke-dasharray'),0)
 const moved=scene(step(start(3),1),true)
 assert.match(moved,/class="owl" style="--dx:-182\.7px;--dy:-85\.5px"/)
 assert.equal(count(moved,'class="hit"'),2)
 assert.equal(count(moved,'class="kept"'),1)
 assert.doesNotMatch(scene(step(start(3),1)),/class=/)
})
