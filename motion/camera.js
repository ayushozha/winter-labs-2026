/* Film utilities for Motion Studio 16:9 compositions. All state is derived from the playhead. */
function makeStage({duration,poster,hits,names,draw}) {
  const K=window.K
  window.MOTION={width:1920,height:1080,fps:24,duration,poster,loop:false,hits}
  K.init(window.MOTION)
  const screen=document.getElementById('stage')
  const ctx=screen.getContext('2d',{alpha:false,willReadFrequently:true})
  const images={}
  // Keep each local renderer worker to one concurrent image request.
  window.ready=(async()=>{
   await document.fonts.ready
   for(const n of names){
    const im=images[n]=new Image()
    im.src='assets/'+n+'.png'
    await im.decode()
   }
  })()
  const mix=(a,b,p)=>a+(b-a)*p
  const seg=(t,a,b)=>K.seg(t,a,b)
  const ease=(t,a,b)=>K.ease.inOutCubic(seg(t,a,b))
  const out=(t,a,b)=>1-Math.pow(1-seg(t,a,b),4)
  function pad(x,y,w,h,r=0){
    ctx.beginPath()
    ctx.roundRect(x,y,w,h,r)
  }
  function box(x,y,w,h,fill,r=0){pad(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill()}
  function disc(x,y,r,fill){ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,2*Math.PI);ctx.fillStyle=fill;ctx.fill()}
  function path(svg,stroke,width=1,fill=null) {
    const p=new Path2D(svg)
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p)}
  }
  function line(x1,y1,x2,y2,color,w=1) {
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke()
  }
  function type(value,x,y,size,fill,font='Georgia',align='left',weight='400',width=1720,space=0) {
    ctx.save()
    ctx.textBaseline='alphabetic'
    ctx.font=weight+' '+size+'px '+font
    ctx.textAlign=align
    ctx.letterSpacing=space+'px'
    const w=ctx.measureText(value).width
    if(w>width)ctx.font=weight+' '+size*(width/w)+'px '+font
    ctx.fillStyle=fill;ctx.fillText(value,x,y);ctx.restore()
  }
  function reveal(t,start,value,x,y,size,fill,font,align,weight,maxWidth=1650) {
    const p=out(t,start,start+.78)
    ctx.save();pad(0,y-size*1.12,1920,size*1.38);ctx.clip()
    type(value,x,y+(1-p)*size*1.44,size,fill,font,align,weight,maxWidth,-size*.033);ctx.restore()
  }
  function pointer(x,y,t,tap,color='#111918') {
    const p=seg(t,tap,tap+.51)
    ctx.save();ctx.translate(x,y)
    if(p>0&&p<1){
      ctx.save();ctx.globalAlpha*=1-p
      ctx.strokeStyle='#ff6329';ctx.lineWidth=5*(1-p)+.5
      ctx.beginPath();ctx.arc(0,0,12+46*(1-(1-p)**3),0,Math.PI*2);ctx.stroke();ctx.restore()
    }
    const s=1-.24*Math.sin(Math.PI*seg(t,tap-.12,tap+.105))
    ctx.scale(s,s);ctx.lineJoin='round'
    const cursor='M0 0L12 44L20 31L30 49L38 45L28 27L44 26Z'
    ctx.shadowBlur=7;ctx.shadowColor='#0004';ctx.shadowOffsetY=3
    path(cursor,'#fff',6,color);ctx.shadowBlur=0;ctx.shadowOffsetY=0;path(cursor,null,1,color);ctx.restore()
  }
  // Mask an unmodified capture in CSS pixels. Camera moves do not alter the UI state.
  function shot(n,from,to,corner=16){
    const im=images[n], [sx,sy,sw,sh]=from,[x,y,w,h]=to
    const k=im.width/1584
    ctx.save()
    pad(x,y,w,h,corner);ctx.clip()
    ctx.drawImage(im,k*sx,k*sy,k*sw,k*sh,x,y,w,h);ctx.restore()
    return (u,v)=>[x+(u-sx)*w/sw,y+(v-sy)*h/sh]
  }
  function halo(x,y,w,h,r=16,shade='#00000058') {
    ctx.save();ctx.shadowBlur=60;ctx.shadowColor=shade;ctx.shadowOffsetY=24
    box(x,y,w,h,'#121518',r);ctx.restore()
  }
  function wipe(t,cut,c1,c2){
    if(Math.abs(t-cut)>.42)return
    const x=mix(-1400,3180,ease(t,cut-.42,cut+.42))
    ctx.save();ctx.transform(1,0,-.24,1,x,0)
    box(-1130,-4,2200,1090,c1);box(-1180,-4,50,1090,c2)
    ctx.globalAlpha=.43
    for(let j=-4;j<=4;j++)line(j*245-100,0,j*245+138,1080,c2,4)
    ctx.restore()
  }
  const api={K,ctx,seg,ease,out,mix,pad,box,disc,path,line,type,reveal,pointer,shot,images,halo,wipe}
  window.seek=async t=>{
    await window.ready
    ctx.resetTransform();ctx.save();ctx.lineCap='round';ctx.lineJoin='round'
    draw(t,api)
    ctx.restore()
  }
  const params=new URLSearchParams(location.search)
  if(!params.has('render')){
    let start=0,hold=Math.min(duration,Math.max(0,Number(params.get('t'))||0)),play=!params.has('t')
    function frame(now){
      if(!start)start=now
      const t=play?Math.min(hold+(now-start)/1000,duration):hold
      window.seek(t)
      if(t>=duration){play=false;hold=duration}
      if(play)requestAnimationFrame(frame)
    }
    addEventListener('keydown',e=>{
      if(e.code==='Space'){
        play=!play
        if(!play)hold+=(performance.now()-start)/1000
        if(hold>=duration)hold=0
        start=0;requestAnimationFrame(frame)
      }
      if(e.key.startsWith('Arrow')){play=false;hold=Math.max(0,Math.min(duration,hold+(e.key==='ArrowLeft'?-1:1)/24));window.seek(hold)}
    })
    window.ready.then(()=>requestAnimationFrame(frame))
  }
}
