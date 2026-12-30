import {scenarios,clock,end,regular,simulate,optimum,readSchedule,csv} from './model.mjs'

const el=id=>document.getElementById(id)
const write=(id,value)=>{el(id).textContent=value}
const on=(id,fn)=>{el(id).addEventListener('click',fn)}
const input=id=>el(id).valueAsNumber
const label=['#f59431','#0a695c','#b93618','#ffbc37','#f4edcd','#1d535b']
const plural=(n,name)=>n+' '+name+(n===1?'':'s')
const same=(a,b)=>a.length===b.length&&a.every((n,i)=>n===b[i])
const someTrips=i=>clock(i)+' AM'
const icon='<svg aria-hidden="true"><use href="#arrow"/></svg>'
let data,plan,selected,capacity,baseline,active,best,comparing,timer

function notice(text=''){
 el('notice').hidden=!text
 write('notice',text)
}
function pause(){
 clearInterval(timer)
 timer=null
 el('play').setAttribute('aria-label','Play the morning')
 el('symbol').classList.remove('pause')
 write('verb','Play')
}
function load(id='bell'){
 const s=scenarios.find(x=>x.id===id)
 data=s.arrivals.slice()
 selected=id==='late'?8:3
 capacity=16
 plan=regular(4)
 notice()
 compute()
}
function compute(showComparison=false){
 pause()
 baseline=simulate(data,capacity,regular(plan.length))
 best=optimum(data,capacity,plan.length)
 active=simulate(data,capacity,plan)
 comparing=showComparison
 const choice=scenarios.find(s=>same(data,s.arrivals))
 el('scenario').value=choice?.id??'manual'
 el('capacity').value=capacity
 el('trips').value=plan.length
 write('total',plural(active.arrived,'rider'))
 const max=Math.max(1,...data)
 const nodes=el('bars').children
 data.forEach((n,i)=>{
  const b=nodes[i]
  b.setAttribute('aria-label',someTrips(i)+', '+plural(n,'arrival'))
  b.style.setProperty('--n',n?Math.max(2,n/max*64)+'%':'2px')
  b.querySelector('b').textContent=n
 })
 el('tripLine').innerHTML=plan.map((i,j)=>'<button data-slot="'+i+'" aria-label="Trip '+(j+1)+' at '+someTrips(i)+'">'+clock(i)+'</button>').join('')
 el('log').innerHTML=active.log.map(r=>'<tr><th scope="row"><button data-slot="'+r.at+'">'+clock(r.at)+'</button></th>'+
  [r.incoming,r.ready,r.trip||'—',r.take,r.waiting,r.boarded,r.totalWait].map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')
 const regularNow=same(plan,baseline.plan),optimalNow=same(plan,best.plan)
 const name=regularNow?'Regular':optimalNow?'Suggested':'Imported'
 write('tag',comparing?best.count+' schedules':name)
 write('summary',name+' departures at '+plan.map(clock).join(', ')+'. Select a time to see who boarded.')
 const rows=[['Riders aboard',r=>r.boarded+' / '+r.arrived],['Still waiting at 9:50',r=>r.waiting],['Total person-minutes',r=>r.totalWait],['Longest completed wait',r=>r.boarded?r.longest+' min':'—']]
 el('report').classList.toggle('compare',comparing)
 let report=comparing?'<div class="metric key"><span></span><span>Regular</span><span>Best</span></div>':''
 report+=rows.map(([s,f])=>'<div class="metric"><span>'+s+'</span><b>'+f(comparing?baseline:active)+'</b>'+(comparing?'<strong>'+f(best)+'</strong>':'')+'</div>').join('')
 const moved=best.plan.map((v,j)=>v===baseline.plan[j]?null:clock(baseline.plan[j])+' → '+clock(v)).filter(Boolean)
 let button='Compare schedules'
 if(comparing){
  const diff=baseline.waiting-best.waiting
  const pct=baseline.totalWait?(baseline.totalWait-best.totalWait)*100/baseline.totalWait:0
  const percent=Number(pct.toFixed(1))||'<0.1'
  const message=diff?plural(diff,'more rider')+' can board.':pct>0?percent+'% less waiting across the morning.':baseline.longest>best.longest?'A shorter maximum wait.':moved.length?'Same outcome, earlier departures.':'The regular plan is already best.'
  report+='<p class="delta">'+message+'</p><div class="changes">'+moved.map(s=>'<span>'+s+'</span>').join('')+'</div>'
  button=!optimalNow?'Use best schedule':regularNow?'Back to totals':'Use regular schedule'
 }else if(!regularNow)button='Review comparison'
 el('report').innerHTML=report
 el('compare').innerHTML=button+icon
 write('criteria',comparing?'Fewer people left first, then less total waiting, then a shorter maximum.':'Each minute a rider waits counts once, including time through 9:50 for those left behind.')
 show(selected)
}

function show(i){
 selected=i
 const r=active.log[i]
 el('time').value=i
 el('time').setAttribute('aria-valuetext',someTrips(i))
 write('now',clock(i))
 write('arrivalLabel',clock(i)+' arrivals')
 el('arrival').value=data[i]
 write('ready',r.ready)
 write('take',r.take)
 write('remain',r.waiting)
 write('activity',r.trip?'Departure '+r.trip+' of '+plan.length:'Next at '+clock(plan.find(t=>t>i)))
 el('prev').disabled=i===0
 el('next').disabled=i===end
 for(const [j,b] of [...el('bars').children].entries())b.setAttribute('aria-pressed',String(i===j))
 for(const b of el('tripLine').children)b.setAttribute('aria-current',String(Number(b.dataset.slot)===i))
 for(const [j,tr] of [...el('log').children].entries())tr.classList.toggle('selected',j===i)
 const info=r.detail.map(d=>d.riders+' from '+clock(d.arrival)+' ('+d.wait+' min)').join(', ')
 write('detail',clock(i)+' · '+(info?'Riders boarding by arrival time — '+info+'.':r.trip?'The shuttle leaves with no riders.':'No departure. Riders keep their place in line.'))
 const people=Array.from({length:Math.min(30,r.waiting)},(_,k)=>{
  const x=356-21*(k%15)-12*Math.floor(k/15)
  return '<use href="#person" transform="translate('+x+' '+(k<15?184:163)+') scale('+(1-.02*((k*37)%7))+')" color="'+label[(k+r.boarded)%label.length]+'"/>'
 })
 el('crowd').innerHTML=people.reverse().join('')
 el('overflow').hidden=r.waiting<=30
 write('overflow','+'+(r.waiting-30))
 const bus=el('bus')
 const coming=r.trip&&bus.classList.contains('gone')
 bus.classList.toggle('gone',!r.trip)
 bus.classList.toggle('arrive',!!coming&&!!timer)
}

for(let i=0;i<=end;i++){
 const b=document.createElement('button')
 b.className='col'
 b.dataset.slot=i
 b.innerHTML='<b></b><i></i><span class="timeLabel">'+clock(i)+'</span>'
 el('bars').append(b)
}
for(const name of ['bars','tripLine','log'])on(name,e=>{
 const b=e.target.closest('[data-slot]')
 if(!b)return
 pause()
 show(+b.dataset.slot)
})
el('time').oninput=()=>{pause();show(input('time'))}
on('prev',()=>{pause();show(Math.max(0,selected-1))})
on('next',()=>{pause();show(Math.min(end,selected+1))})
on('play',()=>{
 if(timer){pause();return}
 if(selected===end)show(0)
 el('play').setAttribute('aria-label','Pause the morning')
 el('symbol').classList.add('pause')
 write('verb','Pause')
 timer=setInterval(()=>{
  show(selected+1)
  if(selected===end)pause()
 },1450)
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
on('explain',()=>{pause();el('info').showModal()})
on('reset',()=>load())
el('scenario').onchange=e=>load(e.target.value)

for(const id of ['arrival','capacity','trips']){
 el(id).onfocus=pause
 el(id).onkeydown=e=>{if(e.key==='Enter')el(id).blur()}
 el(id).onchange=e=>{
  const v=input(id)
  if(!e.currentTarget.validity.valid){
   notice('Use a whole number from '+el(id).min+' to '+el(id).max+'. The previous value has been restored.')
   compute(comparing)
   return
  }
  if(id==='arrival')data[selected]=v
  if(id==='capacity')capacity=v
  if(id==='trips')plan=regular(v)
  notice()
  compute()
 }
}
on('compare',()=>{
 notice()
 if(!comparing){compute(true);return}
 const reset=same(plan,best.plan)
 plan=(reset?baseline:best).plan.slice()
 compute()
 if(!same(best.plan,baseline.plan))notice(reset?'Regular schedule restored.':'Suggested departures now appear on the timeline and in the queue log.')
})
function save(name,body,type){
 pause()
 const a=document.createElement('a')
 const url=URL.createObjectURL(new Blob([body],{type}))
 a.href=url;a.download=name
 document.body.append(a)
 a.click()
 a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),20000)
 notice('Prepared '+name+' for download.')
}
on('save',()=>save('boarding-bell.json',JSON.stringify({version:1,arrivals:data,capacity,plan},null,2),'application/json'))
on('csv',()=>save('queue-log.csv',csv(active),'text/csv;charset=utf-8'))
on('load',()=>{pause();el('upload').click()})
el('upload').onchange=async e=>{
 const file=e.target.files[0]
 if(!file)return
 e.target.value=''
 try{
  if(file.size>8192)throw Error('Plan files must be 8 KiB or smaller.')
  const loaded=readSchedule(await file.text())
  data=loaded.arrivals;capacity=loaded.capacity;plan=loaded.plan
  selected=plan[0]
  compute()
  notice('Opened a saved morning. All totals were recalculated.')
 }catch(error){
  notice(error instanceof SyntaxError?'Could not read this JSON. The current plan is unchanged.':error.message)
 }
}
load()
