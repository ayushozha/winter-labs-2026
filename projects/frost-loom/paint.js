/** Shared board renderer. All motion comes from the explicit clock argument. */
(()=>{
const {cells,has,center,tip}=Loom
const W=810,H=704,step=111
const xy=n=>[W/2+cells[n].x*step,H/2+cells[n].y*step]
const clamp=t=>Math.min(1,Math.max(0,t))
const tau=Math.PI*2
// Trim to the painted bounds of each quarter without changing the source artwork.
const atlas=[[137,102,392,426],[814,109,215,410],[81,838,511,182],[755,733,338,392]]
function sprite(g,img,n,x,y,height){
  const [sx,sy,sw,sh]=atlas[n]
  const w=height*sw/sh
  g.drawImage(img,sx,sy,sw,sh,x-w/2,y-height/2,w,height)
}
function dot(g,x,y,r,color){
  g.fillStyle=color
  g.beginPath()
  g.arc(x,y,Math.max(0,r),0,tau)
  g.fill()
}
function ring(g,x,y,r,color,w=1.5){
  g.strokeStyle=color
  g.lineWidth=w
  g.beginPath()
  g.arc(x,y,r,0,tau)
  g.stroke()
}
function glow(g,x,y,r,rgb,opacity){
  const brush=g.createRadialGradient(x,y,0,x,y,r)
  for(const [p,v] of [[0,1],[.27,.52],[.59,.15],[1,0]])brush.addColorStop(p,'rgba('+rgb+','+opacity*v+')')
  dot(g,x,y,r,brush)
}
function rays(g,x,y,t,amber=false){
  if(t<0||t>=1)return
  for(let j=0;j<17;j++){
    const a=j*2.4,drift=((j*23)%37+21)*(1-(1-t)**3)
    dot(g,x+Math.cos(a)*drift,y+Math.sin(a)*drift+12*t*t,1+(j%3)*.65,'rgba('+(amber?'255,211,113':'142,236,255')+','+(1-t)**1.4+')')
  }
}
function twig(g,img,a,b,progress=1,preview=false){
  if(progress<=0)return
  const [x,y]=xy(a),[u,v]=xy(b)
  const length=Math.hypot(u-x,v-y)
  g.save()
  g.translate(x,y)
  g.rotate(Math.atan2(v-y,u-x))
  if(progress<1){
    glow(g,length*progress,0,34,'77,222,255',.8)
    g.beginPath()
    g.rect(-4,-50,length*progress+4,100)
    g.clip()
  }
  g.globalAlpha*=preview?.42:1
  const runs=Math.round(length/step)
  const size=length/runs
  g.strokeStyle='#d3f9ff'
  g.lineWidth=3
  g.beginPath();g.moveTo(0,0);g.lineTo(length,0);g.stroke()
  for(let k=0;k<runs;k++){
    g.save()
    g.translate(k*size,0)
    g.scale(1,k%2?-1:1)
    g.drawImage(img,...atlas[2],-6,-31,size+12,66)
    g.restore()
  }
  g.restore()
}
function draw(g,img,pane,s,{time=0,options=new Map(),anchor=-1,hover=-1,hint=-1,grow=null,age=2,celebrate=2,seed=null,grid=1}={}){
  g.save()
  g.lineCap='round'
  g.lineJoin='round'
  g.globalAlpha*=grid
  g.setLineDash([.6,5.3])
  g.lineWidth=1.6
  g.strokeStyle='rgba(212,245,255,.59)'
  g.beginPath()
  for(const n of cells.keys()){
    for(let d=0;d<3;d++){
      const dest=tip(n,d)
      if(dest<0)continue
      g.moveTo(...xy(n))
      g.lineTo(...xy(dest))
    }
  }
  g.stroke()
  g.setLineDash([])
  for(const n of cells.keys()){
    const [x,y]=xy(n)
    if(!pane.stars.includes(n)&&!has(s.ice,n)){
      glow(g,x,y,12,'199,233,255',.28)
      dot(g,x,y,4.9,'#fffefa')
    }
  }
  g.restore()
  g.save()
  const p=1-(1-clamp(age/.43))**2
  for(let k=0;k<s.arms.length;k++){
    const arm=s.arms[k]
    const amount=seed&&k<seed.length?seed[k]:arm===grow?p:1
    twig(g,img,arm.from,arm.to,amount)
  }
  const preview=options.get(hover)||options.get(hint)
  if(preview)twig(g,img,preview.from,preview.to,1,true)
  const pulse=.5+.5*Math.sin(3*time)
  for(const n of s.tips){
    const [x,y]=xy(n)
    const focus=n===anchor
    glow(g,x,y,focus?36:20,'69,202,255',.8)
    dot(g,x,y,focus?8:6,'#fff')
    ring(g,x,y,focus?16:11,focus?'#fffcd9':'#b7fffc',focus?2.5:1.6)
    if(focus)ring(g,x,y,22,'#79f2ff')
  }
  for(const [n,ray] of options){
    const [x,y]=xy(n)
    const emph=n===hint||n===hover
    const r=pane.stars.includes(n)?30:20
    glow(g,x,y,r+13,'49,222,255',emph?.85:.33)
    ring(g,x,y,r+1.8*pulse,emph?'#fff9c2':'rgba(108,228,255,.83)',emph?3:1.6)
    if(emph){
      ring(g,x,y,r+9+4*pulse,'#9df7f9',1.7)
      if(n===hint)dot(g,x,y-r-16,4.3,'#ffe194')
    }
  }
  for(const n of pane.stars){
    const [x,y]=xy(n)
    const growing=grow?.nodes.indexOf(n)??-1
    const reached=has(s.ice,n)&&(growing<0||p>=(growing+1)/grow.span)
    const fade=clamp(celebrate/1.2)
    if(reached){
      glow(g,x,y,30,'82,215,255',.85)
      sprite(g,img,0,x,y,39)
      dot(g,x,y,4,'#ffda8d')
      if(growing>=0)rays(g,x,y,(age-.43*(1-Math.sqrt(1-(growing+1)/grow.span)))/.66,true)
      if(!s.amber)rays(g,x,y,fade)
    }else{
      glow(g,x,y,48+3*pulse,'255,155,52',.92)
      sprite(g,img,1,x,y,56)
    }
  }
  const [x,y]=xy(center)
  glow(g,x,y,100+5*pulse,'42,208,255',.9)
  sprite(g,img,0,x,y,128+1.5*pulse)
  if(grow)rays(g,...xy(grow.to),(age-.43)/.63)
  g.restore()
}
function snowfall(g,w,h,t,n=52){
  for(let i=0;i<n;i++){
    const seed=(i*67.153)%100
    const x=(i*569.112%997)/997*w+Math.sin(.46*t+seed)*13
    const y=(h*(seed/100)+t*(7+seed*.13))%h
    const opacity=(.2+.14*Math.sin(t*1.4+seed))*(y<h*.3?1:.54)
    dot(g,x,y,1+(i%4)*.4,'rgba(235,249,255,'+opacity+')')
  }
}
function icon(g,img,n){
  g.save()
  g.translate(65,58)
  g.rotate(-.58)
  const w=36+n*23
  for(let i=0;i<n;i++)g.drawImage(img,...atlas[2],-w/2+i*w/n-3,-13,w/n+6,27)
  g.restore()
}
globalThis.IceArt={W,H,step,xy,sprite,twig,draw,snowfall,icon,glow,dot,ring}
})()
