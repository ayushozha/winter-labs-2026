import {faces} from './geometry.mjs'
export const colors=['#ffbd29','#ff9275','#aad49c','#cab5e0','#cfab7a']
export function renderer(canvas,studio=false){
 const c=canvas.getContext('2d')
 let w,h,angle=-.57,pitch=.71,current,drag=null
 const noise=document.createElement('canvas');noise.width=noise.height=196
 const nc=noise.getContext('2d'),d=nc.createImageData(196,196)
 let seed=987
 for(let j=0;j<d.data.length;j+=4){
   seed=Math.imul(1664525,seed)+1013904223>>>0
   const n=seed>2147483647?255:15
   d.data.set([n,n,n,seed%28],j)
 }
 nc.putImageData(d,0,0)
 const fill=c.createPattern(noise,'repeat')
 const rotate=([x,y,z])=>{
   const u=Math.cos(angle)*x-Math.sin(angle)*y,v=Math.sin(angle)*x+Math.cos(angle)*y
   return [u,v*Math.sin(pitch)-z*Math.cos(pitch),v*Math.cos(pitch)+z*Math.sin(pitch)]
 }
 function color(hex,lum){
   const blend=n=>Math.round(lum<=1?n*lum:n+(255-n)*Math.min(1,lum-1))
   return 'rgb('+[1,3,5].map(i=>blend(parseInt(hex.slice(i,i+2),16))).join(',')+')'
 }
 function render(s,progress,idx,reset=false,view=null){
   if(reset){angle=-.57;pitch=.71}
   if(view){angle=view.angle;pitch=view.pitch}
   current=[s,progress,idx];draw()
 }
 function draw(){
   if(!current||!w||!h)return
   const [s,progress,idx]=current,card=colors[idx]
   const parts=faces(s,progress).map(f=>{
     const p=f.p.map(rotate)
     const z=p.reduce((sum,t)=>sum+t[2],0)/p.length
     return {...f,p,z}
   })
   const vertices=parts.flatMap(f=>f.p)
   const bound=axis=>{const q=vertices.map(p=>p[axis]);return [Math.min(...q),Math.max(...q)]}
   const [x0,x1]=bound(0),[y0,y1]=bound(1)
   const k=Math.min(w*.88/(x1-x0),h*.81/(y1-y0))
   const to=([x,y])=>[w/2+(x-(x0+x1)/2)*k,h*.48+(y-(y0+y1)/2)*k]
   const contour=p=>{c.beginPath();for(const v of p)c.lineTo(...to(v));c.closePath()}
   c.clearRect(0,0,w,h)
   c.save();c.shadowBlur=w*.042;c.shadowOffsetY=h*.065;c.shadowColor='#5f391064'
   contour(parts[0].p);c.fillStyle='#98783f';c.fill()
   c.shadowBlur=w*.016;c.shadowOffsetY=7;c.fill();c.restore()
   // A top view places the base beneath the walls. Back walls draw before corner tabs.
   parts.sort((a,b)=>(a.kind==='floor'?-1000:a.z)-(b.kind==='floor'?-1000:b.z))
   for(const part of parts){
     const {kind,p,sign}=part,base=kind==='floor'
     const facing=kind==='long'?sign*Math.cos(angle):sign*Math.sin(angle)
     const tone=base?1.04:1+(.11*facing+(kind==='tab'?.14:kind==='end'?.022:-.16))*progress
     const from=to(p[0]),end=to(p[2])
     const gradient=c.createLinearGradient(...from,...end)
     gradient.addColorStop(0,color(card,tone-.105));gradient.addColorStop(.47,color(card,tone+.06));gradient.addColorStop(1,color(card,tone-.048))
     c.save();contour(p);c.fillStyle=gradient;c.fill()
     c.clip();c.fillStyle=fill;c.fillRect(0,0,w,h)
     if(base){
       c.lineWidth=1;c.shadowColor='#703713a0';c.shadowBlur=progress*w*.048
       c.strokeStyle='rgba(105,56,1,'+progress*.72+')'
       for(let j=0;j<9;j++)c.stroke()
     }
     c.restore()
     c.lineWidth=Math.max(1,w*.0016);c.strokeStyle='rgba(255,253,221,.78)';c.stroke()
     if(!base){
       c.beginPath();c.moveTo(...to(p[0]));c.lineTo(...to(p[kind==='tab'?3:1]))
       c.strokeStyle='#4e2f002e';c.lineWidth=1;c.stroke()
     }
   }
 }
 function resize(){const f=Math.min(2,window.devicePixelRatio||1);w=canvas.clientWidth;h=canvas.clientHeight;canvas.width=w*f;canvas.height=h*f;c.setTransform(f,0,0,f,0,0);draw()}
 const tilt=v=>Math.min(1.49,Math.max(.28,v))
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,angle,pitch]}
 canvas.onpointermove=e=>{
   if(!drag)return
   angle=drag[2]+(e.clientX-drag[0])*.009;pitch=tilt(drag[3]+(e.clientY-drag[1])*.007)
   draw()
 }
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{
   if(!e.key.startsWith('Arrow'))return
   e.preventDefault()
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')angle+=e.key==='ArrowLeft'?-.12:.12
   else pitch=tilt(pitch+(e.key==='ArrowUp'?.1:-.1))
   draw()
 }
 if(studio){w=canvas.width;h=canvas.height}else{new ResizeObserver(resize).observe(canvas);resize()}
 return render
}
