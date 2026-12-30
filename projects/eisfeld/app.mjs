const $=q=>document.querySelector(q)
import {solve} from './model.mjs'
const fields=["query","docs"]
let result
function esc(text){const t=document.createElement('span');t.textContent=String(text);return t.innerHTML}
function draw(){
 try{
 result=solve(...fields.map(id=>$('#'+id).value))
 $('#headline').textContent=result.title
 $('#output').innerHTML=result.rows.map(r=>'<div class="hit"><em>'+r.id+'</em><div>'+esc(r.text)+'<i style="width:'+100*r.score/(result.rows[0].score||1)+'%"></i><small>'+r.score.toFixed(2)+' · '+esc(r.hits.join(' / ')||'no match')+'</small></div></div>').join('')
 $('#export').disabled=false
 }catch(e){$('#headline').textContent='Check the input';$('#output').textContent=e.message;$('#export').disabled=true}
}
for(const id of fields)$('#'+id).oninput=draw
$('#reset').onclick=()=>{
 for(const id of fields){const field=$('#'+id);field.value=field.tagName==='SELECT'?field.options[0].value:field.defaultValue}
 draw()
}
$('#change').onclick=()=>{$('#query').value='Wie speichern Wälder Kohlenstoff bei Dürre?';draw()}
$('#export').onclick=()=>{
 const a=document.createElement('a');a.download='eisfeld.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
draw()
