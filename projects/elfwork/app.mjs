import * as model from './engine.mjs'
const $=q=>document.querySelector(q)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function download(data){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='elfwork.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const examples=[[['+',0,1,2],['+',1,0,3],['*',2,3,4],['+',3,2,5],['+',2,3,6],['-',4,6,7]],[['*',0,1,2],['*',0,1,3],['*',1,0,4],['*',2,3,5],['+',5,4,6]]]
let index=0,rows
function render(trim){
 try{
  const raw=JSON.parse($('#program').value)
  const short=model.optimize(raw);rows=trim?short:raw
  $('#count').textContent=rows.length+' operations'
  $('#total').textContent=trim?raw.length-rows.length+' REMOVED':'ORIGINAL'
  $('#lines').innerHTML=rows.map(([op,a,b,d],i)=>'<div class="line"><small>'+String(i+1).padStart(2,'0')+'</small><span>R'+a+' '+op+' R'+b+'</span><b>→ R'+d+'</b></div>').join('')
  $('#download').disabled=false
 }catch{
  $('#count').textContent='Check your program'
  $('#total').textContent=''
  $('#lines').textContent='Use a JSON list of four-field instructions and register numbers 0–47.'
  $('#download').disabled=true
 }
}
function load(){
 $('#program').value='[\n  '+examples[index].map(r=>JSON.stringify(r)).join(',\n  ')+'\n]'
 render(false)
}
$('#download').onclick=()=>download(rows)
$('#program').oninput=()=>render(false)
$('#run').onclick=()=>render(true)
$('#example').onclick=()=>{index=1-index;load()}
load()
