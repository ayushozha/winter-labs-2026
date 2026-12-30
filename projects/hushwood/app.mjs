import {start,step,won,lost,status,labels,nights,rule,bests} from './rules.mjs'
import {scene} from './scene.mjs'
const $=s=>document.getElementById(s)
const KEY='winterlabs:hushwood:v1',two=n=>String(n).padStart(2,'0'),count=(n,w)=>n+' '+w+(n===1?'':'s')
const intro=$('rule').textContent,clean=a=>a.filter(b=>b===0).length
// best[i]: fewest slips (times it got in) on any kept run of night i, or null. Storage can be blocked inside an iframe.
const load=()=>{try{return bests(localStorage.getItem(KEY))}catch{return bests()}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({best}))}catch{}}
let best=load(),run=best.map(()=>null),level=0,slips=0,moves=[],s=start(0),keyed=false
// nights unlock in order: the furthest one open is the first not yet kept
const reach=()=>{const i=best.indexOf(null);return i<0?nights-1:i}
const choice=(name,i)=>'<button data-a="'+i+'"'+(i>3?' class="hush"':'')+(name?'':' disabled')+' aria-keyshortcuts="'+(i+1)+'" aria-label="'+(i>3?'Hush, '+s.h+' left':'Lock '+'ABCD'[i]+(s.lit?', '+count(s.lit[i],'light'):''))+'"><span>'+(i+1)+'</span>'+(name||(i>3?'Hush ×0':'ABCD'[i]))+'</button>'
// set a line of text; when it really changes, replay its fade so the eye is drawn to it
const say=(el,text)=>{if(el.textContent!==text){el.textContent=text;el.classList.remove('tick');void el.offsetWidth;el.classList.add('tick')}}
const night=(b,i)=>'<button data-n="'+i+'" class="'+(b===0?'clean':b?'kept':'')+'"'+(i===level?' aria-current="step"':'')+(i>reach()?' disabled':'')+' aria-label="Night '+(i+1)+(b===0?', kept clean':b?', kept, best '+count(b,'slip'):'')+'">'+(i+1)+(b===0?'★':'')+'</button>'
function render(){
 const ok=won(s),failed=lost(s),end=ok&&level===nights-1,rung=start(level).n-s.n
 const text=(end?'All '+nights+' nights kept. ':ok?'Night '+(level+1)+' kept'+(slips?' after '+count(slips,'slip'):', clean')+'. ':'')+status(s,slips>2)
 $('level').textContent=two(level+1)+' / '+two(nights)
 $('bells').textContent='●'.repeat(rung)+'○'.repeat(s.n)
 $('bells').setAttribute('aria-label',count(rung,'bell')+' rung, '+s.n+' to go')
 $('art').innerHTML=scene(s)
 say($('rule'),end?(clean(run)===nights?'A flawless watch. It took every light and never once came in.':'Dawn. It took every light, but the cabin held.')+' Nights kept clean this watch: '+clean(run)+' of '+nights+'. Best on this device: '+clean(best)+' of '+nights+'. Pick a night below to keep it again.':rule(level)||intro)
 say($('status'),text)
 $('undo').disabled=!moves.length
 $('advance').hidden=!ok
 $('advance').textContent=end?'Replay ↺':'Continue →'
 $('choices').innerHTML=ok?'':failed?'<button id="again">Try again ↺</button>':labels(s).map(choice).join('')
 $('nights').innerHTML=best.map(night).join('')
 document.body.dataset.phase=end?'end':ok?'clear':failed?'retry':'play'
}
// Apply a change and redraw. If the control that held focus is now gone, disabled or hidden, keyboard players
// get focus on a live control; pointer players just have it released, so no ring appears and keys keep working.
function act(change,prefer){
 const held=document.activeElement
 change();render()
 if(!held||held===document.body||held.isConnected&&!held.disabled&&!held.hidden)return
 if(!keyed)return held.blur()
 ;(document.querySelector('[data-a="'+prefer+'"]:enabled')||document.querySelector('#choices button:enabled')||$(won(s)?'advance':'reset')).focus({preventScroll:true})
}
function go(i){
 if(won(s)||lost(s)||!labels(s)[i])return
 act(()=>{
  moves.push(s);s=step(s,i)
  if(lost(s))slips++
  if(won(s)){run[level]=slips;best[level]=Math.min(best[level]??slips,slips);save()}
 },i)
}
const restart=()=>act(()=>{moves=[];s=start(level)})
// entering a night (Continue, Replay or the night strip) starts a fresh count of slips; night 1 starts a new watch
const enter=l=>act(()=>{if(!l)run=run.map(()=>null);level=l;slips=0;moves=[];s=start(l)})
$('choices').onclick=e=>{const b=e.target.closest('button');if(b)b.id?restart():go(+b.dataset.a)}
$('nights').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)enter(+b.dataset.n)}
$('undo').onclick=()=>{if(moves.length)act(()=>{s=moves.pop()})}
$('reset').onclick=restart
$('advance').onclick=()=>{if(won(s))enter((level+1)%nights)}
addEventListener('pointerdown',()=>{keyed=false},true)
addEventListener('keydown',e=>{
 keyed=true
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 const k=e.key.toLowerCase()
 if(/^[1-9]$/.test(k))go(+k-1)
 if(k==='h')go(4)
 if(k==='z')$('undo').click()
 if(k==='enter'&&document.activeElement===document.body)(won(s)?$('advance'):$('again'))?.click()
})
render()
