(() => {
  'use strict'
  const names=['Amber bloom','Rose ring','Mint willow']
  const palettes=[
    ['#ff5019','#ff972e','#ffdd73','#fff4bd'],
    ['#f2356f','#ff6884','#ff9ea8','#fff3ec'],
    ['#00c3a8','#29eeb4','#a1ffc5','#f3ffe6']
  ]
  const period=7.2
  // Peak time, species, horizontal and vertical sky position, scale, unique seed.
  const scores=[
    [0,0,.334,.329,1,741],
    [2.4,1,.665,.385,.99,134],
    [4.8,2,.465,.293,1,621],
    [.25,1,.654,.405,.416,382],
    [.36,2,.827,.377,.29,826],
    [.21,2,.782,.427,.23,173],
    [1.25,0,.485,.172,.29,312],
    [2.18,2,.256,.36,.57,808],
    [2.74,0,.389,.293,.3,321],
    [3.5,1,.18,.231,.32,639],
    [4.84,1,.748,.33,.44,485],
    [5.38,0,.209,.38,.36,767],
    [6.25,2,.593,.42,.26,353]
  ]
  const clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x))
  function side(w,h){return Math.min(w*(w<h?.49:.314),h*.454)}
  function aim(w,h,x,y){
    const d=side(w,h)*.5
    return {x:clamp(x,d,w-d),y:clamp(y,d,h-d)}
  }
  function bursts(w,h,t){
    return scores.map(([peak,kind,u,v,scale,seed])=>{
      const age=((t-peak+.85+1.1)%period+period)%period-1.1
      const x=w<h?w*(.5+(u-.5)*.86):w*u
      const y=w<h?h*(.42+(v-.35)*1.37):h*v
      return {kind,x,y,age,scale,seed}
    }).filter(b=>b.age<2.54)
  }
  function judge(w,h,t,center,task){
    const radius=side(w,h)/2
    let points=0,feedback='Wait for the '+names[task].toLowerCase()+'.'
    let nearest=Infinity
    for(const a of bursts(w,h,t)){
      if(a.age<.035||a.age>1.94)continue
      const distance=Math.hypot(a.x-center.x,a.y-center.y)/radius
      if(a.kind!==task||distance>=.84)continue
      const timing=clamp(1-Math.abs(a.age-.85)/1.13)
      const framing=clamp(1-distance/.84)
      const score=Math.round(100*timing**.65*framing**.61*(.60+.40*a.scale))
      if(score<=points&&distance>=nearest)continue
      if(score<points)continue
      nearest=distance;points=score
      feedback=points>=91?'Perfect timing.':distance>.35?'Center the burst.':
        a.age<.62?'Let it bloom a little longer.':a.age>1.07?'Try the shutter a bit earlier.':
          a.scale<.72?'Find the bigger burst.':'A clean exposure.'
    }
    return {points,feedback,accepted:points>=35}
  }
  function begin(){return {images:[],attempt:null}}
  function review(s,shot){
    if(s.attempt||s.images.length===3)return s
    return {...s,attempt:shot}
  }
  function keep(s){
    if(!s.attempt?.accepted||s.images.length===3)return s
    return {attempt:null,images:[...s.images,s.attempt]}
  }
  function retake(s){return {...s,attempt:null}}
  globalThis.Exposure={names,palettes,period,clamp,side,aim,bursts,judge,begin,review,keep,retake}
})()
