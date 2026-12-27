(() => {
  'use strict'
  const $=q=>document.querySelector(q)
  const {names,aim,bursts,begin,judge,review,retake,keep}=Exposure
  const {picture,finder,print}=Festival
  const main=$('main'),sky=$('#sky'),g=sky.getContext('2d'),film=$('#image'),album=$('#album'),strip=$('#strip')
  const confirm=$('#review'),guide=$('#guide'),shutter=$('#shutter'),save=$('#save'),sound=$('#sound'),slow=$('#slow')
  const river=new Image()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let ready=false,roll=begin(),width=0,height=0,center=null,captureId=null
  let time=0,base=null,last=0,audio
  slow.checked=reduced.matches
  function click(kind){
    if(!window.AudioContext||sound.getAttribute('aria-pressed')!=='true')return
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
    const now=audio.currentTime
    for(const [offset,cutoff] of (kind==='shoot'?[[0,5600],[.064,2200]]:[[0,3900]])){
      const t=now+offset,data=audio.createBuffer(1,Math.ceil(audio.sampleRate*.076),audio.sampleRate)
      const a=data.getChannelData(0)
      for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.exp(-110*i/audio.sampleRate)
      const source=audio.createBufferSource(),eq=audio.createBiquadFilter(),gain=audio.createGain()
      source.buffer=data;eq.type='bandpass';eq.frequency.value=cutoff;gain.gain.value=.39
      source.connect(eq).connect(gain).connect(audio.destination)
      source.start(t)
    }
  }
  const live=()=>ready&&main.dataset.mode==='sky'
  const read=()=>time+(base===null?0:Math.max(0,performance.now()-base)*.001*(slow.checked?.5:1))
  function freeze(){time=read();base=null}
  function resume(intro=false){
    base=performance.now()+(intro?1300:0);main.dataset.mode='sky'
    $('#target').textContent=names[roll.images.length]
    $('#frame').textContent='FRAME 0'+(roll.images.length+1)+' / 03'
    sky.focus({preventScroll:true})
    paint()
  }
  function resize(){
    const x=center?.x/width,y=center?.y/height
    width=sky.clientWidth;height=sky.clientHeight
    const ratio=Math.min(devicePixelRatio||1,2.15,2560/Math.max(width,height))
    sky.width=Math.round(width*ratio);sky.height=Math.round(height*ratio)
    g.setTransform(sky.width/width,0,0,sky.height/height,0,0)
    center=center?aim(width,height,width*x,height*y):bursts(width,height,0)[0]
    paint()
  }
  function paint(){
    if(!ready)return
    picture(g,river,width,height,read())
    const edge=g.createLinearGradient(0,height*.715,0,height)
    edge.addColorStop(0,'#12071900');edge.addColorStop(1,'#120719cf')
    g.fillStyle=edge;g.fillRect(0,height*.715,width,height*.285)
    finder(g,width,height,center.x,center.y)
  }
  function animate(now){
    if(live()&&now-last>32){paint();last=now}
    requestAnimationFrame(animate)
  }
  function restart(){
    roll=begin();time=0
    center=bursts(width,height,0)[0]
    for(const item of [guide,album,confirm])if(item.open)item.close()
    resume(true)
  }
  function shoot(){
    if(!live())return
    freeze();click('shoot')
    const result=judge(width,height,time,center,roll.images.length)
    const data={...result,time,w:width,h:height,center:{x:center.x,y:center.y}}
    roll=review(roll,data)
    print(film.getContext('2d'),river,time,width,height,center,0,0,film.width)
    $('#caption').textContent=names[roll.images.length]
    $('#score').textContent=result.points+' / 100'
    $('#feedback').textContent=result.feedback
    $('#keep').disabled=!result.accepted
    $('#keep').textContent=roll.images.length===2?'Finish strip':'Keep photo'
    main.dataset.mode='review';confirm.showModal()
  }
  function retry(){
    click('tap');roll=retake(roll);confirm.close();resume()
  }
  function contactSheet(){
    const c=strip.getContext('2d')
    c.fillStyle='#fff1db';c.fillRect(0,0,strip.width,strip.height)
    c.fillStyle='#28162c';c.font='italic 540 64px Exhibit, serif';c.fillText('Afterglow Lens',52,87)
    const total=roll.images.reduce((a,b)=>a+b.points,0)
    c.font='34px monospace';c.textAlign='right';c.fillText(total+' / 300',2204,82)
    c.textAlign='left'
    for(const [i,shot] of roll.images.entries()){
      const x=52+726*i
      print(c,river,shot.time,shot.w,shot.h,shot.center,x,131,700)
      c.fillStyle='#28162c';c.font='italic 540 48px Exhibit, serif'
      c.fillText(names[i],x,908)
      c.font='32px monospace';c.textAlign='right';c.fillText(String(shot.points),x+700,907);c.textAlign='left'
    }
    $('#total').textContent=total+' / 300 points'
    main.dataset.mode='album';album.showModal()
  }
  function file(){
    strip.toBlob(blob=>{
      if(!blob){save.textContent='Try saving again';return}
      const url=URL.createObjectURL(blob),a=document.createElement('a')
      a.href=url;a.download='Afterglow-Lens.png';document.body.appendChild(a)
      a.click();a.remove()
      setTimeout(()=>URL.revokeObjectURL(url),30000)
    },'image/png')
  }
  function aimAt(x,y){
    if(!live())return
    center=aim(width,height,x,y)
    paint()
  }
  sky.onpointerdown=e=>{
    if(captureId!==null||!live())return
    captureId=e.pointerId;sky.setPointerCapture(captureId);aimAt(e.clientX,e.clientY)
  }
  sky.onpointermove=e=>{if(captureId===e.pointerId)aimAt(e.clientX,e.clientY)}
  sky.onlostpointercapture=()=>{captureId=null}
  shutter.onclick=shoot
  $('#retry').onclick=retry
  confirm.oncancel=e=>{e.preventDefault();retry()}
  $('#keep').onclick=()=>{
    if(!roll.attempt?.accepted)return
    click('tap');roll=keep(roll);confirm.close()
    if(roll.images.length===3)contactSheet()
    else resume()
  }
  $('#again').onclick=$('#restart').onclick=restart
  album.oncancel=e=>e.preventDefault()
  save.onclick=file
  sound.onclick=()=>{
    sound.setAttribute('aria-pressed',String(sound.getAttribute('aria-pressed')!=='true'))
    click('tap')
  }
  function help(){
    if(!live())return
    freeze();main.dataset.mode='help';guide.showModal()
  }
  function leave(){guide.close();resume()}
  $('#help').onclick=help
  $('#back').onclick=leave
  guide.oncancel=e=>{e.preventDefault();leave()}
  window.addEventListener('keydown',e=>{
    if(!live()||e.metaKey||e.ctrlKey||e.altKey)return
    if(e.code==='Space'&&e.target.tagName!=='BUTTON'){
      e.preventDefault();if(!e.repeat)shoot()
    }
    const d=Exposure.side(width,height)*(e.shiftKey?.17:.05)
    const delta={ArrowLeft:[-d,0],ArrowRight:[d,0],ArrowUp:[0,-d],ArrowDown:[0,d]}[e.key]
    if(delta){
      e.preventDefault();aimAt(center.x+delta[0],center.y+delta[1])
    }
    if(e.key==='?')help()
  })
  document.addEventListener('visibilitychange',()=>{
    if(!live())return
    if(document.hidden)freeze()
    else resume()
  })
  window.addEventListener('resize',resize)
  river.src='assets/river.png'
  Promise.all([river.decode(),document.fonts.ready]).then(()=>{
    ready=true;shutter.disabled=false;resize();resume(true);requestAnimationFrame(animate)
  }).catch(()=>{$('#target').textContent='Reload to retry'})
})()
