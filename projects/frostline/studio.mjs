import {initial,valid,vary,palette,svg,six,arm,radial,rnd} from './crystal.mjs'
const $=sel=>document.getElementById(sel)
const history=[],future=[],sliders=[['branches',2,9],['span',20,100],['lace',0,100]]
let state=initial,start=null,active=null,anim=null
try{const last=JSON.parse(localStorage.getItem('frostline1'));if(valid(last))state=last}catch{}
function persist(){try{localStorage.setItem('frostline1',JSON.stringify(state))}catch{$('hint').textContent='Local storage unavailable. Export to save.'}}
function night(){
  const a=$('night'),d=window.devicePixelRatio||1,w=innerWidth,h=innerHeight,c=a.getContext('2d'),r=rnd(4239)
  a.width=w*d;a.height=h*d;c.scale(d,d)
  const gradient=c.createRadialGradient(w*.4,h*.45,0,w*.35,h*.3,w*.7)
  gradient.addColorStop(0,'#071d4b');gradient.addColorStop(.6,'#040c28');gradient.addColorStop(1,'#05091a');c.fillStyle=gradient;c.fillRect(0,0,w,h)
  c.globalCompositeOperation='lighter'
  for(let i=0;i<w;i+=2){
    const t=i/w,y=(.22+.075*Math.cos(t*16)-.038*Math.sin(t*26)+.01*Math.sin(t*60)+.002*Math.sin(t*181))*h
    const v=.55+.45*Math.sin(23*t),alpha=(.13+.17*r())*v
    const g=c.createLinearGradient(0,y-h*.22,0,y+h*.06)
    g.addColorStop(0,'transparent');g.addColorStop(.69,'rgba(58,71,245,'+alpha*.5+')')
    g.addColorStop(.83,'rgba(10,219,214,'+alpha+')');g.addColorStop(1,'transparent')
    c.fillStyle=g;c.fillRect(i,0,2,h)
  }
  for(let x=15;x<w;x+=30)for(let y=15;y<h;y+=30){c.fillStyle='#68bcfa42';c.fillRect(x,y,1,1)}
  for(let i=0;i<320;i++){
    const x=r()*w,y=r()*h,R=r()**4
    c.fillStyle='rgba(164,216,255,'+(.15+.7*R)+')'
    c.beginPath();c.arc(x,y,.3+R,0,7);c.fill()
    if(R>.9){c.fillRect(x-.3,y-3,.6,6);c.fillRect(x-3,y-.3,6,.6)}
  }
}
night();addEventListener('resize',night)
$('emblem').innerHTML=Array.from({length:6},(_,i)=>'<path transform="rotate('+i*60+')" d="M0 0V-14M-4-11 0-7 4-11M-3-6 0-3 3-6"/>').join('')
$('dial').innerHTML='<circle r="493"/>'+Array.from({length:120},(_,i)=>{
  const t=i*Math.PI/60
  return '<path transform="rotate('+i*3+')" d="M0 -495v'+(i%10?i%5?6:12:25)+'"/>'+
   (i%10?'':'<text x="'+520*Math.sin(t)+'" y="'+(-520*Math.cos(t))+'">'+i*3+'°</text>')
}).join('')
function stop(){
  anim?.cancel();anim=null
  $('play').querySelector('span').textContent='Watch it grow'
  $('play').setAttribute('aria-pressed','false')
}
function redraw(){
  const drawing=$('drawing')
  drawing.style.setProperty('--ink',palette[state.ink])
  drawing.style.setProperty('--glow',palette[state.ink]+'9a')
  $('snow').innerHTML=six(state)
}
function render(){
  stop()
  $('number').textContent='#'+state.seed.toString(16).toUpperCase().padStart(6,'0')
  sliders.forEach(([id,a,b])=>{
    const el=$(id);el.value=state[id];el.style.setProperty('--pct',100*(state[id]-a)/(b-a)+'%')
    $(id+'Val').textContent=id==='branches'?state[id]:(state[id]/100).toFixed(2)
  })
  for(const [name,key] of [['colors','ink'],['presets','form']])Array.from($(name).children).forEach((button,i)=>button.setAttribute('aria-pressed',i===state[key]))
  $('undo').disabled=!history.length
  $('redo').disabled=!future.length
  $('hint').textContent=state.strokes.length===50?'50 strokes · Undo to draw more':'Drag on the crystal to draw'
  redraw()
}
function commit(next,old=state){
  if(!valid(next))return
  if(next!==old){
    history.push(old)
    if(history.length>60)history.shift()
    future.length=0
  }
  state=next;render();persist()
}
function step(from,to){
  if(!from.length||active)return
  to.push(state);state=from.pop();render();persist()
}
$('undo').onclick=()=>step(history,future)
$('redo').onclick=()=>step(future,history)
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){
    e.preventDefault()
    $(e.shiftKey||e.key.toLowerCase()==='y'?'redo':'undo').click()
  }
})
;['Needles','Hollow plates','Petals'].forEach((name,form)=>{
  const icon=document.createElement('button')
  icon.id='form'+form;icon.title=name;icon.setAttribute('aria-label',name)
  const a=arm({...initial,form,branches:3,lace:0})
  icon.innerHTML='<svg viewBox="-515 -515 1030 1030">'+Array.from({length:6},(_,i)=>'<path transform="rotate('+i*60+')" d="'+a.ice+'"/>').join('')+'</svg>'
  icon.onclick=()=>{if(state.form!==form)commit({...state,form})}
  $('presets').append(icon)
})
;['Glacier','Lilac','Coral','Mint','Ivory'].forEach((name,ink)=>{
  const el=document.createElement('button');el.id='tone'+ink
  el.title=name;el.setAttribute('aria-label',name);el.style.setProperty('--tone',palette[ink])
  el.onclick=()=>{if(state.ink!==ink)commit({...state,ink})};$('colors').append(el)
})
for(const [id,min,max] of sliders){
  const holder=document.createElement('div')
  holder.innerHTML='<label for="'+id+'">'+id[0].toUpperCase()+id.slice(1)+'</label><div class="control"><input type="range" id="'+id+'" min="'+min+'" max="'+max+'"><output for="'+id+'" id="'+id+'Val"></output></div>'
  $('sliders').append(holder)
  $(id).oninput=e=>{start??=state;state={...state,[id]:+e.target.value};render()}
  $(id).onchange=()=>{if(start)commit(state,start);start=null}
}
$('shuffle').onclick=()=>commit(vary(state))
$('play').onclick=()=>{
  if(anim){stop();return}
  const target=$('drawing')
  anim=target.animate([{clipPath:'circle(0% at center)'},{clipPath:'circle(47% at center)'}],{duration:4100,easing:'cubic-bezier(.32,.06,.49,1)'})
  anim.onfinish=stop
  $('play').querySelector('span').textContent='Show full crystal'
  $('play').setAttribute('aria-pressed','true')
}
function sample(e){
  const box=$('pad').getBoundingClientRect()
  const point=radial(((e.clientX-box.x)/box.width-.5)*1070,((e.clientY-box.y)/box.height-.5)*1070)
  const last=active.points.at(-1)
  if(active.points.length<540&&(!last||Math.hypot(point[0]-last[0],point[1]-last[1])>=2)){
    active.points.push(point)
    state={...state,strokes:[...active.old.strokes,active.points]};redraw()
  }
}
$('pad').onpointerdown=e=>{
  if(e.button!==0||active||state.strokes.length>=50)return
  stop();$('pad').setPointerCapture(e.pointerId)
  active={id:e.pointerId,old:state,points:[]};sample(e)
}
$('pad').onpointermove=e=>{if(active?.id===e.pointerId)sample(e)}
$('pad').onlostpointercapture=e=>{
  if(active?.id!==e.pointerId)return
  const {points,old}=active;active=null
  if(points.length<2)points.push([points[0][0]+.3,points[0][1]])
  commit(state,old)
}
$('save').onclick=()=>{
  const url=URL.createObjectURL(new Blob([svg(state)],{type:'image/svg+xml'}))
  const a=document.createElement('a');a.href=url;a.download='frostline-'+$('number').textContent.slice(1)+'.svg';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),5000)
}
render()
