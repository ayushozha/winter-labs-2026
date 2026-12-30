import {start,step,won,lost,status,labels,stages,rule,describe} from './rules.mjs'
import {scene} from './scene.mjs'
const $=s=>document.getElementById(s),KEY='winterlabs:apple-echo:v1',last=stages.length-1
const taps=n=>n+(n===1?' tap':' taps')
// best[l] is the fewest taps used to clear stage l so far, null until it is cleared.
// An embedding iframe may block storage, so every read and write is guarded and the game works without it.
let best=stages.map(()=>null)
try{
 const saved=JSON.parse(localStorage.getItem(KEY)).best
 best=best.map((_,l)=>Number.isInteger(saved[l])&&saved[l]>=stages[l].best&&saved[l]<=stages[l].n?saved[l]:null)
}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({best}))}catch{}}
const open=()=>best.includes(null)?best.indexOf(null):last
let level=0,moves=[],s=start(0),note=describe(s)
function summary(){
 const stars=best.filter((b,l)=>b===stages[l].best).length,total=best.reduce((a,b)=>a+b,0),least=stages.reduce((a,g)=>a+g.best,0)
 const spare=stages.flatMap((g,l)=>best[l]>g.best?[l+1]:[])
 return 'Dawn over the orchard: '+stars+' of '+stages.length+' stars, '+total+' taps in all (fewest possible '+least+'). '+(spare.length?'Still to find: a shorter answer for stage '+spare.join(' and stage ')+'. Replay any stage from the stage menu.':'Every stage solved in the fewest taps. A perfect orchard!')
}
function render(fresh){
 const ok=won(s),failed=lost(s),end=ok&&level===last
 $('level').textContent='0'+(level+1)+' / 0'+stages.length
 $('rule').textContent=rule(level)
 $('rule').hidden=end
 $('art').innerHTML=scene(s,fresh,end)
 $('line').textContent=ok?(end?'Every stage complete! ':'Stage clear! ')+status(s):status(s)
 $('note').textContent=note
 $('summary').hidden=!end
 $('summary').textContent=end?summary():''
 $('undo').disabled=!moves.length
 $('advance').hidden=!ok
 $('advance').textContent=end?'Play again ↺':'Continue →'
 $('choices').innerHTML=ok?'':failed?'<button id="again">Try again ↺</button>':labels(s).map((name,i)=>'<button data-a="'+i+'" '+(name?'':'disabled aria-label="'+String.fromCharCode(65+i)+', frosted"')+'><span>'+(name?i+1:'❄')+'</span>'+String.fromCharCode(65+i)+'</button>').join('')
 if($('again'))$('again').onclick=restart
 const marks=best.map((b,l)=>b?b===stages[l].best?'★':'✓':'·')
 $('marks').textContent=marks.join('')
 $('marks').setAttribute('aria-label',marks.filter(m=>m!=='·').length+' of '+stages.length+' stages cleared, '+marks.filter(m=>m==='★').length+' in the fewest taps')
 $('stages').innerHTML=stages.map((g,l)=>'<option value="'+l+'"'+(l>open()?' disabled':'')+'>Stage '+(l+1)+(marks[l]==='·'?'':' '+marks[l])+'</option>').join('')
 $('stages').value=level
 document.body.dataset.phase=ok?'clear':failed?'retry':'play'
}
// Focus follows the game: Continue after a win, Try again after a loss, otherwise restore focus a re-render removed.
function aim(i){
 const now=document.activeElement,adrift=!now||now===document.body||now.disabled||now.hidden
 const target=won(s)?$('advance'):$('again')||(adrift?document.querySelector('[data-a="'+i+'"]:enabled')||document.querySelector('#choices button:enabled'):null)
 target?.focus({preventScroll:true})
}
function go(i){
 if(won(s)||lost(s)||!labels(s)[i])return
 const next=step(s,i)
 if(JSON.stringify(s)===JSON.stringify(next))return
 moves.push(s);s=next;note=describe(s)
 if(won(s)){
  const g=stages[level],used=g.n-s.n
  if(!best[level]||used<best[level]){best[level]=used;save()}
  note+=used===g.best?' Solved in '+taps(used)+', the fewest possible. ★':' Solved in '+taps(used)+'. The fewest possible is '+g.best+': replay this stage for its star.'
 }
 render(true);aim(i)
}
function restart(){
 moves=[];s=start(level)
 note=describe(s)+(best[level]?' Your best: '+taps(best[level])+'. Fewest possible: '+stages[level].best+'.':'')
 render();aim()
}
const pick=(e,attr)=>{const t=e.target.closest('['+attr+']');return t&&!t.disabled?+t.getAttribute(attr):-1}
$('choices').onclick=e=>{const i=pick(e,'data-a');if(i>=0)go(i)}
$('art').onclick=e=>{const i=pick(e,'data-t');if(i>=0)go(i)}
$('stages').onchange=e=>{level=+e.target.value;restart()}
$('undo').onclick=()=>{if(moves.length){s=moves.pop();note='Took back one tap.';render();aim()}}
$('reset').onclick=restart
$('advance').onclick=()=>{if(won(s)){level=(level+1)%stages.length;restart()}}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 const k=(e.key||'').toLowerCase()
 if(/^[1-9]$/.test(k))go(+k-1)
 if(k==='z')$('undo').click()
 if(k==='r')$('reset').click()
})
render()
