(() => {
  'use strict'
  const {bursts,side,palettes,clamp}=Exposure
  const TAU=Math.PI*2
  const cache=new Map()
  function particles(seed,kind){
    if(cache.has(seed))return cache.get(seed)
    let n=seed
    const rand=()=>(n=n*16807%2147483647)/2147483647
    const rays=[],count=[139,83,83][kind]
    for(let i=0;i<count;i++){
      const angle=TAU*(i+rand()*.65)/count
      let speed=kind===1?(.91+.09*rand()):(.91*rand()**.38+.14)
      if(kind===2)speed*=.93
      const vx=Math.cos(angle)*speed
      const vy=kind===2?(-.22-Math.sin(angle)**2*.78)*speed:Math.sin(angle)*speed
      rays.push({vx,vy,k:.5+rand()*.82,phase:rand()*TAU,
        trail:kind===0?.35+rand()*.43:kind===1?.09+rand()*.07:.25+rand()*.34,flecks:rand(),time:.79+rand()*.32})
    }
    cache.set(seed,rays)
    return rays
  }
  function halo(g,x,y,r,color,power){
    const gradient=g.createRadialGradient(x,y,0,x,y,r)
    gradient.addColorStop(0,color);gradient.addColorStop(1,color+'00')
    g.fillStyle=gradient;g.globalAlpha=power;g.fillRect(x-r,y-r,2*r,2*r)
  }
  // Integrate drag and gravity analytically so a freeze-frame can be exposed twice.
  function displacement(kind,age){
    const drag=[1.5,1.19,1.68][kind],gravity=[1.25,.29,1.82][kind]
    const D=(1-Math.exp(-drag*age))/drag
    const travel=D/(1-Math.exp(-drag*.85))*drag
    const fall=gravity*(age-D)/drag
    return [travel,fall]
  }
  function fire(g,w,h,b){
    const {age,kind,seed,x,y,scale}=b
    const r=side(w,h)*.427*scale
    const palette=palettes[kind]
    g.save();g.translate(x,y);g.lineCap='round'
    const lift=h*.715-y
    if(age<0){
      const t=clamp((age+.86)/.86)
      const head=lift*(1-t)**1.73
      for(let i=0;i<29;i++){
        const d=i/29
        g.globalAlpha=(1-d)*.85*t;g.fillStyle=palette[i%4]
        g.fillRect(Math.sin(i*2+t)*i*.15,head+d*lift*.28,1+r*.011,1+r*.024)
      }
      if(t>0)halo(g,0,head,r*.14,palette[2],.75*t)
      g.restore();return
    }
    const fade=clamp((2.32-age)/1.22)
    const bloom=clamp(age*7)*fade**1.55
    if(bloom<=.002){g.restore();return}
    const pulse=Math.exp(-age*4)
    halo(g,0,0,r*(1.48+.32*age),palette[0],bloom*.18+pulse*.22)
    halo(g,0,0,r*.54,palette[2],pulse*.7+bloom*.12)
    const base=Math.max(.72,r*(kind===0?.012:.009))
    const rays=particles(seed,kind)
    for(let i=0;i<rays.length;i++){
      const q=rays[i]
      const t=age*q.time
      const [length,fall]=displacement(kind,t)
      const ax=q.vx*r*length,ay=(q.vy*length+fall-(kind===2?.015:.047))*r
      const [tail,tailFall]=displacement(kind,Math.max(0,t-q.trail*(.88+age*.19)))
      const tx=q.vx*r*tail,ty=(q.vy*tail+tailFall-(kind===2?.015:.047))*r
      const [mid,midFall]=displacement(kind,Math.max(0,t-q.trail*.49))
      const mx=q.vx*r*mid,my=(q.vy*mid+midFall-(kind===2?.015:.047))*r
      const sparkle=.69+.31*Math.cos(16*age+q.phase)
      const light=bloom*sparkle*(kind===0?1.12:.92)
      g.beginPath();g.moveTo(tx,ty)
      g.quadraticCurveTo(2*mx-(tx+ax)/2,2*my-(ty+ay)/2,ax,ay)
      g.globalAlpha=Math.min(1,light*(kind===0?.36:.26));g.lineWidth=base*q.k*3.2;g.strokeStyle=palette[0];g.stroke()
      g.globalAlpha=Math.min(1,light*.98);g.lineWidth=base*q.k;g.strokeStyle=palette[1+i%2];g.stroke()
      g.fillStyle=palette[3]
      const pin=base*(.7+q.k)
      g.globalAlpha=Math.min(1,light);g.fillRect(ax-pin*.5,ay-pin*.5,pin,pin)
      for(let j=0;j<(scale>.55?11:3);j++){
        const f=((q.flecks*17+j*.615)%1)
        const d=.42+q.k*.4
        const dx=q.vx*r*length*(.69+.75*f)
        const dy=(q.vy*length*(.69+.75*f)+fall+Math.sin(i*j+q.phase)*.145)*r
        g.globalAlpha=light*(.31+f*.58)
        g.fillStyle=palette[(i+j)%4]
        g.fillRect(dx,dy,pin*d,pin*d)
      }
    }
    if(kind===0){
      halo(g,0,0,r*.48,palette[1],.43*bloom)
      halo(g,0,0,r*.17,palette[2],.61*bloom)
      for(let i=0;i<60;i++){
        const k=i/60
        g.fillStyle=palette[i%4];g.globalAlpha=.69*(1-k)*fade*clamp(1.52-age)
        g.fillRect(Math.sin(i*7+.1)*r*.021,k*lift,base,base*1.9)
      }
    }
    g.restore()
  }
  function picture(g,image,w,h,t){
    const sw=Math.max(w,h*1.6),sh=sw/1.6
    g.drawImage(image,(w-sw)*.553,(h-sh)*.32,sw,sh)
    g.save();g.globalCompositeOperation='lighter'
    for(const b of bursts(w,h,t)){
      fire(g,w,h,b)
      if(b.age>0&&b.age<1.75){
        const r=side(w,h)*b.scale, palette=palettes[b.kind]
        for(let i=0;i<32;i++){
          const a=i/32
          g.globalAlpha=(1-a)*.21*Math.sin(b.age*1.77)
          g.fillStyle=palette[i%3]
          g.fillRect(b.x-r*.14+Math.cos(i*7.2+t*4)*r*.072,h*(.765+a*.221),r*(.11+a*.25),h*.003)
        }
      }
    }
    g.restore()
  }
  function finder(g,w,h,x,y){
    const half=side(w,h)*.5,r=half*.18
    g.save();g.translate(x,y)
    g.strokeStyle='#fffbed';g.lineWidth=Math.max(1.5,half*.016);g.shadowBlur=3;g.shadowColor='#39193299'
    g.beginPath()
    for(const sx of [-1,1])for(const sy of [-1,1]){
      g.moveTo(sx*(half-r),sy*half);g.lineTo(sx*half,sy*half);g.lineTo(sx*half,sy*(half-r))
    }
    g.moveTo(-r*.36,0);g.lineTo(r*.36,0);g.moveTo(0,-r*.36);g.lineTo(0,r*.36)
    g.stroke();g.restore()
  }
  function print(g,image,t,w,h,center,x,y,size){
    const d=side(w,h)
    g.save();g.beginPath();g.rect(x,y,size,size);g.clip()
    g.translate(x+size/2,y+size/2);g.scale(size/d,size/d);g.translate(-center.x,-center.y)
    picture(g,image,w,h,t);g.restore()
  }
  globalThis.Festival={picture,finder,print}
})()
