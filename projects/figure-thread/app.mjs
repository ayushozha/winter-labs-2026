const $=q=>document.querySelector(q)
import {solve} from './model.mjs'
const fields=["query","evidence"]
let result
function esc(text){const t=document.createElement('span');t.textContent=String(text);return t.innerHTML}
function draw(){
 try{
 result=solve(...fields.map(id=>$('#'+id).value))
 $('#headline').textContent=result.title
 $('#output').innerHTML=result.hits.map(h=>'<article><b>'+esc(h.id)+' · '+(h.id[0]==='F'?'Figure caption':'Paragraph')+'</b><p>'+esc(h.text)+'</p>'+h.matched.map(w=>'<mark>'+esc(w)+'</mark>').join('')+'</article>').join('')+'<small>Unmatched terms</small><p>'+esc(result.unmatched.join(' · ')||'None')+'</p>'
 $('#export').disabled=false
 }catch(e){$('#headline').textContent='Check the input';$('#output').textContent=e.message;$('#export').disabled=true}
}
for(const id of fields)$('#'+id).oninput=draw
$('#reset').onclick=()=>{
 for(const id of fields){const field=$('#'+id);field.value=field.tagName==='SELECT'?field.options[0].value:field.defaultValue}
 draw()
}
$('#change').onclick=()=>{$('#query').value='How did caching affect latency and wait time?';draw()}
$('#export').onclick=()=>{
 const a=document.createElement('a');a.download='figure-thread.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
draw()
