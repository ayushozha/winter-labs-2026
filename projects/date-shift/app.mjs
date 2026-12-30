import {start,step,won,lost,status,labels,count,brief,told} from './rules.mjs'
import {scene,caption,planner} from './scene.mjs'
const $=s=>document.getElementById(s)
const KEY='winterlabs:date-shift:v1'
const two=n=>(n<10?'0':'')+n
const tally=n=>n?n+(n>1?' slips':' slip'):'clean'
const months=Array.from({length:count},(_,l)=>start(l).m)
const line=document.createElement('span')
// best[stage] is the fewest slips (undos and dead ends) a clear ever took. Storage may be blocked in an embed.
let best=[]
try{best=JSON.parse(localStorage.getItem(KEY)).slips}catch{}
best=months.map((_,l)=>Number.isInteger(best?.[l])&&best[l]>=0?best[l]:null)
let level=0,moves=[],s=start(0),slips=0,note='',run=[],end=false
// Second status line: the result, the way out of a dead end, the last move, or the plan from here.
function about(){
 const clean=run.filter(v=>v===0).length
 if(end)return clean===count?'A clean sheet: no undo and no dead end anywhere.':clean+' of '+count+' stages clean. Replay to tidy up the rest.'
 if(won(s))return moves.length+' moves, the fewest possible, '+(slips?'after '+tally(slips)+'. Restart for a clean go.':'with no slips.')
 if(lost(s))return 'Undo takes back that move.'
 return note||(moves.length?'':s.tip)||brief(s)+(best[level]==null?'':' Best so far: '+tally(best[level])+'.')
}
function render(){
 const ok=won(s),failed=lost(s),held=document.activeElement
 $('level').textContent=two(level+1)+' / '+two(count)
 $('art').innerHTML=end?planner(run,months):scene(s)
 $('art').setAttribute('aria-label',end?'Planner: '+run.map((v,l)=>'stage '+(l+1)+' '+tally(v)).join(', '):caption(s))
 line.textContent=about()
 $('status').replaceChildren(end?'All '+count+' appointments kept. ':(ok?'Stage clear! ':'')+status(s)+' ',line)
 $('undo').disabled=!moves.length||ok
 $('advance').hidden=!ok
 $('advance').textContent=end?'Replay ↺':level===count-1?'Finish →':'Continue →'
 $('choices').innerHTML=ok?'':failed?'<button id="again">Try again ↺</button>':labels(s).map((name,i)=>'<button data-a="'+i+'" '+(name?'':'disabled')+'><span>'+(i+1)+'</span>'+(name||'—')+'</button>').join('')
 if($('again'))$('again').onclick=restart
 document.body.dataset.phase=end?'end':ok?'clear':failed?'retry':'play'
 // A control that held focus hands it on: to the main action once the stage ends, else to the same choice or the first one.
 if(!held||held===document.body)return
 const main=$('again')||(ok&&$('advance')),gone=!held.isConnected||held.disabled||held.hidden
 const to=main||(gone&&(document.querySelector('[data-a="'+held.dataset.a+'"]:enabled')||document.querySelector('#choices button:enabled')))
 if(to)to.focus({preventScroll:true})
}
function go(i){
 if(won(s)||lost(s)||!labels(s)[i])return
 const next=step(s,i)
 if(JSON.stringify(s)===JSON.stringify(next))return
 note=told(s,next,i);moves.push(s);s=next
 if(lost(s))slips++
 if(won(s)){
  run[level]=slips
  if(best[level]==null||slips<best[level]){best[level]=slips;try{localStorage.setItem(KEY,JSON.stringify({slips:best}))}catch{}}
 }
 render()
}
// A fresh attempt wipes the slip count; restarting part-way through a stage costs a slip instead.
function begin(fresh){if(fresh)slips=0;moves=[];s=start(level);note='';end=false;render()}
function restart(){const fresh=won(s);if(!fresh&&moves.length&&!lost(s))slips++;begin(fresh)}
$('choices').onclick=e=>{const b=e.target.closest('[data-a]');if(b)go(+b.dataset.a)}
$('undo').onclick=()=>{if(!moves.length||won(s))return;if(!lost(s))slips++;s=moves.pop();note='';render()}
$('reset').onclick=restart
$('advance').onclick=()=>{
 if(!won(s))return
 if(end){run=[];level=0}
 else if(level===count-1){end=true;return render()}
 else level++
 begin(true)
}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 const k=(e.key||'').toLowerCase()
 if(/^[1-9]$/.test(k))go(+k-1)
 if(k==='z')$('undo').click()
 if(k==='r')$('reset').click()
 // Enter runs the main action (Continue or Try again) when nothing has focus; a focused control handles the key itself.
 const main=$('again')||$('advance')
 if(k==='enter'&&document.activeElement===document.body&&!main.hidden)main.click()
})
render()
