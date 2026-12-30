const $=q=>document.querySelector(q)
import {solve} from './model.mjs'
const fields=["src","obs","dest"]
let result
function esc(text){const t=document.createElement('span');t.textContent=String(text);return t.innerHTML}
function draw(){
 try{
 result=solve(...fields.map(id=>$('#'+id).value))
 $('#headline').textContent=result.title
 $('#output').innerHTML=result.bars.map(([k,v])=>'<figure><strong>'+Number(v.toFixed(1))+'%</strong><div><i style="height:'+v+'%"></i></div>'+k+'</figure>').join('')
 $('#export').disabled=false
 }catch(e){$('#headline').textContent='Check the input';$('#output').textContent=e.message;$('#export').disabled=true}
}
for(const id of fields)$('#'+id).oninput=draw
$('#reset').onclick=()=>{
 for(const id of fields){const field=$('#'+id);field.value=field.tagName==='SELECT'?field.options[0].value:field.defaultValue}
 draw()
}
$('#change').onclick=()=>{$('#obs').value=+$('#obs').value===20?100:20;draw()}
$('#export').onclick=()=>{
 const a=document.createElement('a');a.download='canvas-prior.json'
 a.href=URL.createObjectURL(new Blob([JSON.stringify(result,null,2)],{type:'application/json'}))
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
draw()
