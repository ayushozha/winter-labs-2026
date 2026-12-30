import {start,step,won,lost,status,labels,stages,intro} from './rules.mjs'
import {scene} from './scene.mjs'
const $=s=>document.getElementById(s)
const key='winterlabs:volt-volley:v1',basics=$('how').textContent
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const tell=n=>n+(n===1?' miss':' misses')
const sum=list=>list.reduce((a,b)=>a+b,0)
// Best results survive a reload when storage is allowed. An itch.io frame may block it.
const record={best:[],run:null}
try{
 const old=JSON.parse(localStorage.getItem(key)),whole=v=>Number.isInteger(v)&&v>=0?v:null
 if(old&&Array.isArray(old.best)){record.best=old.best.slice(0,stages).map(whole);record.run=whole(old.run)}
}catch{}
let level=0,moves=[],s=start(0),misses=Array(stages).fill(0)
function verdict(){
 const m=misses[level],all=sum(misses)
 if(level<stages-1)return 'Stage clear! '+(m?tell(m)+' on the way.':'A perfect rally, no misses.')
 return 'Midnight! All '+stages+' stages are lit. '+(all?tell(all)+' in all, '+misses.filter(v=>!v).length+' of '+stages+' rallies perfect.':'A perfect run, not one miss.')
}
function render(){
 const ok=won(s),failed=lost(s),final=level===stages-1,rally=start(level).t,lit=rally.length-s.t.length,best=record.best[level]
 $('level').textContent='0'+(level+1)+' / 0'+stages
 $('how').textContent=intro(level)||basics
 $('how').className=level&&intro(level)!==intro(level-1)?'fresh':''
 $('art').innerHTML=scene(s,final)
 // The comet's flight only replays once the new drawing is in place, and never under reduced motion.
 if(!calm.matches)requestAnimationFrame(()=>$('art').querySelector('animateMotion')?.beginElement())
 $('status').textContent=ok?verdict():status(s)
 $('queue').innerHTML=rally.map((t,i)=>'<li'+(i<lit?' class="done"':i>lit?'':failed?' class="miss"':' class="now" aria-current="step"')+'>'+(t<0?'★':t+1)+'</li>').join('')
 $('tally').textContent=ok&&final?'Best run: '+tell(record.run):'Misses: '+misses[level]+(best==null?'':' · Best: '+(best?tell(best):'★ perfect'))
 $('card').hidden=!(ok&&final)
 $('card').innerHTML=misses.map((m,i)=>'<li'+(m?'':' class="star"')+'>'+(i+1)+(m?' ✕'+m:' ★')+'</li>').join('')
 $('undo').disabled=!moves.length
 $('advance').hidden=!ok
 $('advance').textContent=final?'Replay ↺':'Continue →'
 $('choices').innerHTML=ok?'':failed?'<button id="again">Try again ↺</button>':labels(s).map((name,i)=>'<button data-a="'+i+'" '+(name?'':'disabled')+'><span>'+(i+1)+'</span>'+(name||'—')+'</button>').join('')
 if($('again'))$('again').onclick=handOver($('again'),restart)
 document.body.dataset.phase=ok?'clear':failed?'retry':'play'
}
// A miss stays on the stage's count even after Undo or Restart, so a perfect rally means no misses at all.
function keep(){
 const m=misses[level],all=sum(misses)
 if(record.best[level]==null||m<record.best[level])record.best[level]=m
 if(level===stages-1&&(record.run==null||all<record.run))record.run=all
 try{localStorage.setItem(key,JSON.stringify(record))}catch{}
}
function go(i){
 if(won(s)||lost(s)||!labels(s)[i])return
 const next=step(s,i)
 if(JSON.stringify(s)===JSON.stringify(next))return
 moves.push(s);s=next
 if(lost(s))misses[level]++
 if(won(s))keep()
 render()
}
function restart(){moves=[];s=start(level);render()}
const first=()=>document.querySelector('#choices button:enabled')?.focus({preventScroll:true})
// A control that vanishes or switches off while it holds the focus hands it to the first choice.
const handOver=(b,act)=>()=>{const held=document.activeElement===b;act();if(held&&(b.hidden||b.disabled||!b.isConnected))first()}
$('choices').onclick=e=>{
 const b=e.target.closest('[data-a]')
 if(b){go(+b.dataset.a);const focus=document.querySelector('[data-a="'+b.dataset.a+'"]:enabled')||document.querySelector('#choices button:enabled')||$('advance');focus?.focus({preventScroll:true})}
}
$('undo').onclick=handOver($('undo'),()=>{if(moves.length){s=moves.pop();render()}})
$('reset').onclick=restart
$('advance').onclick=handOver($('advance'),()=>{if(won(s)){level=(level+1)%stages;if(!level)misses.fill(0);restart()}})
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 if(/^[1-9]$/.test(e.key))go(+e.key-1)
 if(e.key==='z'||e.key==='Z')$('undo').click()
 // Enter moves on from a result, unless a focused button is already taking the key.
 if(e.key==='Enter'&&document.activeElement.tagName!=='BUTTON')($('again')||(won(s)?$('advance'):null))?.click()
})
render()
