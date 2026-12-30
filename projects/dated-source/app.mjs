const $=q=>document.querySelector(q)
import {solve} from './model.mjs'
const fields=["query","range","data"]
let result
function esc(text){const t=document.createElement('span');t.textContent=String(text);return t.innerHTML}
function draw(){
 try{
 result=solve(...fields.map(id=>$('#'+id).value))
 $('#headline').textContent=result.title
 $('#output').innerHTML=result.rows.map(r=>'<div class="line"><b>#'+r.id+'</b><div><strong>'+esc(r.years.join(', ')||'Undated')+'</strong><p>'+esc(r.text)+'</p><small>'+r.overlap+' shared terms · '+(r.relevant?'eligible':'outside window')+'</small></div></div>').join('')||'No overlapping words.'
 $('#export').disabled=false
 }catch(e){$('#headline').textContent='Check the input';$('#output').textContent=e.message;$('#export').disabled=true}
}
for(const id of fields)$('#'+id).oninput=draw
$('#reset').onclick=()=>{
 for(const id of fields){const field=$('#'+id);field.value=field.tagName==='SELECT'?field.options[0].value:field.defaultValue}
 draw()
}
$('#change').onclick=()=>{$('#range').value='1990-1999';draw()}
$('#export').onclick=()=>{
 const a=document.createElement('a');a.download='dated-source.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
draw()
