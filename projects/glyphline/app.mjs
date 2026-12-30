import * as model from './engine.mjs'
const $=q=>document.querySelector(q)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function download(data){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='glyphline.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const refs={Fieldnotes:'The fog has softened the piers, and the tide has carried a sheen of silver to the edge of town. A distant window opens.',Runbook:'1. Inspect the cache. 2. Check the logs. 3. Restart the worker. Verify the result. Repeat.',Dispatch:'Wait — what happened? A missed train? Again? Well, there goes the morning!'}
const samples=['In the fog, the piers have all but disappeared and the tide is moving quietly under the boats.','1. Check the cache! 2. Inspect the logs! 3. Restart the proxy! Verify the service.']
let index=0,result
function show(){
 const clean=$('#clean').checked
 result=model.rank($('#text').value,refs,clean)
 const name=result[0].score?result[0].name:'No overlap'
 $('#chart').innerHTML='<h3>'+name+'</h3>'+result.map(r=>'<div class="split">'+r.name+'<small>'+(100*r.score).toFixed(2)+'%</small></div><div class="track"><i style="width:'+r.score*100+'%"></i></div>').join('')
 $('#excerpt').textContent=refs[name]||'Enter a longer passage to compare.'
}
$('#sample').onclick=()=>{$('#text').value=samples[index=1-index];show()}
$('#text').value=samples[0]
document.oninput=show
$('#download').onclick=()=>download(result)
show()
