import test from 'node:test'
import assert from 'node:assert/strict'
import {bridge,islands,contours,pathData,fileFor} from './stencil.mjs'

function sample(rows) {
  return [Uint8Array.from(rows.join(''), v=>v === '#' ? 1 : 0),rows[0].length,rows.length]
}
function area(polygons) {
  let sum = 0
  for (const points of polygons) for (let i=0;i<points.length;i++) {
    const [x,y] = points[i], [nx,ny] = points[(i+1)%points.length]
    sum += x*ny-nx*y
  }
  return sum/2
}
const ring = sample(['.........','..#####..','..#...#..','..#...#..','..#...#..','..#####..','.........'])
const two = sample(['...........','..#######..','..#.....#..','..#.....#..','..#######..','..#.....#..','..#.....#..','..#######..','...........'])
test('a loose center fills with ink when its paper falls out',()=>{
  const r = bridge(...ring,1,'auto',false)
  assert.equal(r.before,1)
  assert.equal(r.loose,1)
  assert.equal(r.cuts[31],0)
  assert.equal(r.ink[31],1)
  assert.equal(r.ink[0],0)
})
test('auto, vertical and horizontal bridge variants attach both counters',()=>{
  for(const direction of ['auto','vertical','horizontal']) for(const depth of [1,2,3]){
    const r = bridge(...two,depth,direction)
    assert.equal(r.before,2)
    assert.equal(r.loose,0)
    assert.deepEqual(r.ink,r.cuts)
    if(direction!=='auto') assert.ok(r.links.every(l=>l.vertical===(direction==='vertical')))
    assert.ok(r.links.every(l=>l.vertical ? l.right-l.left === depth : l.bottom-l.top === depth))
  }
})
test('a diagonal touch does not count as a paper connection',()=>{
  const shape = sample(['.....','..#..','.#.#.','..#..','.....'])
  assert.equal(islands(...shape).parts.length,1)
  assert.equal(bridge(...shape,1).loose,0)
  assert.equal(contours(...shape).length,4)
})
test('trace preserves area for every binary 3 by 3 interior',()=>{
  for(let n=0;n<512;n++){
    const m=new Uint8Array(25)
    for(let bit=0;bit<9;bit++) m[(1+Math.floor(bit/3))*5+bit%3+1]=(n>>bit)&1
    assert.equal(area(contours(m,5,5)),m.reduce((s,k)=>s+k,0))
    assert.equal(bridge(m,5,5,1).loose,0)
  }
})
test('counter contours and physical dimensions survive export without fonts',()=>{
  const curves = contours(...two)
  assert.equal(curves.length,3)
  const svg = fileFor(pathData(curves),11,9,110)
  assert.match(svg,/width="110mm" height="90.000mm"/)
  assert.match(svg,/fill-rule="evenodd"/)
  assert.doesNotMatch(svg,/font|script|image|<text/i)
})
test('bad margins, settings and paths are rejected',()=>{
  assert.throws(()=>bridge(...two,0))
  assert.throws(()=>bridge(...two,1,'other'))
  assert.throws(()=>islands(new Uint8Array([1]),3,3))
  assert.throws(()=>fileFor('<text>',10,10,100))
})
