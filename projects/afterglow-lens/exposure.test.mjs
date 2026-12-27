import test from 'node:test'
import assert from 'node:assert/strict'
import './exposure.js'
const {bursts,judge,aim,side,begin,review,retake,keep,period}=Exposure
const box=[960,600]
for(const [index,x,y] of [[0,.334,.329],[1,.665,.385],[2,.465,.293]]){
  test('the main pattern at peak can reach 100 points for frame '+(index+1),()=>{
    const center={x:x*960,y:y*600}
    assert.equal(judge(...box,index*2.4,center,index).points,100)
    assert.equal(judge(...box,index*2.4+period*3,center,index).points,100)
    assert.ok(judge(...box,index*2.4-.5,center,index).points<90)
  })
}
test('a dark patch, wrong pattern or off-center burst is rejected',()=>{
  for(const [time,x,y,k] of [[0,.333,.329,2],[0,.85,.8,0],[2.38,.17,.329,0]]){
    assert.equal(judge(...box,time,{x:x*960,y:y*600},k).accepted,false)
  }
})
test('a centered secondary bloom still earns a smaller award',()=>{
  const score=judge(...box,2.74,{x:960*.389,y:600*.293},0)
  assert.ok(score.accepted && score.points<80)
})
test('the viewfinder stays in bounds on phones and wide screens',()=>{
  for(const [w,h] of [[320,568],[390,844],[960,600],[1320,745]]){
    const a=aim(w,h,-1,4*h),r=side(w,h)/2
    assert.equal(a.x,r);assert.equal(a.y,h-r)
    for(let i=0;i<3;i++){
      const target=bursts(w,h,i*2.4).find(b=>b.kind===i&&b.scale>.96)
      assert.equal(judge(w,h,i*2.4,aim(w,h,target.x,target.y),i).points,100)
    }
  }
})
test('rejected attempts cannot advance the roll, successful ones stay in order',()=>{
  const rejected=review(begin(),{accepted:false,points:17})
  assert.equal(keep(rejected),rejected)
  let s=retake(rejected)
  for(const points of [45,81,99])s=keep(review(s,{points,accepted:true}))
  assert.deepEqual(s.images.map(img=>img.points),[45,81,99])
  assert.equal(review(s,{accepted:true}),s)
  assert.equal(keep(s),s)
})
