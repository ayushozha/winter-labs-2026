import {RATE,LENGTH,sample,practice,builtins,resample,describe,identify,labelError,Segmenter} from './signal.mjs'

const $=id=>document.getElementById(id)
const library=builtins(), blank=new Float32Array(125)
let selected=library[0], displayed=selected.profile.bars, candidate=null
let active=null, playback=null, fileTicket=0, choosing=false
const reduced=matchMedia('(prefers-reduced-motion: reduce)')

function button(id,label,symbol){
  const node=$(id)
  node.querySelector('span').textContent=label
  node.querySelector('use').setAttribute('href','#'+symbol)
}
function message(text='',error=false){
  $('feedback').textContent=text
  $('feedback').hidden=!text
  $('feedback').classList.toggle('error',error)
}
function lessonText(text,error=false){
  $('lessonMsg').textContent=text
  $('lessonMsg').classList.toggle('error',error)
}
function paint(canvas,bars,elapsed=-1){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w || !h) return
  const dpr=Math.min(2,devicePixelRatio||1), small=w<550, left=small?18:24
  const ctx=canvas.getContext('2d')
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  ctx.scale(dpr,dpr)
  const high=h-(small?25:29),cy=high/2,span=w-left*2,step=span/bars.length
  ctx.fillStyle='#fffdf6';ctx.strokeStyle='#b4c4ad95';ctx.lineWidth=1
  ctx.font='530 '+(small?13:20)+'px Inter, sans-serif'
  ctx.textAlign='center';ctx.textBaseline='bottom'
  ctx.beginPath()
  for(let i=0;i<=4;i++){
    const x=left+i*span/4
    ctx.moveTo(x,2);ctx.lineTo(x,high-2)
    ctx.fillText((i/2).toFixed(1),x,h)
  }
  for(const fraction of [.11,.5,.89]){ctx.moveTo(0,high*fraction);ctx.lineTo(w,high*fraction)}
  ctx.stroke();ctx.lineCap='round';ctx.lineWidth=Math.max(1,step*.69)
  for(let i=0;i<bars.length;i++){
    const x=left+(i+.5)*step,dy=(high/2-ctx.lineWidth*.53)*bars[i]
    ctx.strokeStyle=(i+.5)/bars.length<elapsed?'#ffd0b5':'#fb532e'
    ctx.beginPath();ctx.moveTo(x,cy-Math.max(.08,dy));ctx.lineTo(x,cy+Math.max(.08,dy));ctx.stroke()
  }
  if(elapsed>=0 && elapsed<1) {
    ctx.lineWidth=2;ctx.strokeStyle='#fff'
    ctx.beginPath();ctx.moveTo(left+elapsed*span,0);ctx.lineTo(left+elapsed*span,high);ctx.stroke()
  }
}
function monitor(mode,title,bars,state=''){
  $('monitor').dataset.state=state
  $('mode').textContent=mode
  $('result').textContent=title
  $('graph').setAttribute('aria-label',title+' · '+mode+' · relative amplitude over two seconds')
  displayed=bars
  paint($('graph'),displayed)
}
function preview(item){
  endPlayback()
  release()
  selected=item
  monitor(item.kind?'Sample':'Taught sound',item.name,item.profile.bars)
  $('play').hidden=!item.kind
  message(item.kind?'':'Showing your saved sound signature. No playable recording was kept.')
}
function list(){
  $('list').replaceChildren()
  for(const item of library){
    const row=$('row').content.firstElementChild.cloneNode(true)
    row.dataset.kind=item.kind||'custom'
    row.querySelector('.badge use').setAttribute('href','#'+(item.kind||'wave'))
    row.querySelector('strong').textContent=item.name
    row.querySelector('small').textContent=item.kind?'Built in':'Taught'
    const view=row.querySelector('.preview'), remove=row.querySelector('.remove')
    view.setAttribute('aria-label','Preview '+item.name)
    view.onclick=()=>{
      preview(item)
      if($('monitor').getBoundingClientRect().top<0) $('monitor').scrollIntoView({block:'center'})
    }
    remove.hidden=!!item.kind
    remove.setAttribute('aria-label','Remove '+item.name)
    remove.onclick=()=>{
      if(item.kind) return
      library.splice(library.indexOf(item),1)
      list();preview(library[0])
      message('Removed '+item.name+' from this tab.')
      $('teach').focus()
    }
    $('list').append(row)
  }
}
function compare(pcm,source){
  const profile=describe(pcm), result=identify(profile,library)
  pcm.fill(0)
  const heading={quiet:'Too quiet',ambiguous:'Similar sounds',unknown:'No clear match',match:result.name}
  const details={
    quiet:'Try a louder clip with the sound near the start.',
    unknown:'That sound differs from your library. Try teaching it with a clear example.',
    ambiguous:'Two examples sound too similar. Try removing a duplicate or recording a clearer example.',
    match:'Possible match by rhythm and frequency. Check the source before acting.'
  }
  monitor(source+' · '+(result.name?'Possible match':'Check sound'),heading[result.why],profile?.bars||blank,result.name?'match':'unknown')
  $('play').hidden=true
  message(details[result.why])
}
function endPlayback(){
  const old=playback
  playback=null
  if(old){
    cancelAnimationFrame(old.frame)
    old.sound.onended=null
    old.context.close().catch(()=>{})
    paint($('graph'),displayed)
  }
  button('play','Play sample','ear')
}
$('play').onclick=async()=>{
  if(playback) return endPlayback()
  if(!selected.kind || active) return
  try{
    const context=new AudioContext(),sound=context.createBufferSource()
    const item=playback={context,sound,frame:0}
    const track=context.createBuffer(1,LENGTH,RATE)
    track.copyToChannel(sample(selected.kind),0)
    sound.buffer=track;sound.connect(context.destination)
    sound.onended=()=>{ if(playback===item) endPlayback() }
    button('play','Stop sample','sq')
    await context.resume()
    if(playback!==item)return
    const start=context.currentTime
    sound.start()
    function animate(){
      if(playback!==item)return
      paint($('graph'),displayed,(context.currentTime-start)/2)
      item.frame=requestAnimationFrame(animate)
    }
    if(!reduced.matches) animate()
  }catch{
    endPlayback()
    message('This browser could not play the sample. You can still preview its shape.',true)
  }
}
function lessonValid(){ $('add').disabled=!candidate || !!labelError($('label').value,library) || !!active }
function release(){
  const session=active
  active=null
  if(session){
    session.segment?.clear()
    session.source?.disconnect()
    if(session.tap){session.tap.port.onmessage=null;session.tap.disconnect()}
    session.stream?.getTracks().forEach(track=>track.stop())
    session.context?.close().catch(()=>{})
  }
  button('listen','Start listening','micro')
  button('mic','Mic off','off')
  button('record','Record 2 s','micro')
  $('choose').disabled=false
  $('practiceLearn').disabled=false
  lessonValid()
}
function finish(note,error=false){
  const teaching=active?.teaching
  release()
  if(teaching){
    lessonText(note,error)
  }else{
    preview(selected);message(note,error)
  }
}
function accept(pcm){
  const profile=describe(pcm)
  pcm.fill(0)
  candidate=profile
  $('mini').hidden=!profile
  if(profile){
    paint($('mini'),profile.bars)
    lessonText('Signature ready. Only its shape and frequency summary will stay in this tab.')
  }else lessonText('This example is too quiet. Try a clearer sound in the first two seconds.',true)
  lessonValid()
}
async function capture(teaching){
  if(active){finish('Microphone stopped.');return}
  endPlayback()
  const session=active={teaching}
  button('mic','Requesting','micro')
  if(teaching){
    button('record','Cancel','sq');$('choose').disabled=true;$('practiceLearn').disabled=true
    lessonText('Waiting for microphone permission…')
  }else{
    button('listen','Cancel','sq')
    $('play').hidden=true
    monitor('Mic off','Waiting for permission',blank)
    message('Cancel at any time to stop the request.')
  }
  lessonValid()
  try{
    if(!navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) throw new Error('support')
    const context=session.context=new AudioContext()
    await context.resume()
    if(active!==session)return
    const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,noiseSuppression:false,autoGainControl:false,echoCancellation:false}})
    if(active!==session){stream.getTracks().forEach(track=>track.stop());return}
    session.stream=stream
    stream.getAudioTracks()[0].onended=()=>{
      if(active===session)finish('Microphone disconnected.',true)
    }
    await context.audioWorklet.addModule('./capture.mjs')
    if(active!==session)return
    const segment=session.segment=new Segmenter(context.sampleRate,teaching)
    const tap=session.tap=new AudioWorkletNode(context,'visual-tap')
    session.source=context.createMediaStreamSource(stream)
    tap.port.onmessage=({data})=>{
      if(active!==session)return
      segment.push(data,pcm=>{
        if(active!==session)return
        if(teaching){release();accept(pcm)}
        else compare(pcm,'Live')
      })
    }
    session.source.connect(tap)
    tap.connect(context.destination)
    button('mic','Mic on','micro')
    if(teaching){
      button('record','Stop','sq')
      lessonText('Recording now. Make your sound.')
    }else{
      button('listen','Stop listening','sq')
      monitor('Live','Listening…',blank)
      message('Waiting for a sound to rise above the background. Keep this tab visible.')
    }
  }catch(err){
    if(active!==session)return
    const detail=err.name==='NotAllowedError'?'Microphone access was declined.':'Microphone unavailable. Use HTTPS and a browser with audio capture.'
    finish(detail+' You can use an audio file instead.',true)
  }
}
$('listen').onclick=()=>{if(active)finish('Listening stopped.');else{endPlayback();$('ask').showModal()}}
$('allow').onclick=()=>{$('ask').close();capture(false)}
$('record').onclick=()=>capture(true)
$('guide').onclick=()=>{endPlayback();$('info').showModal()}
$('teach').onclick=()=>{
  if(active)finish('Listening stopped.')
  endPlayback()
  candidate=null;$('label').value='';$('mini').hidden=true
  lessonText('Audio up to 5 MB stays in this tab. Examples clear on reload.')
  lessonValid()
  $('lesson').showModal()
}
$('lesson').addEventListener('close',()=>{
  if(active?.teaching)release()
  fileTicket++;candidate=null
  $('mini').hidden=true;$('label').value=''
})
$('label').oninput=()=>{
  const error=labelError($('label').value,library)
  lessonText(error || (candidate?'Signature ready. Add this sound to your library.':'Choose an audio file or record an example.'),!!error)
  lessonValid()
}
$('add').onclick=()=>{
  if($('add').disabled || !candidate || labelError($('label').value,library))return
  const item={name:$('label').value.trim(),profile:candidate}
  library.push(item)
  $('lesson').close()
  list();preview(item)
}
function file(teaching){
  if(active)finish('Listening stopped.')
  endPlayback()
  choosing=teaching
  $('audioFile').value=''
  $('audioFile').click()
}
$('test').onclick=()=>{$('info').close();file(false)}
$('choose').onclick=()=>file(true)
$('practiceLearn').onclick=()=>{
  if(!$('label').value.trim())$('label').value='Washer'
  accept(practice())
}
$('practice').onclick=()=>{
  $('info').close()
  release()
  compare(practice(true),'Practice')
  if($('monitor').dataset.state==='unknown')message('Try Teach a sound, choose Use the practice chime and add it. Then check this quieter version again.')
}
$('audioFile').onchange=async()=>{
  const selectedFile=$('audioFile').files[0], teaching=choosing
  if(!selectedFile)return
  $('audioFile').value=''
  const ticket=++fileTicket
  const explain=teaching?lessonText:message
  if(selectedFile.size>5*1024*1024){explain('Choose an audio file smaller than 5 MB.',true);return}
  const busy=teaching?[$('add'),$('record'),$('choose'),$('practiceLearn')]:[$('listen'),$('teach'),$('guide'),$('play')]
  let context
  try{
    busy.forEach(b=>b.disabled=true)
    explain('Reading the first two seconds…')
    context=new OfflineAudioContext(1,LENGTH,RATE)
    const decoded=await context.decodeAudioData(await selectedFile.arrayBuffer())
    if(ticket!==fileTicket)return
    const combined=new Float32Array(Math.min(decoded.length,decoded.sampleRate*2))
    for(let k=0;k<decoded.numberOfChannels;k++){
      const input=decoded.getChannelData(k)
      for(let i=0;i<combined.length;i++)combined[i]+=input[i]/decoded.numberOfChannels
    }
    const clip=new Float32Array(LENGTH)
    clip.set(resample(combined,decoded.sampleRate))
    if(teaching)accept(clip);else compare(clip,'File')
  }catch{
    if(ticket===fileTicket)explain('Could not read that sound. Choose a short WAV or another supported audio file.',true)
  }finally{
    busy.forEach(b=>b.disabled=false)
    lessonValid()
  }
}
for(const closer of document.querySelectorAll('[data-dismiss]')) closer.onclick=()=>closer.closest('dialog').close()
function sleep(){
  if(active)finish('Listening stopped when the tab became hidden.')
  endPlayback()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)sleep()})
addEventListener('pagehide',sleep)
const redraw=()=>{
  paint($('graph'),displayed)
  if(candidate)paint($('mini'),candidate.bars)
}
new ResizeObserver(redraw).observe($('graph'))
document.fonts.ready.then(redraw)
list()
preview(selected)
