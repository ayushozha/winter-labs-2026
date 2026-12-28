(() => {
  'use strict'
  const el=id=>document.getElementById(id)
  const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false})
  const art=Fjord(ctx),scene=el('scene'), panel=el('panel')
  const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
  let state=Bay.fresh(),sound=true,paused=false,mode=false,slow=quiet,pressed=null
  let best=0,audio,width,height,ratio,previous,viewKey='',oldAim='',lastDraw=0
  try{best=Math.max(0,Number(localStorage.getItem('spoutscout-v1'))||0)}catch{}
  function storeScore(){
    if(state.score<=best)return
    best=state.score
    try{localStorage.setItem('spoutscout-v1',String(best))}catch{}
  }
  function note(kind){
    if(!audio||!sound)return
    const now=audio.currentTime
    const [low,high,length]=({aim:[180,341,.07],target:[625,827,.06],leap:[243,875,.18],
      perfect:[790,1380,.35],hit:[590,930,.25],splash:[240,52,.33],
      lost:[184,73,.53],won:[740,1480,.7]})[kind]||[]
    if(!low)return
    const o=audio.createOscillator(),g=audio.createGain()
    o.type=kind==='splash'?'triangle':'sine'
    o.frequency.setValueAtTime(low,now)
    o.frequency.exponentialRampToValueAtTime(high,now+length*.77)
    g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.093,now+.009)
    g.gain.exponentialRampToValueAtTime(.0001,now+length)
    o.connect(g);g.connect(audio.destination);o.start(now);o.stop(now+length+.02)
  }
  function unlock(){
    if(!sound)return
    try{
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)()
      if(audio.state==='suspended')audio.resume().catch(()=>{})
    }catch{}
  }
  function rescale(){
    width=scene.clientWidth;height=scene.clientHeight
    ratio=Math.min(devicePixelRatio||1,2,2600/Math.max(1,width))
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
    art.scene(state,width,height,quiet)
  }
  function update(){
    const s=state,p=s.phase, plan=Bay.predict(s)
    const cue=p==='aim'?plan.bull?'bull':plan.hit?'good':'off':''
    if(cue==='good'&&oldAim==='off')note('target')
    oldAim=cue
    const key=[p,s.stage,s.hearts,s.score,s.tries,cue,paused,mode,slow,s.streak].join('/')
    if(key===viewKey)return
    viewKey=key
    const lit=s.history.length, finished=p==='lost'||p==='won'
    const opening=(!s.tries&&p==='ready')
    scene.dataset.phase=paused?'paused':p
    el('points').textContent=String(s.score).padStart(4,'0')
    el('ledger').textContent=lit+' / 12'
    el('lives').textContent='♥ '.repeat(s.hearts).trim()
    el('lives').setAttribute('aria-label',s.hearts+' lives')
    el('chain').replaceChildren(...Array.from({length:12},(_,i)=>{
      const tick=document.createElement('i')
      if(i<lit)tick.className='done'
      return tick
    }))
    el('intro').hidden=!opening||paused
    el('banner').hidden=opening||paused||finished||p!=='ready'
    el('leg').textContent=s.streak>1?'Bullseye streak ×'+s.streak:'Beacon '+String(s.stage+1).padStart(2,'0')
    el('place').textContent=Bay.route[s.stage]
    el('launch').hidden=paused||finished||p==='leap'
    el('launch').dataset.hit=cue|| (p==='ready'?'ready':'wait')
    const fire=mode?'Tap again':'Release'
    let a=mode?'Tap to aim':'Hold to aim',help=fire+' over the gold · Touch or Space'
    if(p==='ready' && s.stage>=3)help='Aim for the white line · It predicts the drift'
    if(p==='aim'){
      a=cue==='off'?'Aiming…':cue==='good'?fire+'!':'Bullseye!'
      help=cue==='off'?(s.stage>=3?'Match the landing dot to the white line':'Wait for the landing dot to turn green'):
        cue==='bull'?fire+' now for bonus points':fire+' now to land'
    }
    if(p==='leap'){a='Up we go!';help='Hit the center three times to restore a heart.'}
    if(p==='land'||p==='travel'){
      a=s.extra?'Heart restored':s.bull?'Perfect landing':s.hit?'Beacon lit!':'Splash!'
      help=s.hit?(s.streak?'Bullseye streak ×'+s.streak:'Aim for the center to start a streak.'):
        s.hearts?'Try the same crossing again.':'Time for a warm blanket.'
    }
    el('action').textContent=a;el('help').textContent=help
    el('status').textContent=(p==='ready'?'Beacon '+(s.stage+1)+'. ':'')+a+' '+help
    panel.hidden=!(paused||finished)
    el('pause').disabled=!panel.hidden
    el('sound').disabled=!panel.hidden
    if(!panel.hidden){
      el('kicker').textContent=paused?'Spout Scout':lit+' of 12 lit'
      panel.querySelector('h2').textContent=paused?'Taking a breather':p==='won'?'A bay of light!':'Back to shore'
      el('detail').textContent=paused?
        'Aim for the gold. At drifting beacons, the white line shows where the ice will be. Three bullseyes in a row restore a heart.'+'\nBest score '+best:
        s.score+' points · Best '+best+'\n'+s.perfect+' bullseyes · Longest streak '+s.bestStreak
      el('again').textContent=paused?'Resume':'Play again'
      el('taps').textContent=mode?'Aim in two taps':'Aim by holding'
      el('slow').textContent=slow?'Speed 0.7×':'Speed 1×'
      el('restart').hidden=!paused
    }
  }
  function begin(){
    if(paused)return
    if(mode&&state.phase==='aim'){finish();return}
    if(Bay.down(state)){unlock();note('aim');update()}
  }
  function finish(){if(!paused&&Bay.release(state)){note('leap');update()}}
  function stop(){
    pressed=null;Bay.cancel(state);update()
  }
  function pause(){
    if(state.phase==='lost'||state.phase==='won')return
    stop();paused=true;update();el('again').focus({preventScroll:true})
  }
  function resume(){
    paused=false;pressed=null;previous=undefined;update();el('launch').focus({preventScroll:true})
  }
  function replay(){state=Bay.fresh(state.seed+1);resume()}
  el('again').onclick=()=>paused?resume():replay()
  el('restart').onclick=replay
  el('pause').onclick=pause
  el('sound').onclick=()=>{
    sound=!sound
    el('volume').setAttribute('d',sound?'M16 8q4 4 0 8 M19 5q7 7 0 14':'M16 9l6 6m0 -6l-6 6')
    el('sound').setAttribute('aria-label',sound?'Mute sound':'Enable sound')
    unlock();note('target')
    el('sound').blur()
  }
  el('taps').onclick=()=>{mode=!mode;update()}
  el('slow').onclick=()=>{slow=!slow;update()}
  scene.addEventListener('contextmenu',e=>e.preventDefault())
  scene.addEventListener('pointerdown',e=>{
    if(!panel.hidden||pressed!==null||e.button!==0||!e.isPrimary||e.target.closest('.actions'))return
    e.preventDefault()
    scene.focus({preventScroll:true})
    scene.setPointerCapture(e.pointerId)
    pressed=e.pointerId;begin()
  })
  scene.addEventListener('pointerup',e=>{
    if(e.pointerId!==pressed)return
    pressed=null
    if(!mode)finish()
  })
  for(const name of ['lostpointercapture','pointercancel'])scene.addEventListener(name,e=>{if(e.pointerId===pressed)stop()})
  document.addEventListener('keydown',e=>{
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
    if(e.key==='Escape'||e.code==='KeyP'){e.preventDefault();paused?resume():pause();return}
    if(e.code!=='Space'&&e.code!=='Enter')return
    if(e.target.closest('button')&&e.target.id!=='launch')return
    if(!panel.hidden||pressed!==null)return
    e.preventDefault();pressed=e.code;begin()
  })
  document.addEventListener('keyup',e=>{
    if(e.code!==pressed)return
    e.preventDefault();pressed=null;if(!mode)finish()
  })
  el('launch').onclick=e=>{if(e.detail===0&&panel.hidden){if(state.phase==='aim')finish();else begin()}}
  function suspended(){
    if(panel.hidden&&(state.tries||state.phase==='aim'))pause()
    else stop()
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspended()})
  window.addEventListener('blur',suspended)
  function frame(ts) {
    const dt=previous===undefined?0:Math.min(.09,(ts-previous)/1000)
    previous=ts
    if(!paused){
      Bay.step(state,dt*(slow?.7:1),kind=>{
        note(kind);storeScore();update()
        if(kind==='won'||kind==='lost')el('again').focus({preventScroll:true})
      })
      update()
      if(state.phase!=='ready'||ts-lastDraw>=32){
        art.scene(state,width,height,quiet);lastDraw=ts
      }
    }
    requestAnimationFrame(frame)
  }
  addEventListener('resize',rescale)
  rescale();update();requestAnimationFrame(frame)
})()
