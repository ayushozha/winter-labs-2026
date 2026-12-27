import test from 'node:test'
import assert from 'node:assert/strict'
import {demo,solve,rank,toCsv} from './model.mjs'

function check(data,res){
  assert.ok(res.ok)
  assert.equal(res.assignments.length,data.people.length)
  let first=0,second=0
  for(let r=0;r<2;r++){
    const count=[0,0,0]
    res.assignments.forEach((pair,i)=>{
      assert.notEqual(pair[0],pair[1])
      assert.ok([0,1,2].includes(pair[r]))
      const person=data.people[i]
      assert.notEqual(person.block,r*3+pair[r])
      count[pair[r]]++
      first+=Number(rank(person,pair[r])===1)
      second+=Number(rank(person,pair[r])===2)
    })
    assert.ok(count.every((k,j)=>k<=data.rooms[j].seats))
  }
  assert.equal(first,res.first)
  assert.equal(second,res.second)
}
function bruteForce(data){
  const slots=Array(6).fill(0)
  let best=null
  const n=data.people.length
  function visit(i,first,second){
    if(i===n){
      if(!best||first>best[0]||first===best[0]&&second>best[1])best=[first,second]
      return
    }
    const p=data.people[i]
    for(let a=0;a<3;a++)for(let b=0;b<3;b++){
      if(a===b||p.block===a||p.block===3+b||slots[a]===data.rooms[a].seats||slots[b+3]===data.rooms[b].seats)continue
      slots[a]++
      slots[b+3]++
      visit(i+1,first+Number(p.first===a||p.first===b),second+Number(p.second===a||p.second===b))
      slots[a]--
      slots[b+3]--
    }
  }
  visit(0,0,0)
  return best
}
test('demo and draw are reproducible and blocked slots are respected',()=>{
  const d=demo(), a=solve(d)
  check(d,a)
  assert.equal(a.first,8)
  assert.equal(a.second,8)
  assert.deepEqual(a,solve(d))
  assert.deepEqual(d,demo())
  d.draw=2
  const b=solve(d)
  check(d,b)
  assert.notDeepEqual(a.assignments,b.assignments)
  assert.deepEqual([a.first,a.second],[b.first,b.second])
})
test('one extra student pauses the plan until capacity permits a complete assignment',()=>{
  const d=demo()
  d.draw=2
  d.people.push({name:'Echo',first:2,second:0,block:2})
  assert.equal(solve(d).shortage,1)
  assert.throws(()=>toCsv(d),/Only complete/)
  d.rooms[0].seats++
  const r=solve(d)
  check(d,r)
  assert.deepEqual([r.first,r.second],[9,8])
  assert.deepEqual(r.assignments[8],[0,2])
})
test('enough total seats can still fail the no-repeat rule',()=>{
  const d=demo()
  d.rooms.forEach((room,i)=>{room.seats=[6,1,1][i]})
  assert.match(solve(d).reason,/only once/)
})
test('no partial schedule leaks through a slot conflict',()=>{
  const d=demo()
  d.people.forEach(p=>p.block=0)
  const answer=solve(d)
  assert.equal(answer.ok,false)
  assert.match(answer.reason,/blocked/)
  assert.equal(answer.assignments,undefined)
})
test('preference and alias validation protects exports',()=>{
  for(const bad of ['?','-2','=1','A, B','Name\n','']) {
    const d=demo()
    d.people[0].name=bad
    assert.throws(()=>toCsv(d),/16 letters/)
  }
  const d=demo()
  d.people[0].second=d.people[0].first
  assert.throws(()=>solve(d),/different preferences/)
  const csv=toCsv(demo()).trim().split('\r\n')
  assert.equal(csv.length,9)
  assert.equal(csv.every(r=>r.split(',').length===6),true)
  assert.equal(csv[1],'Fern,Stargazing,2,Paper lab,1,1')
})
test('exact results agree with an independent exhaustive search on 140 small instances',()=>{
  const draws=[1,19,277]
  let state=259
  function random(n){state=state*16807%2147483647;return state%n}
  for(let scenario=0;scenario<140;scenario++){
    const d=demo()
    d.people=d.people.slice(0,1+random(5))
    d.people.forEach(p=>{
      p.first=random(3)
      p.second=(p.first+1+random(2))%3
      p.block=random(7)-1
    })
    d.rooms.forEach(r=>{r.seats=1+random(3)})
    const optimum=bruteForce(d)
    for(const draw of draws){
      d.draw=draw
      const ans=solve(d)
      if(ans.ok)check(d,ans)
      assert.deepEqual(ans.ok?[ans.first,ans.second]:null,optimum)
    }
  }
})
test('full roster with strong competition maximizes its constrained first choices',()=>{
  const d=demo()
  d.people=Array.from({length:12},(_,i)=>({name:'Guest '+i,first:0,second:1,block:-1}))
  d.rooms.forEach(r=>r.seats=4)
  const a=solve(d)
  check(d,a)
  assert.deepEqual([a.first,a.second],[8,8])
})
