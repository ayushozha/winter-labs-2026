(()=>{
const $=selector=>document.querySelector(selector)
const $$=selector=>[...document.querySelectorAll(selector)]
const {cells,panes,start,missing,has,moves,choose,solve,place}=Loom
const {W,H,xy,draw,snowfall,sprite,icon}=IceArt
const gems=new Image()
gems.src='assets/gems.png'
const grid=$('#ice').getContext('2d')
const flakes=$('#snow').getContext('2d')
const prefs=matchMedia('(prefers-reduced-motion: reduce)')
let settings={}
try{settings=JSON.parse(localStorage.getItem('frostLoom1')||'{}')||{}}catch{}
const done=new Set((Array.isArray(settings.open)?settings.open:[]).filter(i=>Number.isInteger(i)&&panes[i]))
let audio,enabled=settings.sound!==false
function save(){
  try{localStorage.setItem('frostLoom1',JSON.stringify({sound:enabled,open:[...done]}))}catch{}
}
// A filtered splash of noise and two resonances, excited once per contact.
function sound(kind='tap'){
  if(!enabled||!window.AudioContext)return
  try{
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
    const t=audio.currentTime
    const thick=kind==='win',bright=kind==='gem'||thick
    const duration=bright?.31:kind==='twig'?.18:.068
    const buf=audio.createBuffer(1,Math.floor(audio.sampleRate*duration),audio.sampleRate)
    const data=buf.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.exp(-i*4/data.length)
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain()
    source.buffer=buf
    filter.type='bandpass'
    filter.frequency.setValueAtTime(bright?1600:900,t)
    filter.frequency.exponentialRampToValueAtTime(kind==='undo'?420:4200,t+duration)
    level.gain.value=.12
    source.connect(filter).connect(level).connect(audio.destination)
    source.start(t)
    if(!bright)return
    for(const freq of [1293,2174.4,3119]){
      const o=audio.createOscillator(),g=audio.createGain()
      o.frequency.value=freq*(thick?.75:1)
      g.gain.setValueAtTime(.0001,t)
      g.gain.exponentialRampToValueAtTime(.032,t+.008)
      g.gain.exponentialRampToValueAtTime(.0001,t+(thick?1.65:.72))
      o.connect(g).connect(audio.destination);o.start(t);o.stop(t+1.68)
    }
  }catch{}
}
let index,game,pane,stock=1,anchor=-1,hover=-1,hint=-1,options=new Map(),hist=[],grown=null,started=0,wonAt=0,ready=false
const buttons=[]
const say=t=>$('#message').textContent=t
const key=n=>String(n).padStart(2,'0')
const steps=()=>game.arms.length-pane.seed.length
const progress=()=> (pane.stars.length-missing(game))+' of '+pane.stars.length+' crystals reached.'
const now=()=>performance.now()/1000
const clue=()=>anchor>=0?'Choose a glowing point from this tip.':steps()?progress():'Choose a length, then a glowing point.'
function paint(t=now()){
  if(!ready)return
  const motion=!prefs.matches
  grid.setTransform(2,0,0,2,0,0)
  grid.clearRect(0,0,W,H)
  draw(grid,gems,pane,game,{time:motion?t:0,options,anchor,hover,hint,grow:grown,age:motion?t-started:2,celebrate:motion?t-wonAt:2})
  flakes.clearRect(0,0,flakes.canvas.width,flakes.canvas.height)
  if(motion)snowfall(flakes,flakes.canvas.width,flakes.canvas.height,t)
}
let frame=-1,last=0
function animate(ms){
  if(ms-last>32){paint(ms/1000);last=ms}
  frame=prefs.matches?-1:requestAnimationFrame(animate)
}
function animateIfNeeded(){
  if(!prefs.matches&&frame===-1)frame=requestAnimationFrame(animate)
  paint()
}
function resize(){
  const f=flakes.canvas
  f.width=Math.ceil(f.clientWidth)
  f.height=Math.ceil(f.clientHeight)
  paint()
}
function moveFocus(from,key){
  let best=-1,distance=Infinity
  const [u,v]={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[key]
  for(const n of cells.keys()){
    if(buttons[n].hidden||n===from)continue
    const dx=cells[n].x-cells[from].x,dy=cells[n].y-cells[from].y
    const toward=dx*u+dy*v,lateral=Math.abs(dx*v-dy*u)
    if(toward<=0)continue
    const score=Math.hypot(dx,dy)+lateral*1.55
    if(score<distance){best=n;distance=score}
  }
  if(best===-1)best=buttons.findIndex(b=>!b.hidden)
  if(best>=0)buttons[best].focus({preventScroll:true})
}
function update(text=''){
  const won=!game.amber
  const legal=moves(game)
  options=choose(game,stock,anchor)
  if(anchor!==-1&&options.size===0){
    anchor=-1
    options=choose(game,stock)
  }
  if(!won&&!options.size&&legal.length){
    stock=legal[0].span
    options=choose(game,stock)
  }
  $('#name').textContent=pane.title
  $('#pane').textContent='Pane '+key(index+1)+' / '+key(panes.length)
  $('#sound').setAttribute('aria-pressed',String(enabled))
  $('#goal').textContent=won?'Every crystal is glowing.':'Reach every amber crystal.'
  $('#controls').hidden=won
  $('#won').hidden=!won
  $('#hint').disabled=won
  $('#undo').disabled=!hist.length
  $('#restart').disabled=!hist.length&&anchor<0&&hint<0
  if(won){
    $('#summary').textContent=pane.stars.length+' crystals · '+steps()+' branches'
    $('#next').textContent=index===panes.length-1?(done.size===panes.length?'Play again ↻':'Choose a pane →'):'Next pane →'
  }
  for(const b of $$('[data-size]')){
    const span=Number(b.dataset.size)
    const count=game.stock[span-1]
    b.querySelector('b').textContent='×'+count
    b.setAttribute('aria-pressed',String(stock===span))
    b.disabled=!legal.some(m=>m.span===span)
    b.setAttribute('aria-label','Length '+span+', '+count+' left')
  }
  for(const [n,b] of buttons.entries()){
    const ray=options.get(n)
    const source=game.tips.includes(n)
    b.hidden=won||!(source||ray)
    b.dataset.kind=source?'tip':'point'
    const label=source?'Frost tip '+cells[n].key+' · '+(anchor===n?'release':'select'):
      ray?'Grow '+stock+' from '+cells[ray.from].key+' to '+cells[n].key+(has(game.amber,n)?' · amber crystal':'')+(hint===n?' · hint':''):''
    b.setAttribute('aria-label',label)
    if(source)b.setAttribute('aria-pressed',String(anchor===n))
    else b.removeAttribute('aria-pressed')
    b.toggleAttribute('data-hint',n===hint)
  }
  if(won)say(done.size===panes.length?'All eight panes complete.':'Pane complete. The lake holds your pattern.')
  else if(!legal.length)say('No branches can reach another point. Undo or restart.')
  else say(text||clue())
  paint()
}
function clear(){hover=hint=anchor=-1}
function load(n){
  index=n;pane=panes[n];game=start(pane);hist=[];clear();stock=1;grown=null;wonAt=0
  update()
}
function select(span){
  if(!moves(game,span).length)return
  stock=span;hint=hover=-1
  sound()
  update()
}
function pick(n,keyboard){
  const ray=options.get(n)
  if(!ray){
    if(!game.tips.includes(n))return
    if(!moves(game,stock,n).length){
      const any=moves(game,0,n)
      if(!any.length){say('This frost tip is blocked. Choose another tip.');return}
      stock=any[0].span
    }
    hint=hover=-1;anchor=anchor===n?-1:n
    sound();update()
    return
  }
  hist.push({game,stock})
  game=place(game,ray.from,n)
  grown=ray;started=now()
  clear()
  if(!game.amber){
    wonAt=started+.43
    done.add(index);save();sound('win')
  }else sound(missing(hist.at(-1).game)>missing(game)?'gem':'twig')
  update()
  if(keyboard){
    const target=game.amber?buttons[n]:$('#next')
    if(!target.hidden)target.focus({preventScroll:true})
  }
}
function undo(){
  if(!hist.length)return
  const prev=hist.pop()
  game=prev.game;stock=prev.stock
  clear();grown=null;sound('undo');update()
}
function recommend(){
  if(!game.amber)return
  const plan=solve(game)
  if(!plan){
    clear();update('No route from here. Undo a move, then try Hint again.')
    sound('undo')
    return
  }
  const first=plan[0]
  anchor=first.from;stock=first.span;hint=first.to;hover=-1
  update('Follow the double ring with length '+stock+'.')
  sound()
}
function levels(){
  const list=$('#list')
  list.replaceChildren()
  $('#score').textContent=done.size+' of '+panes.length+' panes complete'
  panes.forEach((item,n)=>{
    const b=document.createElement('button')
    b.innerHTML='<span>'+key(n+1)+'</span>'+item.title+(done.has(n)?'<b>Complete</b>':'')
    if(n===index)b.setAttribute('aria-current','true')
    b.onclick=()=>{if(n!==index)load(n);$('#levels').close();sound()}
    list.append(b)
  })
  $('#levels').showModal()
}
for(const n of cells.keys()){
  const b=document.createElement('button'),[x,y]=xy(n)
  b.style.left=x*100/W+'%'
  b.style.top=y*100/H+'%'
  b.dataset.node=cells[n].key
  b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=n;paint()}})
  b.addEventListener('pointerleave',()=>{hover=-1;paint()})
  b.onfocus=()=>{if(b.matches(':focus-visible')){hover=n;paint()}}
  b.onblur=()=>{hover=-1;paint()}
  b.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();moveFocus(n,e.key)}}
  b.onclick=e=>pick(n,e.detail===0)
  buttons.push(b);$('#points').append(b)
}
for(const b of $$('[data-size]'))b.onclick=()=>select(Number(b.dataset.size))
$('#undo').onclick=undo
$('#restart').onclick=()=>{load(index);sound('undo')}
$('#hint').onclick=recommend
$('#next').onclick=()=>{
  if(index===panes.length-1&&done.size!==panes.length){levels();return}
  load((index+1)%panes.length);sound()
}
$('#help').onclick=()=>$('#instructions').showModal()
$('#pane').onclick=levels
for(const b of $$('.close,.done'))b.onclick=()=>b.closest('dialog').close()
$('#sound').onclick=()=>{enabled=!enabled;save();sound();$('#sound').setAttribute('aria-pressed',String(enabled))}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||$('dialog[open]'))return
  const k=e.key.toLowerCase()
  if(k==='z')undo()
  if(k==='r')$('#restart').click()
  if(k==='h')recommend()
  if(k==='escape'){clear();update()}
  if(['1','2','3'].includes(k))select(Number(k))
  if(k.startsWith('arrow')&&!e.target.dataset?.node){
    e.preventDefault()
    const first=hint>=0?hint:[...options.keys()][0]
    if(first!==undefined)buttons[first].focus({preventScroll:true})
  }
})
addEventListener('resize',resize)
prefs.addEventListener('change',animateIfNeeded)
const current=panes.findIndex((_,i)=>!done.has(i))
load(Math.max(0,current))
gems.decode().then(()=>{
  ready=true
  sprite($('#logo').getContext('2d'),gems,3,90,100,198)
  for(const b of $$('[data-size]')){
    const ctx=b.querySelector('canvas').getContext('2d')
    ctx.scale(2,2);icon(ctx,gems,Number(b.dataset.size))
  }
  resize();animateIfNeeded()
}).catch(()=>say('The crystal artwork could not load. Reload the lake.'))
})()
