import {sample,rail,mm,letters,cleanPlan} from './planner.mjs'
import {board,palette,drawing} from './drawing.mjs'
const $=id=>document.getElementById(id)
const use=(id,action)=>$(id).addEventListener('click',action)
const press=(el,state)=>el.setAttribute('aria-pressed',String(state))
const display=(id,m)=>$(id).textContent=m
const message=(text,description='',warning=false)=>{
 display('message',text)
 display('detail',description)
 $('message').classList.toggle('warn',warning)
}
const transfer=(text='',warning=false)=>{
 display('transfer',text)
 $('transfer').classList.toggle('warn',warning)
}
let plan,output,worker,request=0,active='best',editing=false,cursor=0,history=[]
const answer=()=>output?.[active]
const badge=()=>active==='firstFit'?'First fit':output.verified?'Optimal':'Best found'
const dimensions=n=>n*mm
const name=p=>letters[p.part]+p.serial
function padlock(locked){
 return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+(locked?'M7 10V7a5 5 0 0 1 10 0v3':'M7 10V7a5 5 0 0 1 10 0')+'" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"/><rect x="4.5" y="9" width="15" height="13" rx="2.6" fill="currentColor"/><path d="M12 14v3.4" stroke="#fff" stroke-linecap="round" stroke-width="1.8"/><circle cx="12" cy="14" r="1.5" fill="#fff"/></svg>'
}
function lock(button,i){
 const state=plan.parts[i].lock
 button.innerHTML=padlock(state)
 press(button,state)
 button.title=state?'Length stays horizontal. Click to allow rotation.':'Rotation allowed. Click to lock the grain.'
 button.setAttribute('aria-label','Lock grain for '+letters[i])
}
function populate(){
 $('rows').replaceChildren()
 for(const [i,p] of plan.parts.entries()){
  const row=document.createElement('div')
  row.className='row'
  const tag=letters[i]
  row.innerHTML='<span><b class="swatch" style="background:'+palette[i]+'"></b>'+tag+'</span>'
  for(const [key,title] of [['wide','Length'],['high','Width'],['qty','Quantity']]){
   const input=document.createElement('input')
   const unit=key==='qty'?1:mm
   input.type='number'
   input.inputMode='numeric'
   input.id=tag+'-'+key
   input.setAttribute('aria-label',tag+' '+title.toLowerCase()+(unit===mm?' in millimeters':''))
   input.min=input.step=unit
   input.max=key==='qty'?4:12*mm
   input.value=p[key]===null?'':p[key]*unit
   input.oninput=()=>{
    p[key]=input.value===''?null:input.valueAsNumber/unit
    input.setAttribute('aria-invalid',String(!input.value||!input.checkValidity()))
    dirty()
   }
   row.append(input)
  }
  const button=document.createElement('button')
  button.type='button';button.id=tag+'-lock'
  lock(button,i)
  button.onclick=()=>{p.lock=!p.lock;lock(button,i);dirty()}
  const remove=document.createElement('button')
  remove.type='button';remove.className='remove';remove.id=tag+'-delete'
  remove.disabled=plan.parts.length===1
  remove.setAttribute('aria-label','Remove '+tag)
  remove.textContent='×'
  remove.onclick=()=>{plan.parts.splice(i,1);populate();dirty();$('add').focus()}
  row.append(button,remove)
  $('rows').append(row)
 }
 $('add').disabled=plan.parts.length===letters.length
}
function render(){
 const c=answer(),total=plan.columns*plan.rows
 $('first').disabled=$('best').disabled=$('svg').disabled=$('table').disabled=!c||editing
 press($('first'),active==='firstFit'&&Boolean(c))
 press($('best'),active==='best'&&Boolean(c))
 press($('edit'),editing)
 display('edit',editing?'Done marking':'Mark defects')
 $('undo').disabled=!history.length
 $('clear').disabled=!plan.blocked.length
 $('repair').hidden=!editing
 $('modes').hidden=editing
 $('canvas').innerHTML=board(plan,c&&!editing?c.placed:[],editing?'edit':'view',cursor)
 const plural=n=>n===1?'cell':'cells'
 display('material',plan.blocked.length+' blocked '+plural(plan.blocked.length)+' of '+total)
 $('legend').innerHTML=editing?'Tap a cell to toggle it.':'Horizontal grain <b>⟶</b>'
 display('tally',c?c.fitted+' / '+c.requested+' parts':'No layout')
 display('usage',c?c.percent.toFixed(1)+'% used':total-plan.blocked.length+' clear')
 if(c){
  $('proof').innerHTML='<strong class="'+(active==='firstFit'||!output.verified?'soft':'')+'">'+badge()+'</strong>'
  const diff=output.best.fitted-output.firstFit.fitted
  const more=diff===1?'one more part':diff+' more parts'
  const headline=c.omitted.length?'Still needed '+c.omitted.map(r=>r.count+' × '+r.name).join(', '):
    (active==='best'&&diff>0?'Best fit placed '+more+'.':'All requested pieces fit.')
  let details=c.remaining+' clear '+plural(c.remaining)+' left. '
  if(active==='firstFit')details+=diff?'Best fit places '+more+'.':'Largest pieces first, using the first clear spot.'
  else if(!output.verified)details+='Reached the '+output.budget.toLocaleString('en-US')+' step limit. A better layout may exist.'
  else details+=c.omitted.length?'The grid cannot fit more parts.':'Every placement passed the layout checks.'
  message(headline,details,Boolean(c.omitted.length))
 }else{
  $('proof').innerHTML='<strong class="soft">Pending</strong>'
 }
}
function cancel(){
 request++
 if(worker){worker.terminate();worker=null}
 $('fit').disabled=false
 display('fit','Fit pieces')
}
function dirty(){
 cancel();output=null
 $('example').value='custom'
 transfer()
 render()
 message('Fit the revised cut list.',editing?'Mark all unavailable material before fitting.':'The previous layout no longer applies.')
}
function solve(){
 let next
 try{next=cleanPlan(plan)}
 catch(e){
  message(e.message,'Correct the cut list and try again.',true)
  document.querySelector('#rows [aria-invalid=true]')?.focus()
  return
 }
 cancel()
 const seq=request
 editing=false
 output=null;active='best'
 render()
 message('Checking placements…')
 display('fit','Fitting…');$('fit').disabled=true
 const failure=()=>{if(seq===request){cancel();message('The planner could not start.','Serve this page over HTTP and try again.',true)}}
 try{
  worker=new Worker(new URL('./worker.mjs',import.meta.url),{type:'module'})
  worker.onerror=failure
  worker.onmessage=event=>{
   if(seq!==request)return
   cancel()
   const {result,error}=event.data
   if(error){message(error,'Check the cut list.',true);return}
   output=result
   render()
  }
  worker.postMessage(next)
 }catch{failure()}
}
function load(p,kind){
 const valid=cleanPlan(p)
 cancel()
 plan=valid;cursor=0;history=[];editing=false
 $('example').value=kind
 transfer()
 populate()
 solve()
}
$('example').onchange=()=>load($('example').value==='rail'?rail():sample(),$('example').value)
$('cutlist').onsubmit=e=>{e.preventDefault();solve()}
use('add',()=>{
 if(plan.parts.length>=letters.length)return
 plan.parts.push({wide:2,high:2,qty:1,lock:true})
 populate();dirty();$(letters[plan.parts.length-1]+'-wide').focus()
})
use('first',()=>{active='firstFit';render()})
use('best',()=>{active='best';render()})
use('edit',()=>{
 editing=!editing
 if(editing&&worker)cancel()
 render()
 if(editing){
  message('Mark defects or missing corners.','Select cells on the sheet. Choose Fit pieces when the marks are ready.')
  $('svg').disabled=$('table').disabled=true
 }else if(!output)solve()
})
function updateMarks(next){
 history.push(plan.blocked.slice())
 if(history.length>96)history.shift()
 plan.blocked=next
 dirty()
}
function mark(i,keyboard=false){
 cursor=i
 const a=plan.blocked
 updateMarks(a.includes(i)?a.filter(x=>x!==i):[...a,i])
 if(keyboard)focusTile()
}
const tileAt=k=>document.querySelector('#canvas [data-tile="'+k+'"]')
function focusTile(){tileAt(cursor)?.focus({preventScroll:true})}
$('canvas').onclick=e=>{
 const tile=e.target.closest('[data-tile]')
 if(tile&&editing)mark(Number(tile.dataset.tile))
}
$('canvas').onkeydown=e=>{
 const tile=e.target.closest('[data-tile]')
 if(!tile||!editing)return
 const i=Number(tile.dataset.tile),num=plan.columns
 if(e.key==='Enter'||e.key===' '){e.preventDefault();mark(i,true);return}
 const shift={ArrowRight:1,ArrowLeft:-1,ArrowDown:num,ArrowUp:-num}[e.key]
 if(!shift)return
 e.preventDefault()
 const next=i+shift
 if(Math.abs(shift)===1&&Math.floor(i/num)!==Math.floor(next/num))return
 if(tileAt(next)){tile.tabIndex=-1;tileAt(next).tabIndex=0;cursor=next;focusTile()}
}
use('undo',()=>{if(history.length){plan.blocked=history.pop();dirty()}})
use('clear',()=>updateMarks([]))
use('sheet',()=>{
 $('sw').value=dimensions(plan.columns);$('sh').value=dimensions(plan.rows)
 $('sheetBox').showModal()
})
$('sizeForm').onsubmit=e=>{
 e.preventDefault()
 const w=$('sw').valueAsNumber/mm,h=$('sh').valueAsNumber/mm
 const retained=[]
 for(const k of plan.blocked){
  const x=k%plan.columns,y=Math.floor(k/plan.columns)
  if(x<w&&y<h)retained.push(x+y*w)
 }
 plan.blocked=retained;plan.columns=w;plan.rows=h
 history=[];cursor=0;editing=false
 $('sheetBox').close()
 dirty();solve()
}
use('help',()=>$('about').showModal())
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close())
use('table',()=>{
 const answerNow=answer()
 const list=answerNow.placed.map(p=>[name(p),p.x*mm,p.y*mm,p.w*mm,p.h*mm,plan.parts[p.part].wide===p.w?'0°':'90°'])
 $('placements').replaceChildren()
 for(const row of list){
  const tr=document.createElement('tr')
  for(const value of row){const cell=document.createElement('td');cell.textContent=value;tr.append(cell)}
  $('placements').append(tr)
 }
 display('leftover','This layout fits '+answerNow.fitted+' of '+answerNow.requested+' parts. Remaining clear area is '+(answerNow.remaining/100).toFixed(2)+' m².')
 $('locations').showModal()
})
function download(file,payload,mime){
 const url=URL.createObjectURL(new Blob([payload],{type:mime}))
 const a=document.createElement('a')
 a.download=file;a.href=url;a.click()
 setTimeout(()=>URL.revokeObjectURL(url),8000)
 transfer('Saved '+file+'.')
}
function saveDrawing(){
 if(answer()&&!editing)download('grainline-layout.svg',drawing(plan,answer(),badge()),'image/svg+xml')
}
use('download',saveDrawing)
use('svg',saveDrawing)
use('save',()=>{
 try{download('grainline-plan.json',JSON.stringify(cleanPlan(plan),null,2),'application/json')}
 catch(e){message(e.message,'Correct the cut list before saving.',true)}
})
use('open',()=>{$('file').value='';$('file').click()})
$('file').onchange=async()=>{
 const file=$('file').files[0]
 if(!file)return
 try{
  if(file.size>32000)throw new Error('Choose a Grainline JSON plan smaller than 32 KB.')
  const body=JSON.parse(await file.text())
  load(body,'custom')
  transfer('Opened your plan.')
 }catch{transfer('Could not open this file. Choose a valid Grainline JSON plan under 32 KB.',true)}
}
load(sample(),'sample')
