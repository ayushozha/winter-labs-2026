import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {value,neighbor,worst,bin,csv,pp,id} from './survey.mjs'
const {cells,metrics,audit}=JSON.parse(readFileSync(new URL('results.json',import.meta.url),'utf8'))
test('inventory and geometry reconcile',()=>{
  assert.equal(cells.length,audit.cells)
  assert.equal(cells.reduce((n,c)=>n+c.n,0),audit.retained)
  assert.equal(new Set(cells.map(id)).size,cells.length)
  assert.equal(new Set(cells.map(c=>c.fold)).size,5)
  assert(cells.every(c=>c.n>=25&&c.genera<=c.n&&c.curb<=c.n&&c.center[0]<-122))
})
test('boundary values enter the next error category',()=>{
  assert.deepEqual([0,.01999,.02,.04,.06,.0999,.1,1].map(n=>bin(n,'avg')),[0,0,1,2,3,3,4,4])
  assert.deepEqual([.05,.10,.14999,.25].map(n=>bin(n,'first')),[1,2,2,4])
})
test('aggregate and per-cell errors agree for all budgets and methods',()=>{
  for(const b of [5,10,15])for(let m=0;m<4;m++){
    const values=cells.map(c=>value(c,b,m,'avg'))
    assert(Math.abs(values.reduce((a,b)=>a+b,0)/cells.length-metrics[b].mae[m])<1e-6)
    assert.equal(values[worst(cells,b,m)],Math.max(...values))
    assert.equal(value(cells[0],b,m,'truth'),cells[0].truth)
  }
})
test('pair match by enumerating sampled pairs',()=>{
  for(const c of cells)for(const b of [5,10,15]){
    let same=0
    for(let i=0;i<b;i++)for(let j=0;j<i;j++)same+=+(c.draws[i]===c.draws[j])
    assert(Math.abs(value(c,b,0,'first')-same/(b*(b-1)/2))<=5.1e-7)
  }
})
test('keyboard navigates a sparse grid and respects its edges',()=>{
  const grid=[{x:0,y:0},{x:3,y:0},{x:0,y:2},{x:7,y:0}]
  assert.equal(neighbor(grid,0,1,0),1)
  assert.equal(neighbor(grid,0,0,1),2)
  assert.equal(neighbor(grid,0,-1,0),0)
  assert.equal(neighbor(grid,3,-1,0),1)
})
test('numeric CSV has a row per cell with the active method and percent units',()=>{
  const rows=csv(cells,15,2).trim().split('\r\n').map(r=>r.split(','))
  assert.equal(rows.length,cells.length+1)
  assert(rows.every(row=>row.length===14))
  assert.equal(rows[1][9],'Site forest')
  assert.equal(rows[1][10],pp(cells[0].truth))
  assert.equal(rows.at(-1)[12],pp(value(cells.at(-1),15,2,'avg')))
})
