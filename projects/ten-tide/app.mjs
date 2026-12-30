import {start,step,won,lost,status,labels,need,par,total,opening,TAPS,COUNT} from './rules.mjs'
import {scene} from './scene.mjs'
const $=s=>document.getElementById(s)
const KEY='winterlabs:ten-tide:v1',LAST=COUNT-1,calm=matchMedia('(prefers-reduced-motion: reduce)')
const HOW=[
 'Tap the nearest crab’s color. Save the whole line in ten seconds. First tap starts the tide. A wrong tap ends the run.',
 'Two lines now, split by the buoy rope. One tap saves the nearest crab of that color in both lines. You get ten seconds and ten taps, so make them match.',
 'Pearl crabs fit any color, so every tap saves a nearest pearl. Still two lines, ten seconds and ten taps.'
]
// Best result per stage, kept across reloads when the browser allows storage (an itch.io iframe may not).
const load=()=>{try{const b=JSON.parse(localStorage.getItem(KEY));return Array.isArray(b)?b:[]}catch{return []}}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(best))}catch{}}
const show=r=>r&&Number.isFinite(r.taps)&&Number.isFinite(r.left)?r.taps+' taps, '+r.left.toFixed(1)+' s to spare':''
const sum=f=>Array.from({length:COUNT},(_,i)=>f(i)).reduce((a,b)=>a+b,0)
const how=l=>{const {q,r}=start(l);return HOW[r?([...q,...r].includes(3)?2:1):0]}
let best=load(),run=[],level=0,moves=[],s=start(0),deadline=0,note='',fails=0
// The tide: ten seconds from the first tap of a stage.
const left=()=>deadline?Math.max(0,deadline-performance.now())/1000:10
const paint=t=>{$('timer').style.transform='scaleX('+t/10+')';$('clock').textContent=t.toFixed(1)+' s'}
function tick(){
 if(deadline&&!won(s)&&!lost(s)){paint(left());if(left()<=0)drown()}
 requestAnimationFrame(tick)
}
function drown(){s={...s,timeout:true};paint(0);fail();render()}
// Every third failed try on a two-line stage reveals one more opening tap of a par clear, four at most.
function fail(){
 const tips=s.r?opening(level,Math.min(4,Math.floor(++fails/3))).map(a=>labels(s)[a]):[]
 note='Last try: '+(s.timeout?'out of time':s.miss?'wrong shell':'out of taps')+' with '+s.rescued+' of '+total(level)+' saved.'+(tips.length?' Hint: start '+tips.join(', ')+'.':'')
}
function finish(){
 const r=run[level]={taps:s.taps,left:Math.round(left()*10)/10},b=best[level],first=!show(b)
 paint(r.left)
 if(first||r.taps<b.taps||(r.taps===b.taps&&r.left>b.left)){best[level]=r;save()}
 note=r.taps+' taps (par '+par(level)+') · '+r.left.toFixed(1)+' s to spare'+(best[level]===r&&!first?' · new best!':'')
}
function render(){
 const ok=won(s),failed=lost(s),end=ok&&level===LAST
 $('level').textContent='0'+(level+1)+' / 0'+COUNT
 $('art').innerHTML=scene(s)
 $('how').textContent=end?'Patrol complete! '+sum(total)+' crabs saved in '+sum(i=>run[i].taps)+' taps, with '+sum(i=>run[i].left).toFixed(1)+' of '+COUNT*10+' tide seconds to spare. Each tile: taps / par, seconds left. Gold ones hit par.':how(level)
 $('status').textContent=ok?(end?'All eight beaches clear! ':'Stage clear! ')+status(s):status(s)
 $('pips').innerHTML=Array.from({length:TAPS},(_,i)=>'<i'+(i<TAPS-s.taps?'':' class="used"')+'></i>').join('')
 $('pips').className=!ok&&s.taps+need(s)>TAPS?'short':''
 $('pips').setAttribute('aria-label',TAPS-s.taps+' of '+TAPS+' taps left')
 $('par').textContent=total(level)+' crabs · par '+par(level)
 $('last').textContent=note||(show(best[level])?'Your best here: '+show(best[level])+'.':'')
 $('card').hidden=!end
 $('card').innerHTML=end?run.map((r,i)=>'<li'+(r.taps>par(i)?'':' class="ace"')+'><b>'+(i+1)+'</b> '+r.taps+'/'+par(i)+'<br>'+r.left.toFixed(1)+' s</li>').join(''):''
 $('undo').disabled=!moves.length||!!s.timeout
 $('advance').hidden=!ok
 $('advance').textContent=level===LAST?'Replay ↺':'Continue →'
 $('choices').innerHTML=ok?'':failed?'<button id="again">Try again ↺</button>':labels(s).map((name,i)=>'<button data-a="'+i+'"><span>'+(i+1)+'</span>'+name+'</button>').join('')
 if($('again'))$('again').onclick=restart
 document.body.dataset.phase=ok?'clear':failed?'retry':'play'
 document.body.dataset.loss=s.timeout?'tide':''
 // When a run ends, by tap, key or clock, focus goes to the one button that moves on.
 if(ok||failed)(ok?$('advance'):$('again')).focus({preventScroll:true})
}
// A short nudge on the picture for every tap; skipped when the player asked for reduced motion.
function pulse(){
 if(calm.matches||!$('art').animate)return
 $('art').animate(s.miss?{transform:['none','translateX(-9px)','translateX(9px)','none']}:{transform:['scale(1.025)','none']},{duration:s.miss?260:140,easing:'ease-out'})
}
function go(i){
 if(won(s)||lost(s)||!labels(s)[i])return
 if(!deadline)deadline=performance.now()+10000
 if(left()<=0)return drown()
 moves.push(s);s=step(s,i)
 if(won(s))finish()
 else if(lost(s))fail()
 render();pulse()
}
function restart(){deadline=0;moves=[];s=start(level);paint(10);render()}
$('choices').onclick=e=>{
 const b=e.target.closest('[data-a]')
 if(b){go(+b.dataset.a);const focus=document.querySelector('[data-a="'+b.dataset.a+'"]:enabled')||document.querySelector('#choices button:enabled')||$('advance');focus?.focus({preventScroll:true})}
}
$('undo').onclick=()=>{if(moves.length&&!s.timeout){s=moves.pop();note='';render()}}
$('reset').onclick=restart
$('advance').onclick=()=>{
 if(!won(s))return
 if(level===LAST)run=[]
 level=(level+1)%COUNT;note='';fails=0;restart()
}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 const k=(e.key||'').toLowerCase()
 if(/^[1-9]$/.test(k))go(+k-1)
 if(k==='z')$('undo').click()
 if(k==='r')restart()
})
paint(10);render();requestAnimationFrame(tick)
