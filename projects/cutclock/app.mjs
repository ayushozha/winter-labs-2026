import * as model from './engine.mjs'
const $=q=>document.querySelector(q)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function download(data){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='cutclock.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const samples=[[8,8.1,7.9,6,4,2,2.6,3.8,5.3,6.3,7,7.3,7.5,7.7,8,8.1,8.2,8.3,8.2,8.5,8.4],[8,8,8,5,3.5,2.9,3.4,4,4.2,4.8,5.1,5.4,6.1,6.9,7.3,7,7.4,7.5,7.7,7.6,7.9]]
let i=0,data
function render(){
 const pct=+$('#pct').value,values=samples[i],r=model.recover(values,pct)
 data={pct,values,...r}
 $('#a').className=i?'':'primary';$('#b').className=i?'primary':''
 $('#time').textContent=(r.censored?'≥ ':'')+r.time.toFixed(1)+' s'
 $('#summary').textContent=r.censored?'No sustained recovery in this window.':'Two frames at or above '+r.goal.toFixed(2)+' yd/s.'
 $('output').textContent=pct+'%'
 const y=v=>316-31*v
 $('#plot').innerHTML='<svg viewBox="0 0 680 380">'+[0,2,4,6,8].map(n=>'<path d="M40 '+y(n)+'H650" stroke="#49746b"/><text x="10" y="'+(y(n)+5)+'" fill="white">'+n+'</text>').join('')+
 '<path d="M190 32V316 M40 '+y(r.goal)+'H650" stroke="#ffdba8" stroke-width="2" stroke-dasharray="8 6"/><polyline points="'+values.map((v,k)=>[40+k*30,y(v)].join(',')).join(' ')+'" fill="none" stroke="#ceff58" stroke-linecap="round" stroke-width="6"/><g fill="white" font-size="19"><text x="168" y="354">Cut</text><text x="602" y="354">1.5 s</text></g>'+(r.censored?'':'<circle cx="'+(190+300*r.time)+'" cy="'+y(values[5+Math.round(r.time*10)])+'" r="11" fill="#ff975a" stroke="white" stroke-width="3"/>')+'</svg>'
}
$('#a').onclick=()=>{i=0;render()};$('#b').onclick=()=>{i=1;render()}
$('#pct').oninput=render;$('#download').onclick=()=>download(data);render()
