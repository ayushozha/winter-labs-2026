import {start,step,won,lost,status,labels,stages,tell,many} from './rules.mjs'
import {scene,finale} from './scene.mjs'
const $=s=>document.getElementById(s)
const KEY='winterlabs:ice-etch:v1',last=stages.length-1,two=n=>String(n).padStart(2,'0')
const sum=list=>list.reduce((a,b)=>a+b,0)
// best[i] is the fewest slides stage i has been cleared in, 0 if never. Storage may be blocked in an iframe.
function load(){
 let saved=[]
 try{saved=JSON.parse(localStorage.getItem(KEY)).best}catch{}
 return stages.map((stage,i)=>Number.isInteger(saved?.[i])&&saved[i]>=stage.par&&saved[i]<=stage.n?saved[i]:0)
}
function save(){try{localStorage.setItem(KEY,JSON.stringify({best}))}catch{}}
// The status line: an optional small caption (what just happened, or a stage hint) above the main text.
function say(caption,text){
 const tip=document.createElement('span')
 tip.className='note';tip.textContent=caption+' '
 $('status').replaceChildren(...(caption?[tip]:[]),text)
}
let level=0,moves=[],s=start(0),note='',fx=null,ended=false,best=load()
function render(){
 const ok=won(s),failed=lost(s),{par}=stages[level],used=moves.length
 const perfect=stages.filter((stage,i)=>best[i]===stage.par).length
 $('level').textContent=two(level+1)+' / '+two(stages.length)
 $('how').textContent='Use WASD or the touch pad. Slide until '+(stages[level].drifts?'a bank or snowdrift stops you. ':'you reach a bank. ')+(stages[level].thin?'Cracked ice breaks behind you. Collect every gold star. ':'Collect every gold star in the allotted moves. ')+'Z takes back a slide. X resets the pond.'
 $('marks').innerHTML=stages.map((stage,i)=>'<i class="'+(best[i]?best[i]===stage.par?'gold':'done':'')+(i===level&&!ended?' now':'')+'"></i>').join('')
 $('marks').setAttribute('aria-label',best.filter(Boolean).length+' of '+stages.length+' ponds cleared, '+perfect+' in the fewest slides')
 $('par').textContent='Fewest slides '+(ended?sum(stages.map(stage=>stage.par))+' · yours '+sum(best):par+(best[level]?' · yours '+best[level]:''))
 $('art').innerHTML=ended?finale(stages.map((stage,i)=>best[i]?best[i]===stage.par?2:1:0)):scene(s,fx)
 if(ended)say('All '+stages.length+' ponds traced!',status(s)+' '+(perfect>last?'Every pond in the fewest slides: a perfect winter.':'Fewest slides on '+perfect+' of '+stages.length+'. Play again to polish the rest.'))
 else if(ok)say(used===par?'Perfect!':'Stage clear!','Lit in '+many(used,'slide')+(used===par?', the fewest possible.':'. The fewest possible is '+par+'.'))
 else say(failed?'':note,status(s))
 $('undo').disabled=ended||!moves.length
 $('reset').disabled=ended
 $('advance').hidden=!ok&&!ended
 $('advance').textContent=ended?'Play again ↺':level===last?'See the village lights →':'Continue →'
 $('choices').innerHTML=ended?'<ol id="tally">'+stages.map((stage,i)=>'<li'+(best[i]===stage.par?' class="gold"':'')+'><b>'+best[i]+'</b> / '+stage.par+'</li>').join('')+'</ol>'
  :ok?'':failed?'<button id="again">Try again ↺</button>':labels(s).map((name,i)=>'<button data-a="'+i+'" '+(name?'':'disabled')+'><span>'+(i+1)+'</span>'+(name||'—')+'</button>').join('')
 if($('again'))$('again').onclick=restart
 document.body.dataset.phase=ended?'end':ok?'clear':failed?'retry':'play'
}
// When a stage is over, put focus on the one button that moves things along.
const settle=()=>($('advance').hidden?$('again'):$('advance'))?.focus({preventScroll:true})
function go(i){
 if(ended||won(s)||lost(s)||!labels(s)[i])return
 const next=step(s,i)
 note=tell(s,next,i);fx={from:s,lit:s.stars.filter(k=>!next.stars.includes(k))}
 moves.push(s);s=next
 if(won(s)&&!(best[level]&&best[level]<=moves.length)){best[level]=moves.length;save()}
 render();fx=null;settle()
}
function restart(){moves=[];s=start(level);note=stages[level].hint||'';render()}
$('choices').onclick=e=>{
 if(!navigator.maxTouchPoints)return;const b=e.target.closest('[data-a]')
 if(b){go(+b.dataset.a);const focus=document.querySelector('[data-a="'+b.dataset.a+'"]:enabled')||document.querySelector('#choices button:enabled')||$('advance');focus?.focus({preventScroll:true})}
}
$('undo').onclick=()=>{if(moves.length&&!ended){s=moves.pop();note='Took back a slide.';render()}}
$('reset').onclick=()=>{if(!ended)restart()}
$('advance').onclick=()=>{
 if(ended){ended=false;level=0;restart()}
 else if(won(s)){if(level<last){level++;restart()}else{ended=true;render();settle()}}
}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return
 const key=e.key.toLowerCase(),index='wdsa'.indexOf(key)
 if(key.length===1&&index>=0)go(index)
 if(key==='x')$('reset').click()
 if(key==='z')$('undo').click()
})
restart()
