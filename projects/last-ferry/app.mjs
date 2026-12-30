import {start,step,won,lost,status,labels,stages,boarded,used} from './rules.mjs'
import {scene} from './scene.mjs'
import {load,save} from './store.mjs'
const $=s=>document.getElementById(s)
const N=stages.length,word=['no','one','two','three','four','five','six','seven','eight','nine'][N]
const sum=a=>a.reduce((x,y)=>x+y,0)
const intro=$('brief').textContent
const best=load(stages)
const open=i=>!i||best[i-1]>0
let level=Math.max(0,best.indexOf(0)),moves=[],s=start(level)

// The closing summary shown in place of the stage brief once the last ferry is full.
function summary(){
 const stars=best.filter((b,i)=>b===stages[i].par).length
 return 'Midnight. All '+word+' ferries sailed with every seat taken. ★ '+stars+' of '+N+' in the fewest calls'+(stars===N?': a perfect night.':': you used '+sum(best)+' against a possible '+sum(stages.map(x=>x.par))+'. Pick a numbered stage below to chase the rest.')
}
// fresh is true only right after a boarding call, so the new log entry and any crowd that changed size can animate once.
function render(fresh){
 const ok=won(s),failed=lost(s),last=level===N-1,{par}=stages[level],calls=s.p.length,before=fresh?labels(moves.at(-1)):[]
 $('level').textContent='0'+(level+1)+' / 0'+N
 $('art').innerHTML=scene(s)
 $('art').classList.toggle('fresh',!!fresh)
 $('brief').textContent=ok&&last?summary():stages[level].note||intro
 $('status').textContent=ok?(last?'All '+word+' complete! ':'Stage clear! ')+status(s):status(s)
 if(ok)$('status').insertAdjacentHTML('beforeend','<span>Filled in '+calls+' boarding calls'+(calls===par?', the fewest possible. ★':'. The fewest possible is '+par+'.')+'</span>')
 $('log').innerHTML=boarded(s).map((n,k)=>'<li class="on'+(k<calls-1?'':(fresh?' new':'')+(used(s)>s.cap?' bad':''))+'">+'+n+'</li>').join('')+'<li>·</li>'.repeat(s.t)
 $('par').textContent='Fewest possible: '+par+(best[level]?' · your best: '+best[level]:'')
 $('undo').disabled=!moves.length
 $('advance').hidden=!ok
 $('advance').textContent=last?'Replay ↺':'Continue →'
 $('choices').innerHTML=ok?'':failed?'<button id="back">↶ Undo last call</button><button id="again">Try again ↺</button>':labels(s).map((name,i)=>'<button data-a="'+i+'"'+(name?'':' disabled')+(fresh&&name&&name!==before[i]?' class="tick"':'')+'><span>'+(i+1)+'</span>'+(name||'—')+'</button>').join('')
 $('map').innerHTML=stages.map((x,i)=>'<button data-l="'+i+'"'+(i===level?' aria-current="step"':'')+(open(i)?'':' disabled')+' aria-label="Stage '+(i+1)+(best[i]?', best '+best[i]+' calls, fewest possible '+x.par:open(i)?'':', locked')+'">'+(i+1)+'<i>'+(best[i]?best[i]===x.par?'★':'✓':'·')+'</i></button>').join('')
 document.body.dataset.phase=ok?'clear':failed?'retry':'play'
}
// Run a state change, then repair keyboard focus. Every ending moves it to the next sensible
// button. So does losing the focused button to a redraw, a disabled state or hiding, except
// while playing with the number keys (typed), where a roving focus ring would only distract.
function act(change,typed){
 const held=document.activeElement
 change()
 const gone=held&&held!==document.body&&(!held.isConnected||held.disabled||held.hidden)
 if(won(s)||lost(s)||gone&&!typed)(won(s)?$('advance'):$('back')||document.querySelector('#choices button:enabled'))?.focus({preventScroll:true})
}
function go(i){
 if(won(s)||lost(s)||!labels(s)[i])return
 moves.push(s);s=step(s,i)
 if(won(s)&&!(best[level]&&best[level]<=s.p.length)){best[level]=s.p.length;save(best)}
 render(true)
}
function undo(){if(moves.length){s=moves.pop();render()}}
function restart(){moves=[];s=start(level);render()}
$('choices').onclick=e=>{
 const b=e.target.closest('button')
 if(b)act(()=>b.dataset.a?go(+b.dataset.a):b.id==='back'?undo():restart())
}
$('map').onclick=e=>{
 const b=e.target.closest('button')
 if(b)act(()=>{level=+b.dataset.l;restart()})
}
$('undo').onclick=()=>act(undo)
$('reset').onclick=()=>act(restart)
$('advance').onclick=()=>act(()=>{if(won(s)){level=(level+1)%N;restart()}})
addEventListener('keydown',e=>{
 // A held Enter must not run on from Continue into the freshly focused party button.
 if(e.repeat&&e.key==='Enter')e.preventDefault()
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 if(/^[1-9]$/.test(e.key))act(()=>go(+e.key-1),true)
 if(e.key.toLowerCase()==='z')$('undo').click()
})
render()
