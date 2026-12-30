import * as model from './engine.mjs'
const $=q=>document.querySelector(q)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function download(data){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='returns-desk.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const base=['Find order','Check window','Verify stock','Reserve item','Issue label','Email customer']
let runs=model.read(['Delivered','Stalled','Retried'].flatMap((trace_id,j)=>
 (j===2?[...base.slice(0,3),...base.slice(2)]:j===1?[...base.slice(0,3),'Open ticket']:base).map((name,i)=>JSON.stringify({
 trace_id,span_id:String(i),start_ns:String(i*1000),name,status:j&&i===2?'ERROR':'OK',duration_ms:j&&i===2?934:([210,60,330,192,314,107,220][i])
 }))).join('\n'))
let report
function init(){
 const options=[...runs.keys()].map(k=>'<option>'+esc(k)+'</option>').join('')
 $('#ref').innerHTML=$('#target').innerHTML=options
 draw()
}
function draw(){
 const ids=[...runs.keys()],id=ids[$('#target').selectedIndex],ref=ids[$('#ref').selectedIndex]
 const steps=runs.get(id)
 const result=model.inspect(steps,runs.get(ref))
 report={trace:id,reference:ref,...result}
 const diag=$('#diagnosis')
 diag.className=result.status
 const first=result.first
 const cap=result.status==='clear'?'No error reported':first?esc(first.name):'Retry succeeded'
 const reason=first?'Step '+(1+steps.indexOf(first))+' failed without a successful retry. Check this operation first.':result.recovered?result.recovered+' error followed by a successful call. Review the repeat before escalating.':'No span returned an error. Confirm the customer outcome separately.'
 diag.innerHTML='<small>FIRST UNRESOLVED STEP</small><h3>'+(first?'0'+(1+steps.indexOf(first)):'—')+'</h3><h2>'+cap+'</h2><p>'+reason+'</p><hr><p>'+result.same+' matching steps at the start</p>'
 const max=Math.max(...steps.map(s=>s.ms),1)
 $('#spans').innerHTML='<div class="row"><span>#</span><span>Operation</span><span>Time</span><span>State</span></div>'+steps.map((s,i)=>'<div class="row '+(s.status==='ERROR'?'bad':'')+'"><small>'+(i+1)+'</small><div><b>'+esc(s.name)+'</b><div class="track"><i style="width:'+100*s.ms/max+'%"></i></div></div><span>'+Math.round(s.ms)+' ms</span><small>'+s.status+'</small></div>').join('')
}
$('#ref').onchange=$('#target').onchange=draw
$('#load').onclick=()=>$('#file').click()
$('#file').onchange=async e=>{
 try{const f=e.target.files[0];if(f.size>4000000)throw Error()
 runs=model.read(await f.text());init();$('#source').textContent=runs.size+' local runs'
 }catch{$('#source').textContent='Use JSONEachRow under 4 MB with unique span IDs.'}
 e.target.value=''
}
$('#download').onclick=()=>download(report)
init()
