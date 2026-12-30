import {start,step,won,lost,status,labels,charts} from './rules.mjs'
import {scene,mark,spot} from './scene.mjs'
const $=s=>document.getElementById(s)
const N=charts.length,KEY='winterlabs:starboard-only:v1',how=$('how').textContent,calm=matchMedia('(prefers-reduced-motion: reduce)')
const two=n=>String(n).padStart(2,'0')
// Fewest moves this player has used on each chart, 0 until cleared. Storage can be blocked inside an
// embedded frame, so every access is guarded and the game simply forgets on reload when it is.
let best=charts.map(()=>0)
try{const saved=JSON.parse(localStorage.getItem(KEY)).best;best=charts.map((c,i)=>Number.isInteger(saved[i])&&saved[i]>=c.best?saved[i]:0)}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({best}))}catch{}}
const open=i=>!i||best[i-1]>0
let level=Math.max(0,best.indexOf(0)),moves=[],s=start(level)
// Only rebuild a block when its markup changes, so a focused button survives ordinary moves.
const put=(el,html)=>{if(el.html!==html)el.innerHTML=el.html=html}
$('stages').innerHTML=charts.map((c,i)=>'<button data-go="'+i+'"></button>').join('')
function render(from){
 const ok=won(s),failed=lost(s),done=ok&&level===N-1,c=charts[level],was=document.activeElement
 const phase=ok?'clear':failed?'retry':'play',turned=document.body.dataset.phase!==phase
 $('level').textContent=two(level+1)+' / '+two(N)
 $('art').style.setProperty('--t',-(performance.now()%1200)+'ms')
 $('art').innerHTML=scene(s)+mark(s)
 $('how').textContent=c.tip||how
 $('how').hidden=done
 $('log').hidden=!done
 put($('log'),done?charts.map((k,i)=>'<li><span>'+k.name+'</span><b>'+(best[i]||'–')+' / '+k.best+(best[i]===k.best?' ★':'')+'</b></li>').join(''):'')
 $('status').textContent=(done?'Every chart complete, '+best.filter((b,i)=>b===charts[i].best).length+' of '+N+' by the best route. ':ok?'Stage clear! ':'')+status(s)
 const meter=$('status').appendChild(document.createElement('span'))
 meter.textContent=c.name+' · moves '+moves.length+' · best '+c.best+(best[level]?' · yours '+best[level]+(best[level]===c.best?' ★':''):'')
 $('undo').disabled=!moves.length
 $('advance').hidden=!ok
 $('advance').textContent=done?'Sail again ↺':'Continue →'
 put($('choices'),ok?'':failed?'<button id="back">↶ Undo move</button><button id="again">Try again ↺</button>':labels(s).map((name,i)=>'<button data-a="'+i+'" '+(name?'':'disabled')+'><span>'+(i+1)+'</span>'+(name||'—')+'</button>').join(''))
 ;[...$('stages').children].forEach((b,i)=>{
  const mine=best[i],top=mine===charts[i].best
  b.disabled=!open(i)
  b.innerHTML=(i+1)+(mine?'<i>'+(top?'★':'✓')+'</i>':'')
  b.setAttribute('aria-label','Chart '+(i+1)+', '+charts[i].name+(mine?', cleared in '+mine+' moves'+(top?', the best route':', best route '+charts[i].best):open(i)?'':', locked'))
  i===level?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')
 })
 document.body.dataset.phase=phase
 // A win or a loss moves focus to the button that answers it (Continue, Undo move), so Enter does the
 // sensible thing. Otherwise focus only moves when the control that held it has gone.
 if(turned&&phase!=='play'||was&&was!==document.body&&(!was.isConnected||was.disabled||was.hidden))(ok?$('advance'):failed?$('back'):$('choices').firstChild)?.focus({preventScroll:true})
 glide(from)
}
// Slide the boat from where it was, square by square along any current it rode. Skipped for reduced motion.
function glide(from){
 if(!from||calm.matches||!Element.prototype.animate)return
 const here=spot(s.x,s.y),boat=[...$('art').children].filter(e=>(e.getAttribute('transform')||'').startsWith('translate('+here.join(' ')+') rotate(')).pop()
 const pose=(x,y,r)=>({transform:'translate('+spot(x,y).join('px,')+'px) rotate('+r+'deg)'})
 const stops=from.r!==s.r?[pose(s.x,s.y,90*from.r),pose(s.x,s.y,90*from.r+90)]:[pose(from.x,from.y,90*s.r),...s.wake.map(i=>pose(i%5,Math.floor(i/5),90*s.r)),pose(s.x,s.y,90*s.r)]
 boat?.animate(stops,{duration:130*stops.length,easing:'ease-out'})
}
function go(i){
 if(won(s)||lost(s)||!labels(s)[i])return
 const from=s
 moves.push(s)
 s=step(s,i)
 if(won(s)&&!(best[level]&&best[level]<=moves.length)){best[level]=moves.length;save()}
 render(from)
}
function undo(){if(moves.length){s=moves.pop();render()}}
function restart(){moves=[];s=start(level);render()}
$('choices').onclick=e=>{
 const b=e.target.closest('button')
 if(b?.dataset.a)go(+b.dataset.a)
 else if(b?.id==='back')undo()
 else if(b)restart()
}
$('stages').onclick=e=>{
 const b=e.target.closest('[data-go]')
 if(b){level=+b.dataset.go;restart()}
}
$('undo').onclick=undo
$('reset').onclick=restart
$('advance').onclick=()=>{if(won(s)){level=(level+1)%N;restart()}}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||!e.key)return
 if(/^[1-9]$/.test(e.key))go(+e.key-1)
 if(e.key.toLowerCase()==='z')undo()
})
render()
