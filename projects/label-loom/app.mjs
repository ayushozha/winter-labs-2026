const $=q=>document.querySelector(q)
import {seed,words,classify} from './model.mjs'
let data
function render(){
 const r=classify(data,$('#example').value)
 $('#guess').textContent=r.label
 $('#size').textContent=Object.values(data).flat().length+' examples · 3 labels'
 $('#bars').innerHTML=r.rankings.map(([k,v])=>'<div class="line"><b>'+k+'</b><i><em style="width:'+v*100+'%"></em></i><span>'+(v*100).toFixed(1)+'%</span></div>').join('')
 $('#tokens').replaceChildren(...r.tokens.map(t=>{const el=document.createElement('span');el.textContent=t;return el}))
 if(!r.tokens.length)$('#tokens').textContent='No matching words. Teach a category to add vocabulary.'
 $('#samples').replaceChildren(...Object.entries(data).map(([k,v])=>{const li=document.createElement('li');li.textContent=k+' — '+v.join(' / ');return li}))
}
for(const k of Object.keys(seed)){
 const b=document.createElement('button');b.textContent=k;b.id=k
 b.onclick=()=>{
  const text=$('#example').value.trim()
  if(!words(text).length){$('#note').textContent='Type some English words.';return}
  if(data[k].includes(text)){$('#note').textContent='Already taught under '+k;return}
  data[k].push(text);$('#note').textContent='Added an example to '+k;render()
 };$('#labels').append(b)
}
$('#reset').onclick=()=>{data=structuredClone(seed);$('#example').value=$('#example').defaultValue;$('#note').textContent='';render()}
$('#mystery').onclick=()=>{$('#example').value='Refund my duplicate purchase';$('#note').textContent='';render()}
$('#example').oninput=()=>{$('#note').textContent='';render()}
$('#reset').click()
