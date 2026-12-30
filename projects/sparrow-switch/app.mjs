import {start,step,won,lost,status,labels,par,tip,count} from './rules.mjs'
import {scene} from './scene.mjs'
const $=s=>document.getElementById(s)
const key='winterlabs:sparrow-switch:v1',pars=Array.from({length:count},(_,l)=>par(l)),brief=$('brief').textContent
const two=n=>String(n).padStart(2,'0'),jumps=n=>n+' jump'+(n===1?'':'s'),whole=n=>Number.isInteger(n)&&n>=0
// Fewest jumps per stage and the stage reached survive a reload when storage is allowed (itch.io frames may block it).
const save={best:[],at:0}
try{
 const d=JSON.parse(localStorage.getItem(key))||{}
 if(Array.isArray(d.best))save.best=pars.map((_,l)=>whole(d.best[l])?d.best[l]:0)
 if(whole(d.at)&&d.at<count)save.at=d.at
}catch{}
const keep=()=>{try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
let level=save.at,moves=[],s=start(level),from
function render(){
 const ok=won(s),failed=lost(s),end=ok&&level===count-1,used=moves.length,best=save.best[level]
 const stars=pars.filter((p,l)=>save.best[l]&&save.best[l]<=p).length,sum=a=>a.reduce((t,n)=>t+(n||0),0)
 $('level').textContent=two(level+1)+' / '+two(count)
 $('brief').textContent=end?'The sparrow is home with every seed as the stars come out. Thank you for playing! '+(stars<count?'A ✓ marks a stage that can still be flown in fewer jumps.':'Every flight was a perfect one.'):tip(level)||brief
 $('art').innerHTML=scene(s,{from,miss:failed?s.food.filter(f=>f<s.x):[],end})
 $('status').textContent=ok?(end?'All '+count+' stages complete! ':'Stage clear! ')+status(s)+' '+(used>pars[level]?jumps(used)+'; the best possible is '+pars[level]+'.':jumps(used)+', a perfect flight ★'):status(s)
 $('meter').textContent=end?sum(save.best)+' jumps in all · best possible '+sum(pars)+' · '+stars+' of '+count+' perfect':'Jumps '+used+' · best possible '+pars[level]+(best?' · your best '+best:'')
 $('stages').innerHTML=pars.map((p,l)=>{
  const b=save.best[l],mark=b?b>p?'✓':'★':''
  return '<li class="'+(b?b>p?'done':'done star':'')+(l===level?' now':'')+'" title="Stage '+(l+1)+(b?': '+jumps(b)+', best possible '+p:': not cleared yet')+'">'+(l+1)+mark+'</li>'
 }).join('')
 $('undo').disabled=!moves.length
 $('advance').hidden=!ok
 $('advance').textContent=end?'Play again ↺':'Continue →'
 $('choices').innerHTML=ok?'':failed?'<button id="again">Try again ↺</button>':labels(s).map((name,i)=>'<button data-a="'+i+'" '+(name?'':'disabled')+'><span>'+(i+1)+'</span>'+(name||'—')+'</button>').join('')
 if($('again'))$('again').onclick=restart
 document.body.dataset.phase=end?'done':ok?'clear':failed?'retry':'play'
}
// Focus follows the game: Continue after a win, Try again after a loss, the same jump when its button was pressed.
const focus=el=>el?.focus({preventScroll:true})
const settle=()=>{const a=document.activeElement;if(!a||a===document.body||a.disabled||a.hidden||!a.isConnected)focus(document.querySelector('[data-a]:enabled'))}
function go(i,pressed){
 if(won(s)||lost(s)||!labels(s)[i])return
 from=s.x;moves.push(s);s=step(s,i)
 if(won(s)&&!(save.best[level]&&save.best[level]<=moves.length)){save.best[level]=moves.length;keep()}
 render()
 focus(won(s)?$('advance'):lost(s)?$('again'):pressed?document.querySelector('[data-a="'+i+'"]:enabled')||document.querySelector('[data-a]:enabled'):null)
}
function restart(){from=s.x;moves=[];s=start(level);render();settle()}
$('choices').onclick=e=>{const b=e.target.closest('[data-a]');if(b)go(+b.dataset.a,true)}
$('undo').onclick=()=>{if(moves.length){from=s.x;s=moves.pop();render();settle()}}
$('reset').onclick=restart
$('advance').onclick=()=>{if(won(s)){level=save.at=(level+1)%count;keep();from=undefined;moves=[];s=start(level);render();settle()}}
addEventListener('keydown',e=>{
 if(e.repeat&&e.key==='Enter')e.preventDefault() // a held Enter must not run on into the next button
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 const k=(e.key||'').toLowerCase()
 if(/^[1-9]$/.test(k))go(+k-1)
 if(k==='z')$('undo').click()
 if(k==='r')$('reset').click()
})
render()
