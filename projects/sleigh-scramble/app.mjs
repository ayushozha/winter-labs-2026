import {start,step,won,lost,status,labels,count,par,brief,face} from './rules.mjs'
import {scene} from './scene.mjs'
const $=s=>document.getElementById(s)
const KEY='winterlabs:sleigh-scramble:v1',names=['one','two','three','four','five','six','seven','eight','nine']
const flips=n=>n+(n===1?' flip':' flips')
const size=i=>i<3?i+2:1
// best[l] is the fewest flips ever used to clear stage l (0 = not cleared). Storage can be blocked inside an itch.io iframe, so every access is guarded,
// and anything stored that could not be a real result is dropped.
function load(){
 let b
 try{b=JSON.parse(localStorage.getItem(KEY)).best}catch{}
 return Array.from({length:count},(_,i)=>Number.isInteger(b?.[i])&&b[i]>=par(i)&&b[i]<=start(i).n?b[i]:0)
}
function save(){try{localStorage.setItem(KEY,JSON.stringify({best}))}catch{}}
let level=0,moves=[],s=start(0),best=load(),hop=0,note=''
function render(){
 const ok=won(s),failed=lost(s),end=ok&&level===count-1,used=moves.length,p=par(level),mine=best[level]
 $('level').textContent='0'+(level+1)+' / 0'+count
 $('track').innerHTML=best.map((b,i)=>'<i class="'+(b?b===par(i)?'star':'done':'todo')+(i===level?' now':'')+'"></i>').join('')
 $('brief').textContent=brief(level)
 $('brief').hidden=end
 $('art').innerHTML=scene(s,{moved:hop,lost:failed,finale:end})
 $('status').textContent=ok?(end?'All '+names[count-1]+' complete! ':'Stage clear! ')+status(s):status(s)
 $('log').textContent=ok?'Solved in '+flips(used)+(used===p?', the best possible ★':'. '+flips(p)+' would do it.'):note
 $('par').textContent=(ok?'':'Best possible: '+flips(p))+(mine&&!(ok&&mine===used)?(ok?'':' · ')+'Your best: '+mine+(mine===p?' ★':''):'')
 $('undo').disabled=!used
 $('advance').hidden=!ok
 $('advance').textContent=end?'Replay ↺':'Continue →'
 $('choices').innerHTML=ok?'':failed?'<button id="again">Try again ↺</button>':labels(s).map((name,i)=>'<button data-a="'+i+'" '+(name?'':'disabled')+'><span>'+(i+1)+'</span>'+(name||'—')+'</button>').join('')
 $('choices').dataset.n=labels(s).length
 if($('again'))$('again').onclick=restart
 $('report').hidden=!end
 $('report').innerHTML=end?'<p>Delivery report: '+best.filter((b,i)=>b===par(i)).length+' of '+count+' stars (your flips / fewest possible). Pick a stage to replay it.</p>'+best.map((b,i)=>'<button data-l="'+i+'" aria-label="Replay stage '+(i+1)+': your best '+flips(b)+', fewest possible '+par(i)+'"><b>'+(i+1)+'</b>'+(b===par(i)?'★':b+'/'+par(i))+'</button>').join(''):''
 document.body.dataset.phase=ok?'clear':failed?'retry':'play'
 hop=0
}
// Redraw, then put keyboard focus somewhere useful, because a redraw replaces the switches:
// the next step when a stage ends, else the switch just thrown, else the control that held focus if it is still usable.
function show(i){
 const held=document.activeElement?.dataset.a
 render()
 const a=document.activeElement,adrift=!a||a===document.body||a.disabled||a.hidden||!a.isConnected
 const to=won(s)?$('advance'):$('again')||(i>=0||adrift?document.querySelector('[data-a="'+(i>=0?i:held)+'"]:enabled')||document.querySelector('#choices button:enabled'):null)
 to?.focus({preventScroll:true})
}
function go(i){
 if(won(s)||lost(s)||!labels(s)[i])return
 const next=step(s,i),k=size(i)
 if(JSON.stringify(s)===JSON.stringify(next))return
 note=labels(s)[i]+': '+s.a.slice(0,k).map(face).join(' ')+' → '+next.a.slice(0,k).map(face).join(' ')
 moves.push([s,i]);s=next;hop=k
 if(won(s)&&(!best[level]||moves.length<best[level])){best[level]=moves.length;save()}
 show(i)
}
function undo(){
 if(!moves.length)return
 const [before,i]=moves.pop()
 note='Took back '+labels(before)[i]+'.';hop=size(i);s=before
 show(-1)
}
function restart(){moves=[];s=start(level);note='';show(-1)}
$('choices').onclick=e=>{const b=e.target.closest('[data-a]');if(b)go(+b.dataset.a)}
$('report').onclick=e=>{const b=e.target.closest('[data-l]');if(b){level=+b.dataset.l;restart()}}
$('undo').onclick=undo
$('reset').onclick=restart
$('advance').onclick=()=>{if(won(s)){level=(level+1)%count;restart()}}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 const key=(e.key||'').toLowerCase()
 if(/^[1-9]$/.test(key))go(+key-1)
 if(key==='z')undo()
 if(key==='r')restart()
 if(key==='enter'&&!e.target.closest?.('button'))($('again')||$('advance')).click()
})
render()
