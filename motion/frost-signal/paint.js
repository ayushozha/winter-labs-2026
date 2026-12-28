// The game and the short film use the same original Canvas illustrations.
globalThis.Fjord = function Fjord(c) {
  const {start,clamp,mix,ease,goalAt,spec,predict,arc}=Bay
  const ink='#09243f',white='#fff9df',red='#ff634d',gold='#ffca4e',mint='#7af6cf'
  const {sin,cos,PI:pi}=Math
  const seed=i=>{const x=sin(i*764.29+3.97)*58923.43;return x-Math.floor(x)}
  const at=(x,y,k=1,a=0)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)}
  const end=()=>c.restore()
  const alpha=a=>{c.save();c.globalAlpha*=clamp(a)}
  const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)}
  function oval(x,y,w,h,f,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,pi*2);c.fillStyle=f;c.fill()}
  const dot=(x,y,r,f)=>oval(x,y,r,r,f)
  function stops(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
  const wash=(y,h,...colors)=>stops(c.createLinearGradient(0,y,0,y+h),colors)
  function glow(x,y,r,hue){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,hue);g.addColorStop(1,hue.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,g)}
  function path(d,f,l,b=1){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(l){c.strokeStyle=l;c.lineWidth=b;c.stroke(p)}}
  function line(x,y,X,Y,b,color){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=b;c.strokeStyle=color;c.stroke()}
  function spark(x,y,k,f,r=0){
    at(x,y,k,r);path('M0 -1 Q.095 -.13 .77 0 Q.1 .13 0 1 Q-.095 .13 -.77 0 Q-.1 -.13 0 -1',f);end()
  }
  function label(v,x,y,sz,f,weight=800,sp=.2,face='Trebuchet MS'){
    c.save();c.textAlign='center';c.textBaseline='middle';c.font=weight+' '+sz+'px "'+face+'",Arial,sans-serif';c.letterSpacing=sp+'px';c.fillStyle=f;c.fillText(v,x,y);c.restore()
  }
  function hare(x,y,k,a=0,squash=0,t=0,joy=false){
    at(x,y,k,a);c.scale(1+.13*squash,1-.28*squash)
    oval(-21,-13,13,10,'#d4f6f2')
    path('M-25 -2 Q-31 -26 -17 -39 Q-6 -54 9 -38 Q23 -30 21 -7 Q18 2 -25 -2',white,ink,2.6)
    oval(10,-4,16,5,white);oval(-13,-4,12,5,white)
    const drift=sin(t*9)*4
    path('M-12 -37 Q-37 '+(-41+drift)+' -50 -28 T-84 '+(-32+drift)+' L-82 '+(-45+drift)+' Q-71 -35 -52 -45 T-9 -48Z',red,ink,2)
    line(-70,-39+drift*.75,-72,-27+drift*.75,4,'#ffd682')
    oval(-3,-35,27,8,'#eb3c35',-.01)
    at(-8,-64,1,-.46+.09*sin(t*3));oval(0,-28,10,29,white);oval(0,-30,5,19,'#ffb9a5');end()
    at(10,-64,1,.08+.09*sin(t*2));oval(0,-28,10,29,white);oval(0,-30,5,19,'#ffb9a5');end()
    path('M-24 -55 Q-25 -80 -1 -81 Q22 -81 26 -66 Q40 -55 24 -45 Q9 -34 -12 -42 Q-25 -44 -24 -55Z',white,ink,2.2)
    path('M-27 -66 Q-34 -91 -13 -92 Q11 -95 23 -73Z',red,ink,2.4)
    oval(-30,-88,10,10,'#ffe4b1')
    line(-26,-67,23,-73,11,'#fa6448')
    for(let j=-20;j<22;j+=7)line(j,-71-.12*j,j+1,-65-.12*j,1.7,'#c33539')
    if(joy||sin(t*2.55)>.99)path('M9 -55 Q13 -62 18 -56',null,ink,2.8)
    else{dot(14,-56,4,ink);dot(15,-57,1.2,'white')}
    oval(2,-49,5,2.8,'#ffa69a');oval(28,-56,3.3,2.5,ink)
    path('M21 -48 Q24 -46 27 -49',null,ink,1.6)
    oval(7,-20,6,11,'#f7f0da',-.53);end()
  }
  function whale(x,y,k,b,t,smile){
    at(x,y,k);c.scale(1+.04*b,1-.128*b)
    at(-146,47,1,.13*sin(t*3))
    path('M16 15 C-2 -7 -56 -3 -64 -43 Q-27 -55 -6 -21 Q-5 -49 19 -69 Q47 -40 16 15', '#328f9f',ink,3)
    path('M-55 -39 Q-27 -42 -9 -19 M12 -20 Q23 -46 17 -61',null,'#58cdbf',5);end()
    path('M-157 44 C-71 79 -108 -8 -4 -13 C142 -21 159 108 31 119 Q-100 135 -157 44Z',wash(-10,116,'#67e9d8','#249caf','#14658a'),ink,4)
    path('M-86 90 Q8 36 62 57 Q96 64 109 49 Q119 85 86 102 Q37 139 -86 90Z','#cef6e9')
    for(let i=0;i<7;i++)path('M'+(23+i*13)+' 69 q-2 23 -20 38',null,'#95dacc',2.6)
    path('M18 51 Q44 81 106 52',null,ink,3.5)
    path('M-42 51 Q22 47 -53 108 Q-93 96 -68 67',wash(55,56,'#269fb0','#175783'),ink,3)
    path('M-65 91 q10 -4 24 -21 M-75 88 q15 -9 23 -22',null,'#45b4bf',3)
    path('M-52 0 Q-21 -18 28 -5',null,'#a0f5dd',4)
    for(let i=0;i<6;i++)oval(-71+i*8,24+sin(i*2)*6,2.6+seed(i)*3,2.7,'#a4f4dd99')
    if(smile||sin(t*2)>.98)path('M9 30 Q17 18 26 28',null,ink,5)
    else {dot(18,26,8,ink);dot(21,23,2.3,white)}
    oval(4,40,10,4,'#ffc0ab',.1)
    end()
  }
  function floe(x,y,k,lit,t,hero){
    at(x,y,k)
    const ice=wash(1,79,'#9cedf4','#65b8db','#2568aa')
    path('M-100 3 L-75 71 L-29 93 L21 76 L66 88 L89 55 L100 4Z',ice,ink,2)
    path('M-97 7 L-78 66 L-55 29 L-30 90 L-15 10 M69 67 L92 12 L56 20Z','#478cc9')
    path('M-39 15 L-31 57 L-11 21 M4 16 L21 72 L54 12Z','#e9fbff65')
    path('M-103 7 Q-107 -2 -86 -6 Q-42 -14 -5 -9 T73 -10 Q108 -11 102 6 Q101 17 87 17 Q79 43 74 17 Q58 27 45 17 Q14 24 1 15 Q-59 27 -70 16 Q-77 36 -83 16 Q-102 16 -103 7Z','#e3f8ff')
    line(-85,-6,85,-6,7,lit?white:gold)
    if(lit||hero) glow(0,-56,152,lit?'#ffe47ba3':'#ffb73550')
    end()
    const scale=Math.max(.5,Math.min(1.35,k))
    at(x,y,scale)
    line(0,-5,0,-61,7,'#283249')
    path('M-21 -77 L22 -77 L16 -37 L-16 -37 Z',lit?'#fff6bc':gold,ink,4)
    path('M-26 -76 L-14 -91 L14 -91 L26 -76 Z M-19 -40 H19 V-32 H-19Z','#fb624c',ink,3)
    path('M-8 -92 C-15 -109 15 -109 8 -92',null,ink,4)
    line(-14,-90,15,-90,7,white)
    spark(0,-57,14,lit?'#fb9456':white)
    if(lit)glow(0,-56,98,'#ffe990a0')
    if(hero&&!lit){
      at(0,-132+sin(4*t)*4)
      path('M-11 -7 L0 3 L11 -7',null,white,5);end()
    }
    end()
  }
  function terrain(w,h,t,level,scroll,quiet){
    const u=Math.min(w/940,h/530),water=.616*h+37*u
    rect(0,0,w,h,wash(0,water,'#0b183c','#164570','#548eaf','#faaaa0'))
    const night=level>=8
    glow(w*.76,.3*h,.4*w,night?'#f196a24d':'#976afe3f')
    for(let band=0;band<3;band++){
      const p=quiet?0:t*.27
      for(let i=0;i<=132;i++){
        const q=i/132,base=.246+band*.029+.051*sin(q*5+p)+.029*cos(q*9+band*.57)
        const depth=.105+.049*sin(q*17+p)
        const color=band===0?(night?'#ffacb8':'#75ffc1'):band===1?'#60efe2':'#a796ff'
        const y=base*h
        rect(q*w,y-depth*h,w/130,depth*h,wash(y-depth*h,depth*h,color+'00',color+'18',color+'3c'))
      }
    }
    for(let i=0;i<100;i++){
      const x=seed(i)*w,y=seed(i+325)*h*.5
      if(i%11)spark(x,y,(1.55+seed(i+26)*1.8)*u,white)
      else spark(x,y,(4.5+1.2*cos(t*2+i))*u,white)
    }
    const moonX=w*.843,moonY=h*.239,moonR=48*u
    glow(moonX,moonY,moonR*2.9,'#fff0ae40')
    dot(moonX,moonY,moonR,white)
    for(const [x,y,r] of [[-.4,.37,.15],[-.21,.58,.07],[.44,-.43,.15],[.32,-.14,.065]])
      dot(moonX+moonR*x,moonY+moonR*y,r*moonR,'#f0e3c3')
    for(let band=0;band<2;band++){
      const shift=scroll*w*(band?.21:.082)
      const dx=w*(band?.223:.28)
      for(let i=-2;i<Math.ceil((w+shift)/dx)+2;i++){
        const x=dx*i-shift,top=h*(.362+band*.12+seed(i+17+band)*.102)
        at(x,top)
        const D=dx*(.95+.34*seed(i+2)),H=water-top
        path('M'+(-D)+' '+H+' L'+(-D*.56)+' '+H*.61+' L'+(-D*.36)+' '+H*.47+' L0 0 L'+D*.41+' '+H*.55+' L'+D*.5+' '+H*.57+' L'+D+' '+H+'Z',band?'#235780':'#517eab')
        path('M0 0 L'+(-D*.36)+' '+H*.47+' L'+(-D*.13)+' '+H*.255+' L'+(-D*.15)+' '+H*.36+' L0 '+H*.226+' L'+D*.204+' '+H*.351+' L'+D*.088+' '+H*.17+'Z',band?'#c2e9f3':'#f4dde3')
        path('M0 '+H*.22+' L'+(-D*.13)+' '+H*.615+' L'+D*.21+' '+H*.45+'Z','#09204127')
        end()
      }
    }
    const horizon=water-20*u
    for(let j=-1;j<55;j++){
      const x=w*(((j*.025-scroll*.29)%1.1+1.1)%1.1-.05),y=horizon+sin(j*.53)*u*9
      const k=u*(.42+seed(j+452)*.84)
      if(j%5){
        at(x,y,k)
        path('M-32 12 L-10 -10 L-21 -10 L-6 -31 L-13 -31 L0 -63 L13 -31 L6 -31 L21 -10 L10 -10 L32 12Z',j%2?'#163e60':'#11486a')
        path('M-12 -32 L0 -63 L8 -48 L-1 -52Z','#b9dced');end()
      }else{
        at(x,y-10*k,k)
        rect(-23,-20,46,35,'#9e4944')
        path('M-34 -20 L0 -48 L34 -20Z',white)
        for(let w=-13;w<=13;w+=13){rect(w-3,-11,6,10,'#ffdb87');glow(w,-6,15,'#ffb04e60')}
        end()
      }
    }
    rect(0,water-10*u,w,14*u,'#9ccddf')
    rect(0,water,w,h-water,wash(water,h-water,'#318aaa','#145380','#0b345a','#081f3e'))
    for(let i=0;i<72;i++){
      const y=seed(i*7+88),x=(seed(i+45)*w+sin(t*.81+i)*u*11)
      line(x,water+y*h*.284,x+u*(6+40*seed(i+5)),water+y*h*.284,u*(1+2*y),'#9ee1f833')
    }
    for(let i=0;i<25;i++){
      const y=water+i*(h-water)/29,x=moonX+sin(i*43+t*1.43)*u*28
      line(x-12*u,y,x+u*(3+32*seed(i+7)),y,u*2,'#fff4b133')
    }
  }
  function particles(x,y,u,t,f,n=18){
    for(let i=0;i<n;i++){
      const a=pi*2*i/n, v=u*(65+seed(i+52)*102), p=clamp(t*(.87+seed(i+1)*.55))
      spark(x+v*cos(a)*p,y+v*(sin(a)-.57)*p+u*90*p*p,u*(7+seed(i)*9)*(1-p),i%2?white:f,a+t*2)
    }
  }
  function scene(s,w,h,quiet=false){
    c.save();c.lineJoin='round';c.lineCap='round'
    const {phase,age,stage}=s, t=quiet?0:s.time, u=Math.min(w/940,h/530)
    const moving=phase==='travel',flying=phase==='leap',landed=phase==='land'||moving||phase==='lost'||phase==='won'
    const travel=moving?ease(age/.77):0, lit=landed&&s.hit
    const f=flying?clamp(age/Bay.flight):0, advance=lit?(s.land-start)*travel:0
    const now=s.scroll+advance, d=spec(s), home=start*w, base=h*.616, sea=base+37*u
    const goal=(flying?goalAt(s,s.time):landed?s.goal:goalAt(s,s.time))-advance
    const target=goal*w, pad=d.radius*w/100
    const aim=phase==='aim', plan=predict(s),rise=aim?plan.power:0
    const launch=base+(aim?rise*10*u:sin(t*2.8)*2*u)
    terrain(w,h,t,stage,now,quiet)
    if(lit&&travel>0){
      const next={...s,stage:stage+1}
      const dest=(goalAt(next,s.time)+(1-travel)*(s.land-start))*w
      floe(dest,base,spec(next).radius*w/100,false,t,true)
    }
    if(!moving||!s.hit||travel<.94){
      alpha(lit?1-travel**3:1)
      glow(target,base-29*u,140*u,lit?'#ffd44f77':'#ffcc6c44')
      floe(target,base,pad,lit,t,true)
      end()
    }
    if(aim&&d.drift){
      const x=plan.goal*w,y=base+26*u
      line(x-w*d.radius,y,x+w*d.radius,y,u*4,plan.hit?mint:white)
      line(x,y-4*u,x,y+4*u,5*u,ink)
    }
    let wx=home,wy=launch+11*u
    if(flying) {wx=mix(home,s.land*w,ease(f));wy+=sin(pi*f)*u*117}
    if(landed) {wx=(s.land-advance)*w;wy=base+u*11+u*59*(1-travel)}
    if(moving&&!s.hit)wx=w*mix(s.land,start,travel)
    if(flying&&f<.48) {
      const v=f/.48;alpha(1-v**2)
      const x=home+u*33*v,y=base-u*179*Math.sin(v*pi*.75)
      for(let i=0;i<4;i++)line(home+u*(i*6-9),base+40*u,x+u*(i*11-15),y,6*u,'#a4ffea')
      particles(x,y,u,v,mint,23);end()
    }
    const wave=sea+u*42
    c.save()
    c.beginPath();c.rect(0,0,w,wave);c.clip()
    whale(wx,wy,u,rise,t,lit)
    end()
    c.save()
    c.beginPath();c.rect(0,wave,w,h-wave);c.clip()
    c.globalAlpha=.16
    whale(wx,wy,u,rise,t,lit)
    end()
    for(let i=0;i<17;i++){
      const x=wx+(i-9)*16*u,y=wave+sin(t*3+i)*u*3
      line(x,y,x+u*(8+seed(i+6)*22),y,u*(1+seed(i+3)*2),i%3?'#8bdcf1':'#e1ffff')
    }
    if(aim) {
      const color=plan.bull?gold:plan.hit?mint:white
      const count=22
      for(let i=2;i<count;i++){
        const [x,y]=arc(plan.land,(i+.32*sin(t*6))/count)
        dot(x*w,base+y*h,Math.max(1.55,(i%4?2.6:4)*u),color)
      }
      const xx=plan.land*w, yy=base-5*u
      oval(xx,yy,15*u,7*u,ink);oval(xx,yy,11*u,4*u,color)
      if(plan.hit){glow(xx,yy,45*u,color+'b3');spark(xx,yy-18*u,14*u,color)}
    }
    if(flying){
      const [x,y]=arc(s.land,f)
      for(let i=1;i<8;i++){
        const q=f-.023*i
        if(q>0){const [a,b]=arc(s.land,q);spark(a*w,base+b*h-33*u,(9-i)*u,white)}
      }
      hare(x*w,base+y*h,u,(f-.5)*1.38,0,t,true)
    } else if(landed) {
      const k=phase==='land'?clamp(age/.8):1, x=(s.land-advance)*w
      if(lit){
        hare(x,base-u*7-40*u*sin(travel*pi),u,-.08,Math.exp(-age*11)*sin(age*25),t,true)
        if(!quiet&&k<1)particles(x,base-28*u,u,k,gold,29)
      }else{
        const p=clamp(k*2.7)
        if(p<1)hare(x,mix(base,sea+44*u,p),u,.67+p,0,t)
        if(!quiet&&k<1)particles(x,sea,u,k,mint,27)
        if(moving)hare(wx,base+u*(1-travel)*60-sin(travel*pi)*u*59,u,0,0,t)
      }
      if(phase==='land'){
        const a=Math.max(0,1-Math.max(0,k-.76)*4)
        alpha(a)
        const txt=s.extra?'Heart restored!':s.bull?'Bullseye  +'+s.points:s.hit?'Lit!  +100':'Splash!'
        const sz=Math.max(17,27*u),cx=Math.max(.158*w,Math.min(x,.842*w)),cy=base-150*u-k*33*u
        glow(cx,cy,98*u,'#041326d0')
        label(txt,cx,cy+1.8,sz,ink,900);label(txt,cx,cy,sz,s.hit?gold:white,900)
        end()
      }
    } else hare(home,launch,u,aim?-.15*rise:0,rise,t)
    if(stage&&s.streak>=2&&!quiet){
      for(let i=0;i<10;i++)spark(wx-u*(80+seed(i)*70),wy-u*(12+sin(t*2+i)*19),u*6,seed(i)>.5?gold:mint)
    }
    if(phase==='won'&&!quiet){
      for(let i=0;i<5;i++)particles(w*(.14+.18*i),h*(.28+seed(i)*.1),u*1.7,(t*.65+i*.37)%1,i%2?red:gold,36)
    }
    if(!quiet)for(let i=0;i<63;i++){
      const x=seed(i+956)*w+u*sin(t+i)*13, y=(seed(i+21)+t*(.021+seed(i)*.04))%1*h
      dot(x,y,u*(.7+1.9*seed(i+15)),'#f9ffff99')
    }
    c.restore()
  }
  return {scene,hare,whale,floe,terrain,label,spark,particles}
}
