import * as model from './engine.mjs'
const $=q=>document.querySelector(q)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function download(data){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='bellwether.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
let work=model.normalize([
 ['Improve search hints','documentation',4,7],['Fix missing order totals','bug',10,14],['Explain export options','documentation',6,20],
 ['Keep draft filters on reload','enhancement',7,9],['Align mobile totals','good first issue',3,5],['Restore missing invoices','urgent',8,15]
].map(([title,label,comments,age],i)=>({number:614+i,state:'open',title,labels:[label],comments,created_at:new Date(Date.now()-age*86400000).toISOString()})))
let deferred=new Set(),limit=30,current
function draw(){
 for(const b of document.querySelectorAll('#limits button'))b.classList.toggle('active',+b.textContent===limit)
 current=model.plan(work.filter(x=>!deferred.has(x.number)),limit)
 let offset=0
 const arcs=current.tasks.map((x,i)=>{
   const length=x.minutes/limit*100
   const arc='<circle cx="165" cy="165" r="132" fill="none" stroke="'+['#d1f66b','#b1a4ff','#5de1db','#f4ad87'][i%4]+'" stroke-width="25" pathLength="100" stroke-dasharray="'+(length-1)+' 100" stroke-dashoffset="'+(-offset)+'" transform="rotate(-90 165 165)"/>'
   offset+=length;return arc
 }).join('')
 $('#dial').innerHTML='<svg viewBox="0 0 330 330"><circle cx="165" cy="165" r="132" fill="none" stroke="#393e54" stroke-width="25"/>'+arcs+'<g text-anchor="middle" fill="white"><text x="165" y="178" font-size="85" font-weight="800">'+current.used+'</text><text x="165" y="212" font-size="15">OF '+limit+' MINUTES</text></g></svg>'
 function row(x,active){
  return '<div class="row"><b>'+x.minutes+'m</b><div><strong>'+esc(x.title)+'</strong><small>#'+x.number+' · '+x.days+' days open · '+x.score+' points</small></div>'+(active?'<button data-id="'+x.number+'">Defer</button>':deferred.has(x.number)?'<button data-id="'+x.number+'">Restore</button>':'')+'</div>'
 }
 $('#tasks').innerHTML='<h3>'+current.tasks.length+' planned · '+(limit-current.used)+' min free</h3>'+current.tasks.map(x=>row(x,true)).join('')
 $('#queue').innerHTML=work.filter(x=>!current.tasks.includes(x)).map(x=>row(x,false)).join('')||'Nothing waiting.'
 $('#reset').disabled=!deferred.size
}
$('#limits').onclick=e=>{if(e.target.matches('button')){limit=+e.target.textContent;draw()}}
document.onclick=e=>{if(e.target.dataset.id){const id=+e.target.dataset.id;if(deferred.has(id))deferred.delete(id);else deferred.add(id);draw()}}
$('#reset').onclick=()=>{deferred.clear();draw()}
$('#download').onclick=()=>download({limit,...current})
$('#import').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{
 try{
  const file=e.target.files[0]
  if(file.size>2000000)throw Error()
  const data=JSON.parse(await file.text())
  work=model.normalize(data.issues);deferred.clear()
  if([30,60,90,120].includes(data.limit))limit=data.limit
  $('#notice').textContent=work.length+' open issues imported';draw()
 }catch{$('#notice').textContent='Import failed. Choose a valid Bellwether input file under 2 MB.'}
 e.target.value=''
}
draw()
