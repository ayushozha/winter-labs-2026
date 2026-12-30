import * as model from './engine.mjs'
const $=q=>document.querySelector(q)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function download(data){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='beamarc.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
let state
function draw(){
 const scores=model.profile($('#pos').value/10,$('#noise').value/100)
 const ranked=model.rank(scores),picks=ranked.slice(0,2).map(r=>r.id)
 state={ranked,picks}
 $('#choices').textContent=picks.join(' / ')
 $('#bars').innerHTML=ranked.map(r=>'<div class="row"><small>'+r.id+'</small><i style="width:'+r.score/ranked[0].score*100+'%"></i></div>').join('')
 const bars=scores.map((s,i)=>{
 const phi=-65+i*26,y=52+222*s/ranked[0].score,c=picks[0]===model.ids[i]?'#96ebf6':picks[1]===model.ids[i]?'#ffb88e':'#476574'
 return '<g transform="translate(370 380) rotate('+phi+')"><path d="M0 0L-42 -'+y+' Q0 -'+(y+25)+' 42 -'+y+'Z" fill="'+c+'"/><text font-size="22" text-anchor="middle" y="-320" fill="#fff">'+model.ids[i]+'</text></g>'
 }).join('')
 $('#plot').innerHTML='<svg viewBox="0 0 740 440">'+[100,170,240,310].map(r=>'<circle cx="370" cy="380" r="'+r+'" stroke="#31515a" fill="none"/>').join('')+bars+'<circle cx="370" cy="380" r="14" fill="#fff"/></svg>'
}
document.oninput=draw;$('#download').onclick=()=>download(state);draw()
