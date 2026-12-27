import {duration,practice,number,session,score,results,csv} from './engine.mjs'
const $=s=>document.getElementById(s)
let plan=[],response='',rows=[],phase='',start=0,timer,discarded=[]
const bulb=i=>'<li class="'+(i<rows.length?'done':i===rows.length&&phase!=='Sample'?'active':'')+'">'+(i+1)+'</li>'
function bench(name,heading,desc,btn,action){
 phase=name
 $('tag').textContent=phase==='Sample'?'Sample display':phase==='Results'?'Session record':phase==='Recall'?'Enter digits':'Visual recall'
 $('phase').innerHTML=(phase==='Sample'?'Before you start':phase==='Results'?'8 rounds':('Round '+(rows.length+1)+' of 8'))+' <i> / </i><strong>'+name+'</strong>'
 $('lights').innerHTML=Array.from({length:8},(_,i)=>bulb(i)).join('')
 $('method').disabled=phase==='Study'
 $('reset').disabled=phase==='Sample'
 $('desk').innerHTML='<div class="copy"><h2>'+heading+'</h2><p>'+desc+'</p></div>'+(btn?'<div class="socket"><button id="go">'+btn+' <span aria-hidden="true">→</span></button></div>':'')
 if(btn)$('go').onclick=action
}
function display(s,grouped=false){
 $('screen').innerHTML='<div id="digits" class="'+(grouped?'spaced':'even')+'">'+[...s].map(c=>'<span>'+c+'</span>').join('')+'</div>'
}
function reset(){
 clearTimeout(timer)
 rows=[];plan=[];response='';discarded=[]
 $('review').hidden=true;$('review').replaceChildren()
 display(practice,true)
 bench('Sample','Do spaces change what you remember?','Study nine digits, then enter them in order. Eight short rounds compare two ways of spacing them.','Start trial',()=>{plan=session();study()})
 window.scrollTo(0,0)
}
function replaceTrial(){
 if(phase!=='Study')return
 clearTimeout(timer)
 discarded.push(plan[rows.length].digits)
 plan[rows.length].digits=number(new Set([practice,...plan.map(r=>r.digits),...discarded]))
 display('---------')
 bench('Paused','Let’s try a fresh number.','The previous display was interrupted. A new line will use the same spacing.','Resume',study)
}
function study(){
 const t=plan[rows.length]
 bench('Study','Remember the digits in order.','The line stays on screen for four seconds. Wait for the keypad.','','')
 display(t.digits,t.grouped)
 $('screen').insertAdjacentHTML('beforeend','<div class="timer"><b></b></div>')
 start=performance.now()
 timer=setTimeout(recall,duration)
 window.scrollTo(0,0)
 if(document.hidden)replaceTrial()
}
function recall(){
 if(phase!=='Study')return
 const elapsed=Math.round(performance.now()-start)
 if(elapsed>duration+350||document.hidden){replaceTrial();return}
 plan[rows.length].elapsed=elapsed
 response=''
 bench('Recall','What was the number?','Enter a digit in each place. Use ? to skip a position.','Submit',submit)
 $('desk').insertAdjacentHTML('beforeend','<div id="keys" aria-label="Number pad">'+[...'1234567890?','⌫'].map((c,i)=>'<button data-key="'+c+'" id="key'+i+'"'+(c==='?'?' aria-label="Skip position"':c==='⌫'?' aria-label="Backspace"':'')+'>'+c+'</button>').join('')+'</div>')
 $('keys').onclick=e=>{if(e.target.dataset.key)key(e.target.dataset.key)}
 key('')
}
function key(char){
 if(phase!=='Recall')return
 if(char==='⌫')response=response.slice(0,-1)
 else if(response.length<9)response+=char
 display(response.padEnd(9,'_'))
 $('digits').setAttribute('aria-live','polite')
 $('go').disabled=response.length!==9
 $('key11').disabled=!response
}
function submit(){
 if(phase!=='Recall'||response.length!==9)return
 rows.push(score(plan[rows.length],response))
 response=''
 if(rows.length===8){report();return}
 $('screen').innerHTML='<div class="ack">Line '+rows.length+' saved</div>'
 bench('Ready','Take a moment.','Start when you’re ready. See all eight scores at the end.','Next line',study)
 window.scrollTo(0,0)
}
function chart(label,group){
 return '<div class="graph"><span>'+label+'</span>'+group.positions.map((v,i)=>'<div aria-label="Position '+(i+1)+', '+v+' of 4"><b style="height:'+v*25+'%"></b><em>'+v+'</em></div>').join('')+'<strong>'+group.total+'<small>/36</small></strong></div>'
}
function report(){
 const {spaced,even,lead}=results(rows)
 const diff=Math.abs(lead)
 const result=lead===0?'The two layouts tied.':(lead>0?'Groups of three':'Even spacing')+' led by '+diff+' position'+(diff===1?'':'s')+'.'
 $('screen').innerHTML='<div id="chart"><div class="labels"><span>Position</span>'+[...'123456789'].map(x=>'<span>'+x+'</span>').join('')+'<span>Hits</span></div>'+chart('Grouped',spaced)+chart('Even',even)+'</div>'
 bench('Results',result,'Each column counts correct digits at that position, out of four lines. This describes one run. The next may differ.','Save CSV',download)
 $('review').hidden=false
 $('review').innerHTML='<div class="top"><h2>Line by line</h2><button id="again">Run again</button></div>'+
 '<p>Perfect lines out of four &nbsp; · &nbsp; Grouped '+spaced.perfect+' &nbsp; · &nbsp; Even '+even.perfect+'</p>'+
 '<table><thead><tr><th>No.</th><th>Layout</th><th>Shown</th><th>Entered</th><th>Hits</th></tr></thead><tbody>'+
 rows.map(r=>'<tr><td>'+r.round+'</td><td>'+(r.grouped?'Grouped':'Even')+'</td><td>'+r.digits+'</td><td>'+[...r.input].map((c,i)=>r.hits[i]?c:'<mark>'+c+'</mark>').join('')+'</td><td>'+r.total+'/9</td></tr>').join('')+
 '</tbody></table><p>Underlines mark misses. Did the middle digits behave differently from the ends? Practice, fatigue and chance can all change the pattern. See Method for limitations and references.</p><p>Import Shown and Entered (target and response) as text in a spreadsheet to keep any leading zeros.</p>'
 $('again').onclick=reset
 window.scrollTo(0,0)
}
function download(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([csv(rows)],{type:'text/csv'}))
 a.download='interval-session.csv'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function modal(title){
 $('title').textContent=title
 $('modal').showModal()
 $('modal').scrollTop=0
}
$('method').onclick=()=>{$('message').replaceChildren($('notes').content.cloneNode(true));modal('Method')}
$('reset').onclick=()=>{
 if(phase==='Sample')return
 if(phase==='Study')replaceTrial()
 $('message').innerHTML='<p>This clears the session, including completed lines. Downloaded files stay on your device.</p><button id="confirm">Clear session</button>'
 modal('Start over?')
 $('confirm').onclick=()=>{$('modal').close();reset()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)replaceTrial()})
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||$('modal').open||e.repeat)return
 if(e.key==='Enter'&&$('go')&&!['method','reset','again'].includes(document.activeElement.id)){
   e.preventDefault();$('go').click();return
 }
 if(phase!=='Recall')return
 if(/^[0-9?]$/.test(e.key)||e.key==='Backspace'){
  e.preventDefault();key(e.key==='Backspace'?'⌫':e.key)
 }
})
reset()
