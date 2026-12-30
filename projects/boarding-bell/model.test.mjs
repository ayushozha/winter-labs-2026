import {test} from 'node:test'
import assert from 'node:assert/strict'
import {minutes,end,scenarios,regular,simulate,optimum,compare,csv,clock,readSchedule} from './model.mjs'

const normal=scenarios[0].arrivals
const empty=()=>Array(11).fill(0)
const sum=a=>a.reduce((v,x)=>v+x,0)

test('four regular trips, 57 riders, no extra seats in the optimum',()=>{
 const r=simulate(normal,16,regular(4))
 assert.deepEqual(r.plan,[3,5,8,10])
 assert.deepEqual([r.arrived,r.boarded,r.totalWait,r.waiting,r.longest],[57,57,425,0,15])
 const best=optimum(normal,16,4)
 assert.deepEqual(best.plan,[3,4,6,10])
 assert.equal(best.count,84)
 assert.equal(best.totalWait,255)
 assert.equal(best.longest,15)
 assert.equal(best.seats,r.seats)
 assert.equal((r.totalWait-best.totalWait)/r.totalWait,.4)
})
test('arrivals precede boarding at the same minute, FIFO keeps the oldest group first',()=>{
 const a=empty();a[0]=3;a[1]=6;a[10]=1
 const r=simulate(a,5,[1,10])
 assert.deepEqual(r.log[1].detail,[{arrival:0,riders:3,wait:5},{arrival:1,riders:2,wait:0}])
 assert.deepEqual(r.log[10].detail,[{arrival:1,riders:4,wait:45},{arrival:10,riders:1,wait:0}])
 assert.equal(r.totalWait,195)
 assert.equal(r.rollovers,1)
})
test('late surge shows unused early seats and gives priority to getting people on board',()=>{
 const a=scenarios[2].arrivals
 const r=simulate(a,16,regular(4)),best=optimum(a,16,4)
 assert.equal(r.waiting,18);assert.equal(best.waiting,0)
 assert.equal(r.arrived,58);assert.equal(r.seats,64)
 assert.deepEqual(best.plan,[6,8,9,10])
 assert.equal(best.longest,20)
 assert.equal(r.longest,10)
 assert.ok(compare(best,r)<0)
})
test('a stranded passenger accrues observed wait through the window only',()=>{
 const a=empty();a[8]=7;a[10]=8
 const r=simulate(a,4,[1,10])
 assert.equal(r.rideWait,40)
 assert.equal(r.totalWait,70)
 assert.equal(r.waiting,11)
 assert.equal(r.mean,70/15)
 assert.equal(r.meanBoarded,10)
})
test('zero demand has no mean, and all tied plans use a deterministic first schedule',()=>{
 const best=optimum(empty(),20,4)
 assert.equal(best.mean,null);assert.equal(best.meanBoarded,null)
 assert.equal(best.totalWait,0)
 assert.deepEqual(best.plan,[1,2,3,10])
 assert.equal(compare(best,best),0)
})
test('reject corrupt, out-of-bounds or unsorted records without altering the inputs',()=>{
 const a=empty(),p=[2,4,10]
 for(const v of [-1,.5,61,'0',null,NaN,Infinity,undefined])assert.throws(()=>simulate([v,...a.slice(1)],16,p))
 for(const v of [0,1,3.5,9,null])assert.throws(()=>regular(v))
 for(const v of [null,[1],[],[1,2,3],[2,2,10],[0,2,10],[4,3,10],[4.5,10]])assert.throws(()=>simulate(a,12,v))
 for(const v of [NaN,-3,3,41,5.1])assert.throws(()=>optimum(a,v,3))
 assert.throws(()=>simulate([],16,p))
 assert.deepEqual(a,empty());assert.deepEqual(p,[2,4,10])
})
test('round-trip a strict schedule and produce a spreadsheet with numeric logs only',()=>{
 const data={version:1,arrivals:normal,capacity:16,plan:regular(4)}
 const copy=readSchedule(JSON.stringify({...data,name:'student records'}))
 assert.deepEqual(Object.keys(copy),['arrivals','capacity','plan'])
 assert.deepEqual(copy.arrivals,normal)
 for(const v of ['{','null','{}',JSON.stringify({...data,version:2}),'0'.repeat(8193)])assert.throws(()=>readSchedule(v))
 const rows=csv(simulate(normal,16,regular(4))).trim().split('\r\n')
 assert.equal(rows.length,12);assert.equal(rows.at(-1).split(',').at(-1),'425')
 assert.equal(clock(0),'9:00');assert.equal(clock(10),'9:50')
 assert.equal(rows[1].split(',').length,9)
})

// An independent individual-passenger model enumerates bit masks. It does not use the production queue.
function oracle(a,cap,trips){
 let count=0,winner
 for(let mask=0;mask<512;mask++){
  const plan=Array.from({length:9},(_,i)=>i+1).filter((_,i)=>mask&(1<<i)).concat(end)
  if(plan.length!==trips)continue
  count++
  const people=a.flatMap((n,at)=>Array(n).fill(at))
  let first=0,delay=0,longest=0
  for(const d of plan){
   for(let seat=0;seat<cap&&first<people.length&&people[first]<=d;seat++){
    const delta=(d-people[first++])*minutes
    delay+=delta;longest=Math.max(longest,delta)
   }
  }
  const left=people.slice(first)
  delay+=sum(left.map(x=>(end-x)*minutes))
  const key=[left.length,delay,longest,...plan].map(n=>String(n).padStart(7,'0')).join('-')
  if(!winner||key<winner.key)winner={key,plan,delay,left:left.length,longest}
 }
 return {...winner,count}
}
test('126 seeded cases agree with independent scheduling and every minute conserves riders',()=>{
 let seed=305
 function roll(){seed=(1664525*seed+1013904223)>>>0;return seed}
 for(let j=0;j<126;j++){
  const a=empty().map(()=>roll()%13),trips=2+(j%7),cap=4+roll()%37
  const b=optimum(a,cap,trips),o=oracle(a,cap,trips)
  assert.deepEqual(b.plan,o.plan)
  assert.deepEqual([b.waiting,b.totalWait,b.longest,b.count],[o.left,o.delay,o.longest,o.count])
  assert.equal(b.arrived,sum(a))
  for(const r of b.log){
   assert.equal(r.arrived,r.waiting+r.boarded)
   assert.equal(r.take+r.waiting,r.ready)
   assert.ok(r.take<=cap)
   assert.equal(sum(r.detail.map(d=>d.riders)),r.take)
  }
 }
})
