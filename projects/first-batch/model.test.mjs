import test from 'node:test'
import assert from 'node:assert/strict'
import {makeBook,stock,dollar,usual,csv,score} from './model.mjs'

test('Stars and bars count and all constraints',()=>{
  for(let n=0;n<=16;n++){
    const {plans}=makeBook(stock,n)
    assert.equal(plans.length,(n+1)*(n+2)*(n+3)/6)
    assert.equal(new Set(plans.map(p=>p.x.join(','))).size,plans.length)
    assert.ok(plans.every(p=>p.trays<=n&&p.x.every(x=>x>=0)))
    assert.equal(usual(n).reduce((a,b)=>a+b),n)
  }
})
test('Default example has one unused tray and earns an extra $18.42 in expectation',()=>{
  const b=makeBook(),x=b.at(70)
  assert.deepEqual(x.plan.x,[3,4,2])
  assert.deepEqual(x.plan.amounts,[18,48,16])
  assert.equal(x.plan.clear.margin,17600)
  assert.equal(x.plan.rain.margin,19235)
  assert.equal(x.value,1874450)
  assert.equal(x.baseValue,1690250)
  assert.equal(dollar(x.value),'$187.45')
  assert.equal(dollar(x.delta),'$18.42')
  assert.equal(x.tied,1)
})
test('Every forecast interval, exact tie handling and the tenth tray',()=>{
  const b=makeBook()
  assert.deepEqual(b.steps.map(i=>[i.start,i.end,i.plan.x]),[[0,40,[4,3,3]],[41,47,[3,3,4]],[48,64,[3,4,3]],[65,100,[3,4,2]]])
  assert.equal(b.at(40).tied,2)
  assert.equal(b.at(50).plan.trays,10)
  assert.equal(b.at(70).value-score(b.at(50).plan,70),18000)
})
test('An independent dynamic program agrees with exhaustive search for 101 forecasts and changed inputs',()=>{
  for(const [items,cap] of [[stock,10],[stock.map(i=>({...i,cost:i.cost+110,rain:i.rain-3})),7]]){
    const b=makeBook(items,cap)
    for(let r=0;r<=100;r++){
      let dp=Array(cap+1).fill(0)
      for(const i of items){
        const prefix=[0]
        for(let t=1;t<=cap;t++){
          let cents=prefix.at(-1)
          for(let k=(t-1)*i.yield+1;k<=t*i.yield;k++)
            cents+=i.price*((k<=i.clear?100-r:0)+(k<=i.rain?r:0))-100*i.cost
          prefix.push(cents)
        }
        dp=dp.map((_,n)=>Math.max(...prefix.slice(0,n+1).map((v,k)=>dp[n-k]+v)))
      }
      assert.equal(b.at(r).value,dp[cap])
    }
  }
})
test('Boundary cases prefer no waste and reject invalid scenarios',()=>{
  assert.deepEqual(makeBook(stock,0).at(0).plan.x,[0,0,0])
  assert.equal(makeBook(stock.map(it=>({...it,cost:0,price:0}))).at(100).plan.trays,0)
  assert.equal(makeBook(stock.map(it=>({...it,clear:0,rain:0}))).at(50).value,0)
  assert.throws(()=>makeBook([],1))
  assert.throws(()=>makeBook(stock,2.2))
  assert.throws(()=>makeBook().at(101))
  assert.equal(csv(makeBook(),70).trim().split('\r\n').length,287)
})
