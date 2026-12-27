import {roads,start,step,leg,keys,xy,plan} from './streets.mjs'
import {renderer} from './plow.mjs'
const $=s=>document.querySelector(s),cv=$('#game'),map=new Image()
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), symbols={up:'↑',down:'↓',left:'←',right:'→'}
let id=0,l,state,trip,f,dir,q,elapsed=0,started=false,hint,sound=true,timed=true,best={},audio
let frame=0,redraw=true,lastPaint=0,waiting=false
try{
 const a=JSON.parse(localStorage.getItem('drift-duty-01')||'{}')
 sound=a.sound!==false;timed=a.timed!==false
 if(a.best&&typeof a.best==='object')best=a.best
}catch{}
function save(){try{localStorage.setItem('drift-duty-01',JSON.stringify({sound,timed,best}))}catch{}}
function noise(kind){
 if(!sound||!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume().catch(()=>{})
 const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
 const [a,b,len]=({move:[49,99,.27],bell:[490,840,.38],no:[129,66,.18],salt:[305,639,.23]})[kind]
 osc.type=kind==='move'?'triangle':'sine';osc.frequency.setValueAtTime(a,now);osc.frequency.exponentialRampToValueAtTime(b,now+len)
 gain.gain.setValueAtTime(.002,now);gain.gain.exponentialRampToValueAtTime(.1,now+.02);gain.gain.exponentialRampToValueAtTime(.0001,now+len)
 osc.connect(gain).connect(audio.destination);osc.start(now);osc.stop(now+len+.01)
}
const pad=n=>String(n).padStart(2,'0')
function say(text){$('#notice').textContent=text}
function clock(){
 const time=Math.max(0,Math.ceil(l.seconds-elapsed))
 const read=timed?pad(Math.floor(time/60))+':'+pad(time%60):'FREE'
 if($('#timer').textContent!==read)$('#timer').textContent=read
 $('#timer').classList.toggle('late',timed&&time<10)
}
function update(message){
 redraw=true
 const won=state.done.toString(2).split('1').length-1
 $('#meter').textContent=state.steps+' '+(state.steps===1?'block':'blocks')
 $('#queue').textContent=q.map(d=>symbols[d]).join(' ')
 $('#targets').setAttribute('aria-label',won+' of 3 cabins cleared')
 document.querySelectorAll('#targets b').forEach((b,i)=>{
  const hit=!!(state.done&(1<<i));b.classList.toggle('done',hit);b.textContent=hit?'✓':i+1
 })
 $('#load').hidden=id===0
 $('#load b').textContent=state.salt+'/'+l.cap
 $('#audio').setAttribute('aria-pressed',String(sound));$('#audio').textContent=sound?'Sound on':'Muted'
 $('#mode').textContent=timed?'Play without a timer':'Play with a timer'
 cv.setAttribute('aria-label','Plow at row '+(Math.floor(state.pos/4)+1)+', column '+(state.pos%4+1)+'. '+won+' cabins cleared. Salt '+state.salt+'. Open roads '+Object.keys(keys).filter(d=>leg(l,state,d)).join(', ')+'.')
 clock()
 if(message)say(message)
}
function shut(){for(const d of document.querySelectorAll('dialog[open]'))d.close()}
function open(name){shut();$(name).showModal()}
function begin(i){
 shut();id=i;l=roads[i];state=start(l);q=[];f=0;trip=null;hint=null;dir='right';elapsed=0;started=false;waiting=false
 $('#select').innerHTML=pad(i+1)+' <span>'+l.title+'</span> ▾'
 update(i===0?innerWidth<796?'Tap arrows to clear all three driveways':'Arrow keys to steer · Clear all three driveways':'Cross under each pin · Yellow crates refill salt')
}
function finish(won){
 trip=null;q=[];waiting=true
 const score=state.steps,slot=(timed?'timed':'free')+id
 if(won){
  if(!Number.isInteger(best[slot])||score<best[slot])best[slot]=score
  save()
 }
 $('#badge').textContent='Shift '+pad(id+1)+'  /  '+l.title
 $('#headline').textContent=won?(id===3?'Village clear!':'All clear!'):'Time’s up'
 $('#result').textContent=won?score+' blocks · Best '+best[slot]+' · Shortest '+plan(l).length+(timed?' · '+elapsed.toFixed(1)+' seconds':''):'Every first pass needs salt. Try the hint button for a shorter route or play without the clock.'
 $('#advance').textContent=won?(id===3?'All shifts':'Next shift'):'Play untimed'
 $('#advance').onclick=()=>{if(!won){timed=false;save();begin(id)}else if(id===3)choose();else begin(id+1)}
 update(won?'All three driveways are clear':'The shift has ended')
 open('#finish')
}
function arrive(){
 const prev=state
 state=step(l,state,trip.d);dir=trip.d;trip=null;f=0
 if(prev.done!==state.done){
  noise('bell')
  update(!state.salt&&state.done!==7?'Driveway clear · Refill at a yellow crate':'Driveway clear!')
 }else if(state.salt>prev.salt){noise('salt');update('Salt refilled · Head for a gold pin')}
 else update(!state.salt?'Out of salt · Drive to a yellow crate':'Cross under each gold pin')
 if(state.done===7)finish(true)
}
function drive(d){
 if(waiting||$('dialog[open]'))return
 if(trip){
  if(q.length<3){q.push(d);update('Next turns '+q.map(k=>symbols[k]).join(' '))}
  return
 }
 hint=null
 const m=leg(l,state,d)
 if(!m){noise('no');q=[];update('Road closed · Choose another direction');return}
 trip=m;f=0;started=true;noise('move');update('Clearing the road…')
 if(reduced.matches)arrive()
}
function pause(){if(!waiting&&!$('dialog[open]'))open('#options')}
function choose(){
 const list=$('#choices');list.replaceChildren()
 roads.forEach((r,i)=>{
  const b=document.createElement('button'),record=best[(timed?'timed':'free')+i]
  b.textContent=pad(i+1)+'  '+r.title
  const p=document.createElement('strong')
  p.textContent=Number.isInteger(record)?record+' blocks':'—'
  b.append(p);b.onclick=()=>begin(i);list.append(b)
 })
 $('#record').textContent=(timed?'Timed':'Untimed')+' · Shortest trips recorded on this device'
 open('#shifts')
}
function back(){shut();if(waiting)open('#finish')}
document.querySelectorAll('dialog').forEach(el=>el.oncancel=e=>{e.preventDefault();back()})
$('#pause').onclick=pause
$('#resume').onclick=back
$('#mode').onclick=()=>{timed=!timed;save();begin(id)}
$('#guide').onclick=$('#help').onclick=()=>open('#rules')
$('#closeRules').onclick=$('#back').onclick=back
$('#restart').onclick=$('#new').onclick=$('#retry').onclick=()=>begin(id)
$('#select').onclick=choose
$('#audio').onclick=()=>{sound=!sound;save();update();noise('salt')}
$('#hint').onclick=()=>{
 if(trip)return say('Wait for the next stop for a hint')
 hint=plan(l,state)?.[0]
 if(hint)update('Go '+hint+' '+symbols[hint]+' · Shortest route from here')
}
for(const b of document.querySelectorAll('[data-d]'))b.onclick=()=>drive(b.dataset.d)
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 const key=e.key.toLowerCase()
 if(key==='p'&&$('#options').open){e.preventDefault();back();return}
 if($('dialog[open]')||e.repeat)return
 const d=({arrowleft:'left',arrowright:'right',arrowup:'up',arrowdown:'down',a:'left',d:'right',w:'up',s:'down'})[key]
 if(d){e.preventDefault();drive(d)}
 else if(key==='r')begin(id)
 else if(key==='p'||key==='escape'){e.preventDefault();pause()}
})
let pointer
cv.onpointerdown=e=>{pointer=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)}
cv.onpointercancel=()=>{pointer=null}
cv.onpointerup=e=>{
 if(!pointer)return
 let dx=e.clientX-pointer[0],dy=e.clientY-pointer[1];pointer=null
 if(Math.hypot(dx,dy)<18){
  const box=cv.getBoundingClientRect(),[x,y]=xy(trip?trip.to:state.pos)
  dx=(e.clientX-box.left)*1600/box.width-x;dy=(e.clientY-box.top)*1000/box.height-y
  if(Math.hypot(dx,dy)<54)return
 }
 drive(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down')
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&started)pause()})
map.src='assets/map.png'
await Promise.all([map.decode(),document.fonts.ready])
const draw=renderer(cv.getContext('2d'),map)
function paint(t){
 const dt=frame?Math.min(.25,(t-frame)/1000):0;frame=t
 if(!$('dialog[open]')&&started&&!waiting){
  elapsed+=dt;clock()
  if(timed&&elapsed>=l.seconds)finish(false)
  else if(trip){
   f+=dt/trip.time
   if(f>=1){arrive();if(q.length&&!waiting)drive(q.shift())}
  }
 }
 if(redraw||!reduced.matches&&t-lastPaint>=25&&!$('dialog[open]')){
  draw(l,state,trip,f,dir,reduced.matches?0:t/1000,{hint})
  lastPaint=t;redraw=false
 }
 requestAnimationFrame(paint)
}
begin(0)
cv.dataset.ready='true'
requestAnimationFrame(paint)
