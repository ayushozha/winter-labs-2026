import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {start,step,won,lost,labels,status,cause,charts} from './rules.mjs'
import {scene,mark} from './scene.mjs'
const solutions=[[0, 0, 1, 0, 0], [0, 1, 1, 1, 0, 0, 1, 0], [1, 0, 0, 1, 1, 1, 0, 0, 0, 1, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 1, 0, 0, 0], [0, 0, 1, 0, 0, 0, 0, 1, 0, 0], [0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 1, 0]]
const clean=/NaN|undefined|Infinity/
// Everything that decides the future of a state. wake and got only describe the move just made.
const key=s=>[s.l,s.x,s.y,s.r,s.n,s.cans].join()
const frozen=s=>Object.freeze({...s,rocks:Object.freeze([...s.rocks]),cans:Object.freeze([...s.cans]),wake:Object.freeze([...s.wake])})
const play=(l,moves)=>moves.reduce((s,a)=>step(s,a),start(l))
// Breadth-first search of a whole stage. Fuel drops on every move, so each state sits at one depth:
// shortest is the fewest moves that reach port and routes counts the move lists of that length.
function explore(l,allow=()=>true){
 const first=start(l),seen=new Map([[key(first),first]])
 let layer=new Map([[key(first),1]]),shortest=Infinity,routes=0
 for(let depth=0;layer.size;depth++){
  assert.ok(depth<40,'stage '+(l+1)+' never runs out of fuel, so the search cannot end')
  const next=new Map()
  for(const [k,ways] of layer){
   const s=seen.get(k)
   if(won(s)&&depth<=shortest){shortest=depth;routes+=ways}
   if(won(s)||lost(s))continue
   for(const a of [0,1]){
    const z=step(s,a)
    if(!allow(z))continue
    seen.set(key(z),z)
    next.set(key(z),(next.get(key(z))||0)+ways)
   }
  }
  layer=next
 }
 return {shortest,routes,states:[...seen.values()]}
}
assert.equal(solutions.length,charts.length)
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
 test('Stage '+(level+1)+' is winnable and its listed best is the shortest route',()=>{
  const {shortest,routes}=explore(level)
  assert.equal(shortest,charts[level].best)
  assert.equal(answer.length,shortest)
  assert.equal(routes,1,'one best route, so the target is not ambiguous')
  assert.ok(won(play(level,answer)))
 })
}
test('Charts are well formed',()=>{
 assert.equal(charts.length,7)
 assert.equal(new Set(charts.map(c=>c.name)).size,7)
 charts.forEach((c,l)=>{
  const cells=c.map.join('')
  assert.match(cells,/^[.#BL^>v<+]{20}$/)
  assert.ok(c.map.length===4&&c.map.every(row=>row.length===5))
  assert.equal(cells.split('B').length,2)
  assert.equal(cells.split('L').length,2)
  assert.equal(!!c.tip,l>2,'later charts explain what is new')
  assert.ok(!c.tip||c.tip.length<150)
 })
 assert.deepEqual(charts.map(c=>/[\^>v<]/.test(c.map.join(''))),[false,false,false,true,true,false,true])
 assert.deepEqual(charts.map(c=>c.map.join('').includes('+')),[false,false,false,false,false,true,true])
})
test('The first three stages keep their original starts and scene art',()=>{
 const original=[{x:1,y:3,tx:3,ty:1,r:0,n:5,rocks:[4,9,12,18]},{x:3,y:3,tx:1,ty:1,r:0,n:8,rocks:[7,9,14,17]},{x:0,y:3,tx:3,ty:0,r:0,n:11,rocks:[6,8,10,18]}]
 // sha256 prefixes of the scene markup over every reachable state, recorded from the build the film used
 const art=['5e58128a2384d28d','a0df3c82858a00ce','e2b01c017a227acb']
 original.forEach((want,l)=>{
  const s=start(l)
  assert.deepEqual({x:s.x,y:s.y,tx:s.tx,ty:s.ty,r:s.r,n:s.n,rocks:[...s.rocks].sort((a,b)=>a-b)},want)
  assert.deepEqual([s.flow,s.cans,s.wake,s.got],['.'.repeat(20),[],[],0])
  const states=new Map(explore(l).states.map(z=>[[z.l,z.x,z.y,z.r,z.n].join(),z])),hash=createHash('sha256')
  for(const k of [...states.keys()].sort())hash.update(k+'\n'+scene(states.get(k))+'\n')
  assert.equal(hash.digest('hex').slice(0,16),art[l])
 })
})
test('Every reachable state of every stage is sound',()=>{
 charts.forEach((c,l)=>{
  const {states}=explore(l)
  assert.ok(states.length>30)
  for(const s of states){
   assert.ok(!(won(s)&&lost(s)))
   assert.equal(lost(s),!!cause(s))
   assert.equal(!!mark(s),lost(s),'only a loss is marked on the chart')
   assert.ok(status(s).length>3)
   assert.doesNotMatch(status(s)+scene(s)+mark(s),clean)
   assert.ok(s.wake.length<20,'no current runs in a circle')
   assert.ok(s.n>=0&&s.n<=c.fuel+3)
   if(!lost(s))assert.equal(s.flow[5*s.y+s.x],'.','the boat never comes to rest on a current')
  }
 })
})
test('step never changes the state it is given',()=>{
 charts.forEach((c,l)=>{
  for(const s of explore(l).states){
   const before=JSON.stringify(s),hard=frozen(s)
   for(const a of [0,1]){
    const z=step(hard,a)
    assert.notEqual(z,hard)
    assert.equal(z.n,s.n-1+z.got)
    assert.deepEqual(step(s,a),z)
   }
   assert.equal(JSON.stringify(s),before)
  }
 })
})
test('A stage is lost on a reef, off any edge of the chart or with an empty tank',()=>{
 const reef=play(0,[1,0,0])
 assert.deepEqual([reef.n,cause(reef),lost(reef)],[2,'reef',true])
 assert.match(status(reef),/^Aground on the reef at D4\./)
 assert.match(mark(reef),/AGROUND/)
 const sea={...start(0),rocks:[],n:9}
 for(const [x,y,r,edge] of [[2,0,0,'north'],[4,2,1,'east'],[2,3,2,'south'],[0,2,3,'west']]){
  const gone=step({...sea,x,y,r},0)
  assert.equal(cause(gone),'chart')
  assert.match(status(gone),new RegExp('^You sailed off the '+edge+' edge'))
  assert.match(mark(gone),/OFF THE CHART/)
 }
 const dry=play(0,[1,1,1,1,1])
 assert.deepEqual([dry.n,cause(dry)],[0,'fuel'])
 assert.match(status(dry),/^Out of fuel at B4, short of port D2\./)
 assert.match(mark(dry),/OUT OF FUEL/)
 // reaching port on the last unit of fuel is a win, not a loss
 const home=play(0,solutions[0])
 assert.deepEqual([home.n,won(home),lost(home),cause(home),mark(home)],[0,true,false,'',''])
 assert.equal(status(home),'Safe in port.')
 assert.equal(status(start(0)),'5 fuel · Facing north · Port D2')
})
test('A current carries the boat to its end for free and never turns it',()=>{
 const ride=step(start(3),0)
 assert.deepEqual([ride.x,ride.y,ride.r,ride.n,ride.wake],[0,2,0,7,[13,12,11]])
 assert.match(status(ride),/^The current carried you to A3\. 7 fuel · Facing north/)
 assert.match(scene(ride),/stroke-dasharray/)
 assert.doesNotMatch(scene(start(3)),/stroke-dasharray/)
 assert.equal(scene(start(3)).split('class="flow"').length,4)
 // sailing against the arrows spends the fuel and puts the boat back where it was
 const against=step(step(ride,1),0)
 assert.deepEqual([against.x,against.y,against.r,against.n],[0,2,1,5])
 // stage 5: the tempting stream ends on a reef
 const wrecked=play(4,[0,1,0])
 assert.deepEqual([wrecked.x,wrecked.y,cause(wrecked)],[0,1,'reef'])
 assert.match(status(wrecked),/^The current drove you onto the reef at A2\./)
 // stage 7: the tide across the harbor mouth runs off the chart
 const swept=play(6,[1,1,1,0])
 assert.deepEqual([swept.y,cause(swept),swept.wake],[4,'chart',[17]])
 assert.match(status(swept),/^The current swept you off the south edge/)
 // a stream that ends at the lighthouse wins
 const slid=play(4,solutions[4])
 assert.deepEqual([won(slid),slid.wake],[true,[17,16]])
 assert.equal(status(slid),'The current carried you in. Safe in port.')
 for(const l of [3,4,6])assert.equal(explore(l,z=>!z.wake.length).shortest,Infinity,'stage '+(l+1)+' needs a current')
})
test('A fuel drum adds three fuel once and the drum stages cannot be finished without it',()=>{
 const before=play(5,[0,0,1,0]),after=step(before,0)
 assert.deepEqual([before.n,before.cans,after.n,after.cans,after.got],[3,[2],5,[],3])
 assert.match(status(after),/^Fuel drum aboard, \+3\. 5 fuel/)
 assert.match(scene(before),/\+3/)
 assert.doesNotMatch(scene(after),/\+3/)
 const empty=step({...after,x:1},0)
 assert.deepEqual([empty.x,empty.y,empty.n,empty.got],[2,0,4,0],'the same square gives nothing once the drum is aboard')
 // the short way round stage 6 runs dry one square from port
 const dry=play(5,[0,1,0,0,0,0,1])
 assert.deepEqual([dry.x,dry.y,cause(dry)],[4,1,'fuel'])
 for(const l of [5,6])assert.equal(explore(l,z=>!z.got).shortest,Infinity,'stage '+(l+1)+' needs its drum')
 assert.equal(explore(6).states.some(s=>won(s)&&s.cans.length),false)
})
