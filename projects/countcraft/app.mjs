import * as model from './engine.mjs'
const $=q=>document.querySelector(q)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function download(data){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='countcraft.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
let mode='all',data
function draw(){
 const points=model.pitches().filter(p=>mode==='all'||p.strikes===2&&(mode==='two'||model.outside(p)))
 data=model.rate(points)
 for(const b of document.querySelectorAll('main button'))b.className=b.id===mode?'primary':''
 $('#rate').textContent=data.rate===null?'—':(100*data.rate).toFixed(1)+'%'
 $('#summary').textContent=data.swings+' swings on '+data.total+' outside pitches'
 $('#plot').innerHTML='<svg viewBox="0 0 420 420"><path d="M126 92H294V312H126Z M182 92V312 M238 92V312 M126 165H294 M126 239H294" stroke="#b1c9e2" fill="none"/><path d="M154 375H266V394L210 413 154 394Z" fill="white"/>'+points.map(p=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="7" fill="'+(p.swing?'#ffac62':'#122f54')+'" stroke="'+(p.swing?'#ffac62':'white')+'" stroke-width="2"/>').join('')+'</svg>'
}
document.querySelectorAll('main button').forEach(b=>b.onclick=()=>{mode=b.id;draw()})
$('#download').onclick=()=>download({mode,...data})
draw()
