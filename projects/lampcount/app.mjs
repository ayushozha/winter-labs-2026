import * as model from './engine.mjs'
const $=q=>document.querySelector(q)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
function download(data){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='lampcount.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
let events=[],report
function render(){
 report=model.replay(events)
 const col=side=>'<div><small>'+side.toUpperCase()+'</small><strong>'+report.count[side]+'</strong><div class="track">'+Array.from({length:7},(_,i)=>'<i class="'+(i<report.count[side]?'hit':'')+'"></i>').join('')+'</div></div>'
 $('#counts').innerHTML='<div class="split">'+col('left')+col('right')+'</div><div id="notice">'+(report.log.at(-1)?.valid?'Full repetition counted':'Incomplete repetition ignored')+'</div>'
 $('#feed').innerHTML='<small>CAMERA LOG / NEWEST FIRST</small>'+report.log.slice(-5).reverse().map(e=>'<div class="split"><b>'+e.leg+' · '+e.depth+'</b><small>'+e.rep+' &nbsp; '+(e.valid?'COUNTED':'SKIPPED')+'</small></div>').join('')
}
function add(leg,depth='full'){events.push({leg,depth,phase:'up',rep:events.length+1});render()}
function reset(){events=[];for(const leg of ['left','right','left','right','left'])add(leg)}
$('#half').onclick=()=>add('right','half');$('#right').onclick=()=>add('right');$('#left').onclick=()=>add('left')
$('#reset').onclick=reset;$('#download').onclick=()=>download(report);reset()
