import {test} from 'node:test'
import assert from 'node:assert/strict'
import './ice.js'
const {cells,center,id,named,tip,panes,start,missing,has,choose,solve,place,moves,stateKey}=globalThis.Loom

test('a 37-point pane has consistent axial neighbors in all six directions',()=>{
  assert.equal(cells.length,37)
  assert.equal(center,named('D4'))
  assert.equal(new Set(cells.map(p=>p.key)).size,37)
  assert.deepEqual(Array.from({length:7},(_,i)=>cells.filter(p=>p.r===i-3).length),[4,5,6,7,6,5,4])
  for(const [n,p] of cells.entries()){
    assert.equal(id(p.q,p.r),n)
    for(let d=0;d<6;d++){
      const adjacent=tip(n,d)
      if(adjacent>=0)assert.equal(tip(adjacent,(d+3)%6),n)
    }
  }
})
test('each pane starts with distinct uncollected amber and three moving tips',()=>{
  assert.equal(panes.length,8)
  for(const p of panes){
    const s=start(p)
    assert.equal(missing(s),p.stars.length)
    assert.equal(new Set(s.tips).size,3)
    assert.ok(p.stars.every(n=>n>=0&&n<37&&!has(s.ice,n)))
    assert.equal(s.arms.length,3)
  }
})
test('a straight branch collects both intermediate and terminal amber',()=>{
  const s=start(panes[0])
  const next=place(s,named('D5'),named('B5'))
  assert.equal(missing(s),6)
  assert.equal(missing(next),4)
  assert.deepEqual(s.stock,[2,2,1])
  assert.deepEqual(next.stock,[2,1,1])
  assert.equal(has(next.ice,named('C5')),true)
  assert.equal(has(next.amber,named('C5')),false)
  assert.notEqual(stateKey(s),stateKey(next))
})
test('rejects backtracking, launching from a midpoint, crossing and depleted lengths',()=>{
  const s=start(panes[0])
  assert.strictEqual(place(s,named('D5'),center),s)
  assert.strictEqual(place(s,named('C3'),named('C2')),s)
  assert.strictEqual(place(s,named('F2'),named('C5')),s)
  const a=place(s,named('F2'),named('F5'))
  assert.equal(a.stock[2],0)
  assert.equal(moves(a,3).length,0)
  assert.strictEqual(place(a,named('B2'),named('B5')),a)
})
test('tip pinning selects only branches from that source',()=>{
  const s=start(panes[0])
  for(const n of s.tips)for(const length of [1,2,3]){
    for(const [to,ray] of choose(s,length,n)){
      assert.equal(ray.from,n)
      assert.equal(ray.span,length)
      assert.equal(ray.to,to)
      assert.equal(ray.mask&s.ice,0n)
    }
  }
})
test('a trapped route has no continuation and undo restores one',()=>{
  const s=start(panes[0])
  const bad=place(s,named('D5'),named('D7'))
  assert.notStrictEqual(bad,s)
  assert.equal(solve(bad),null)
  assert.ok(solve(s))
})
test('legal, non-crossing solutions pass all eight boards and exhaust no negative stock',()=>{
  for(const p of panes){
    let s=start(p)
    const plan=solve(s)
    assert.ok(plan?.length,p.title)
    for(const move of plan){
      assert.equal(choose(s,move.span,move.from).get(move.to),move)
      assert.equal(move.mask&s.ice,0n)
      s=place(s,move.from,move.to)
      assert.ok(s.stock.every(n=>n>=0))
    }
    assert.equal(missing(s),0)
    assert.equal(moves(s).length,0)
    assert.deepEqual(solve(s),[])
  }
})
test('a changed first move never produces an invalid suggestion',()=>{
  for(const p of panes){
    const s=start(p)
    for(const m of moves(s)){
      let t=place(s,m.from,m.to)
      const path=solve(t)
      if(!path)continue
      for(const leg of path){
        assert.ok(moves(t).includes(leg))
        t=place(t,leg.from,leg.to)
      }
      assert.equal(missing(t),0)
    }
  }
})
