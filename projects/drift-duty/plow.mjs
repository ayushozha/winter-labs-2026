import {xy,position,dest} from './streets.mjs'
const heading={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}
export function renderer(c,map){
 const tau=Math.PI*2
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function circle(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 function shine(x,y,r,rgb,inset=0){
  const g=c.createRadialGradient(x,y,inset,x,y,r)
  g.addColorStop(0,rgb);g.addColorStop(1,'transparent')
  circle(x,y,r,g)
 }
 function path(value,fill,stroke,width=1){
  const p=new Path2D(value)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
 }
 function route(p,q){
  const x=q[0]-p[0],y=q[1]-p[1],d=Math.hypot(x,y)
  if(d<2)return
  c.save();c.translate(...p);c.rotate(Math.atan2(y,x))
  rect(-14,-22,d+22,44,'#132e57')
  rect(-11,-18,d+18,36,'#28477a')
  rect(-11,-12,d+18,24,'#1c3c66')
  for(let x=0;x<d-5;x+=13){
   c.save();c.translate(x,0)
   path('M-3 -16L4 -12L-3 -8M-3 16L4 12L-3 8',null,'#5774a1',3)
   rect(0,20,3,3,'#acc5eb');rect(5,-22,3,3,'#ccddff');c.restore()
  }
  c.restore()
 }
 function lamp(x,y,t){
  shine(x,y,53,'#ffca6b63')
  rect(x-3,y-4,6,9,'#ffe0a5')
  if(t%1<.8)rect(x-2,y-2,4,6,'#fffcd7')
 }
 function pin(i,hit,t){
  const x=[311,792,1289][i]
  c.save();c.translate(x,99+Math.sin(t*3+i)*4)
  c.scale(1.08,1.08)
  c.shadowColor='#111a39';c.shadowBlur=8;c.shadowOffsetY=4
  const bg=hit?'#7cface':'#ffc23f'
  path('M0 36L-22 6A26 26 0 1 1 22 6Z',bg,'#101b39',5)
  c.shadowBlur=0;c.shadowOffsetY=0
  if(hit)path('M-12 -7L-3 2L14 -17',null,'#073f39',7)
  else{
   c.textAlign='center';c.textBaseline='middle';c.fillStyle='#121c3a'
   c.font='800 40px Plow,sans-serif';c.fillText(String(i+1),0,-5)
  }
  c.restore()
  if(!hit){
   c.save();c.translate([328,803,1291][i],262)
   path('M-12 -2L0 12L12 -2Z','#ffd04c','#392640',3);c.restore()
  }
 }
 function barrier(id){
  const [p,q]=id.split(':').map(n=>xy(+n))
  const x=(p[0]+q[0])/2,y=(p[1]+q[1])/2
  c.save();c.translate(x,y)
  if(p[1]===q[1])c.rotate(Math.PI/2)
  rect(-41,-17,82,34,'#13284a');rect(-36,-12,72,24,'#fff1cb')
  for(let k=-35;k<25;k+=23){
   c.save();c.translate(k,0);path('M0 12L12 -12H24L12 12Z','#cf3921');c.restore()
  }
  rect(-28,-24,10,7,'#e2812a');rect(18,-24,10,7,'#e2812a')
  c.restore()
 }
 function crate(i,t){
  const [x,y]=xy(i)
  c.save();c.translate(x,y)
  shine(0,0,78,'#ffed90')
  rect(-36,-36,72,72,'#202c48');rect(-31,-30,62,60,'#cf7424')
  rect(-31,-31,62,49,'#ffc449')
  path('M-30 19L30 -29M30 19L-30 -29',null,'#df8428',7)
  circle(0,-5,18,'#143059');rect(-12,-8,24,6,'#fff5ca');rect(-3,-17,6,24,'#fff5ca')
  if(Math.sin(t*4)>.2)rect(-26,-27,44,4,'#ffef95')
  c.restore()
 }
 function plow(x,y,angle,snow,t){
  c.save();c.translate(x,y);c.rotate(angle)
  const beam=c.createLinearGradient(55,0,225,0)
  beam.addColorStop(0,'#fffaadda');beam.addColorStop(1,'#fff9bc00')
  path('M52 -13L238 -87V87L52 13Z',beam)
  c.shadowColor='#142342b6';c.shadowOffsetY=8;c.shadowBlur=13
  rect(-66,-33,117,66,'#0b1631');c.shadowOffsetY=0;c.shadowBlur=0
  for(const a of [-48,22])for(const b of [-40,25]){
   rect(a,b,25,15,'#0c1930')
   for(let j=0;j<4;j++)rect(a+1+j*6,b+2,3,11,'#465070')
  }
  rect(-62,-30,59,60,'#d97919')
  rect(-59,-26,41,52,'#5b351b')
  rect(-54,-21,34,42,'#ba6c2f')
  for(let j=0;j<4;j++)rect(-52+8*j,-21,4,42,'#eca044')
  rect(-63,-28,5,14,'#ff542a');rect(-63,14,5,14,'#ff542a')
  rect(-16,-35,45,70,'#5b3c23');rect(-13,-32,42,64,'#ffb722')
  rect(21,-28,28,56,'#e98719');rect(31,-24,16,48,'#ffb835')
  rect(-7,-27,32,54,'#132e4a');rect(2,-23,19,46,'#32678e')
  path('M0 3L20 -20V-9L0 14Z','#9bdbec')
  rect(-13,-30,20,60,'#ffb128');rect(-10,-28,12,54,'#ffd358')
  rect(-13,-13,17,26,'#6b421c')
  rect(-10,-10,12,20,'#ff7834')
  rect(-9,-8,10,8,'#fffbd1')
  for(const a of [-26,15]){rect(45,a,8,11,'#fff9bf');rect(53,a,5,10,'#38404e')}
  rect(57,-23,8,46,'#282d43')
  path('M60 -44L76 -49L81 45L63 40Z','#cc3c20','#382337',4)
  path('M77 -47L82 44',null,'#fff4e1',5)
  rect(63,-32,9,65,'#fa6332')
  shine(-5,-4,29+18*Math.sin(t*14),'#ffb522ef')
  if(snow)for(let i=0;i<29;i++){
   let f=(t*2.4+i*.283)%1
   c.globalAlpha=1-f
   rect(77+f*(26+Math.sin(i)*31),(i%2?1:-1)*(14+i%21+58*f)-f*(1-f)*16,6+i%7,5+i%6,i%2?'white':'#c8edff')
  }
  c.restore()
 }
 return function draw(l,s,m,f,dir,t,opts={}){
  c.save();c.imageSmoothingEnabled=false
  c.drawImage(map,0,0,1600,1000)
  for(const track of s.tracks){
   const [p,q]=track.split(':').map(n=>xy(Number(n)))
   route(p,q)
  }
  if(m)route(xy(m.from),position(m,f))
  for(const b of l.blocked)barrier(b)
  for(const n of l.sheds)crate(n,t)
  for(let i=0;i<3;i++)pin(i,s.done&(1<<i),t)
  for(const [x,y] of [[538,201],[1090,202],[1484,388],[89,598],[1319,689],[551,871],[1212,866]])lamp(x,y,t)
  const p=m?position(m,f):xy(s.pos)
  const a=heading[dir],b=m?heading[m.d]:a
  const turn=Math.atan2(Math.sin(b-a),Math.cos(b-a))
  const angle=a+turn*Math.min(f*3.5,1)
  if(!opts.noArrows&&!m&&s.done!==7){
   for(const d of Object.keys(heading)){
    if(dest(l,s.pos,d)<0)continue
    c.save();c.translate(...p);c.rotate(heading[d]);c.translate(111+Math.sin(t*4)*4,0)
    circle(0,0,23,d===opts.hint?'#0c6552':'#092049bd')
    path('M-6 -12L7 0L-6 12',null,d===opts.hint?'#89ffb9':'white',5);c.restore()
   }
  }
  plow(p[0],p[1],angle,!!m&&!m.clear,t)
  for(let j=0;j<(opts.snow||230);j++){
   const speed=32+j%54,x=((j*781+Math.sin(j+t*.71)*27+t*19)%1710)-55,y=(j*493.17+t*speed)%1012-6
   c.globalAlpha=.28+(j%7)/11
   rect(x,y,2+j%4,2+j%4,'#f4fcff')
  }
  c.restore()
 }
}
