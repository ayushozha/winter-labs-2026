import * as model from './engine.mjs'
const $=q=>document.querySelector(q)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function download(data){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='cornerloom.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
let rotated=false,state
function render(){
 const m=+$('#m').value
 state=model.arrange(m,rotated)
 const {tiles,side}=state
 $('#layout').innerHTML='<svg viewBox="0 0 '+side+' '+side+'" role="img" aria-label="'+tiles.length+' unit tiles">'+tiles.map(([x,y,a],i)=>'<rect x="'+(x-.5)+'" y="'+(y-.5)+'" width="1" height="1" fill="'+(i===0?'#ff6841':(x>side/2)===(y>side/2)?'#e3b5f4':'#fff3cc')+'" stroke="#312543" stroke-width=".045" transform="rotate('+(a?45:0)+' '+x+' '+y+')"/>').join('')+'</svg>'
 const row=(k,v)=>'<div class="split">'+k+'<strong>'+v+'</strong></div>'
 $('#stats').innerHTML=row('Tiles',tiles.length)+row('Container side',side.toFixed(5))+row('Area filled',(100*tiles.length/(side*side)).toFixed(2)+'%')
 $('#rotate').textContent=rotated?'Set upright':'Turn center 45°'
}
$('#rotate').onclick=()=>{rotated=!rotated;render()}
$('#m').oninput=render
$('#download').onclick=()=>download(state)
$('#csv').onclick=()=>{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([model.csv()],{type:'text/csv'}));a.download='submission.csv';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
render()
