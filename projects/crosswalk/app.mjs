import {Intake,proposal,issues} from './agent.mjs'
import {names,sampleCount} from './model.mjs'
import {parse,maxBytes} from './parse.mjs'
import {samples} from './samples.mjs'
const $=id=>document.getElementById(id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(id,label,dark=false)=>'<button id="'+id+'" class="'+(dark?'dark':'')+'">'+label+'</button>'
const book=new Map()
let agent,fileName,active=0,view='source'
function dialog(title,html){
 $('title').textContent=title
 $('inside').innerHTML=html
 $('error').textContent=''
 if(!$('dialog').open)$('dialog').showModal()
 $('dialog').scrollTop=0
}
function attempt(fn){try{fn()}catch(e){$('error').textContent=e.message}}
function alertMsg(s){
 $('alert').hidden=!s
 $('alert').textContent=s
}
function install(name,body,index){
 const input=parse(body)
 agent=new Intake(input,book)
 fileName=name;active=index
 $('examples').value=String(active)
 $('name').textContent=fileName
 $('size').textContent=input.rows.length+' rows · '+input.headers.length+' columns'
 view='source';render();alertMsg('')
}
function replace(callback){
 if(!agent.items.length||!agent.events.some(e=>['Omit row','Edit row'].includes(e.action))){callback();return}
 dialog('Replace this run?','<p>Opening another file discards your corrections and history. Save the decision log first if you want to keep them.</p>'+btn('replace','Discard this run',true))
 $('replace').onclick=()=>{$('dialog').close();callback()}
}
$('open').onclick=()=>$('file').click()
$('file').onchange=async()=>{
 const f=$('file').files[0]
 if(!f)return
 $('file').value=''
 try{
  if(f.size>maxBytes)throw Error('The CSV limit is 256 KiB.')
  const body=await f.text()
  parse(body)
  replace(()=>install(f.name,body,-1))
 }catch(e){alertMsg(e.message+' Current file unchanged.')}
}
$('examples').innerHTML='<option value="-1" disabled>Custom file</option>'+samples.map((s,i)=>'<option value="'+i+'">Sample · '+s.title+'</option>').join('')
$('examples').onchange=()=>{
 const i=+$('examples').value
 $('examples').value=String(active)
 replace(()=>install(samples[i].name,samples[i].body,i))
}
$('run').onclick=()=>{
 if(agent.state==='new'){agent.run();render()}
 else showHistory()
}
$('inside').oninput=()=>{$('error').textContent=''}
$('close').onclick=()=>$('dialog').close()
function download(name,mime,s){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([s],{type:mime}));a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function saveLog(){download('crosswalk-decisions.json','application/json',agent.audit())}
function showHistory(){
 dialog('Decision log','<p>Every recorded action in this tab. The JSON includes the source headers, match scores, row values and edits.</p><div class="history">'+agent.events.map(e=>'<div><b>'+e.step+' · '+e.action+'</b><p>'+esc(typeof e.note==='string'?e.note:JSON.stringify(e.note))+'</p></div>').join('')+'</div>'+btn('saveLog','Save log',true))
 $('saveLog').onclick=saveLog
}
function mapping(){
 const {input,plan,fields}=agent
 const columns=fields||plan.columns
 const rows=names.map((name,i)=>{
  const k=columns[i]
  return '<label>'+name+'<select id="map'+i+'">'+input.headers.map((s,j)=>'<option value="'+j+'" '+(k===j?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label><p id="hint'+i+'" class="hint"></p>'
 }).join('')
 dialog('Confirm the four columns','<p>'+(fields?'Check the evidence before changing assignments.':plan.reason)+' Only selected columns will be exported. Confirmed mappings stay in this tab for files with the same headers.</p>'+rows+'<div class="buttons">'+btn('apply','Confirm fields',true)+'</div>')
 names.forEach((_,i)=>{
  const set=()=>{
    const k=+$('map'+i).value
    const d=plan.profile[k][i]
    $('hint'+i).textContent='Nearest header “'+d.label+'” · '+Math.round(d.fit*100)+'% of sampled nonempty cells fit · Examples '+input.rows.slice(0,2).map(r=>r[k]||'blank').join(', ')
  }
  $('map'+i).onchange=set;set()
 })
 $('apply').onclick=()=>attempt(()=>{
   agent.align(names.map((_,i)=>+$('map'+i).value))
   $('dialog').close();view='source';render()
 })
}
function edit(id,advance=false){
 const r=agent.items.find(x=>x.id===id)
 if(!r)return
 const suggestion=proposal(r.values[2])
 const fields=names.map((name,i)=>'<label>'+name+'<input id="v'+i+'" value="'+esc(r.values[i])+'"></label>').join('')
 const why=r.errors.join(' · ')||(r.omit?'Omitted from export':'Ready for export')
 dialog('Row '+id+' · '+(r.errors.length?'Needs review':'Edit entry'),'<p class="reason">'+esc(why)+'</p>'+fields+
  (suggestion?'<p class="suggest">One dozen contains 12 pieces. '+btn('use','Use '+suggestion+' pieces')+'</p>':'')+
  '<div class="buttons">'+(r.omit?'':btn('drop','Omit row'))+btn('save',r.omit?'Restore row':'Save row',true)+'</div>')
 if(suggestion)$('use').onclick=()=>{$('v2').value=suggestion;$('error').textContent=''}
 const commit=values=>attempt(()=>{
  agent.change(id,values)
  if(view==='review'&&!agent.hold.length)view='ready'
  render()
  if(advance&&agent.hold.length)edit(agent.hold[0].id,true)
  else $('dialog').close()
 })
 $('save').onclick=()=>commit(names.map((_,i)=>$('v'+i).value))
 if(!r.omit)$('drop').onclick=()=>commit(null)
}
const item=(done,title,desc,extra='')=>'<li class="'+done+'"><b>'+title+'</b><p>'+esc(desc)+'</p>'+extra+'</li>'
function timeline(){
 const {input,plan,fields,state,good,hold,dropped,round}=agent
 const sep={',':'Comma',';':'Semicolon','|':'Pipe','\t':'Tab'}[input.sep]
 $('phase').textContent={new:'Standby',map:'Paused',review:'Paused',done:'Ready',empty:'Empty'}[state]
 $('phase').className=state
 const used=fields||plan?.columns
 const saved=agent.events.some(e=>e.action==='Use confirmed mapping')
 const lines=used?'<div id="align">'+names.map((name,i)=>'<div><span>'+esc(input.headers[used[i]])+'</span><em>→</em><span>'+name+'</span></div>').join('')+'</div>'+btn('inspect','Inspect mapping'):''
 $('log').innerHTML=item('ok','Read source',sep+' separator · '+input.rows.length+' records')+
 item(fields?'ok':plan?'warn':'pending','Align fields',!plan?'Classify headers and check value patterns.':fields?saved?'Reused a confirmed mapping.':'Four unique source fields.':plan.reason,lines)+
 item(!fields?'pending':'ok',fields?'Check '+agent.items.length+' rows':'Check rows',fields?good.length+' ready · '+hold.length+' held · '+dropped+' omitted':'Look for missing values and repeated stock.')+
 item(!fields?'pending':hold.length?'warn':'ok',hold.length?'Resolve exceptions':'Prepare export',!fields?'Save reviewed stock and a decision log.':hold.length?hold.length+' rows need your input.':'Pass '+round+' complete. '+good.length+' ready.')
 if(used)$('inspect').onclick=mapping
}
function table(){
 const {input,items,fields,hold,good}=agent
 $('tabs').innerHTML=[['source','Source',null],['ready','Ready',good.length],['review','Review',hold.length]].map(([id,label,n])=>'<button id="'+id+'" aria-pressed="'+(view===id)+'" '+(!fields&&n!==null?'disabled':'')+'>'+label+(n!==null?' <span>'+n+'</span>':'')+'</button>').join('')
 for(const id of ['source','ready','review'])$(id).onclick=()=>{view=id;table()}
 let body=''
 const columns=view==='source'?input.headers:names
 const all=view==='source'?input.rows.map((values,i)=>({id:i+1,values})):view==='ready'?good:hold
 for(const row of all){
  const r=items[row.id-1]
  const pending=r?.errors.length
  const errors=pending?issues(r.values):[]
  const tag=!r?'':r.omit?'Omitted':!pending?'✓ Ready':errors.length?'Check value':r.errors[0].startsWith('Repeat')?'Duplicate':'Conflict'
  const cells=row.values.map((v,i)=>{
   const fld=view==='source'?fields?.indexOf(i):i
   const alert=pending&&fld>=0&&(errors.length===0?fld===0:issues(r.values.map((x,j)=>fld===j?x:['ABC','Item','0','X'][j])).length)
   return '<td data-field="'+esc(columns[i])+'" '+(alert?'class="flag"':'')+'>'+esc(v||'—')+'</td>'
  }).join('')
  body+='<tr data-id="'+row.id+'"><td>'+row.id+'</td>'+cells+(fields?'<td class="outcome"><button class="row '+(pending?'warn':r.omit?'removed':'ok')+'" data-edit="'+row.id+'" aria-label="Row '+row.id+' · '+tag+'">'+tag+'</button></td>':'')+'</tr>'
 }
 $('table').innerHTML=body?'<table><thead><tr><th>#</th>'+columns.map(h=>'<th>'+esc(h)+'</th>').join('')+(fields?'<th>Outcome</th>':'')+'</tr></thead><tbody>'+body+'</tbody></table>':'<p>No rows in this view.</p>'
 $('table').onclick=e=>{if(e.target.dataset.edit)edit(+e.target.dataset.edit)}
}
function render(){
 const {state,good,hold,dropped}=agent
 timeline();table()
 $('run').innerHTML=state==='new'?'<span aria-hidden="true">▶</span> Run agent':'View log'
 $('foot').className='bar '+state
 $('status').textContent={new:'Ready to check '+agent.input.rows.length+' rows.',review:hold.length+' '+(hold.length===1?'row needs':'rows need')+' a decision.',map:'Confirm the source columns.',done:good.length+' ready to export · '+dropped+' omitted',empty:'All rows omitted. Restore a row to export.'}[state]
 $('bottom').innerHTML=state==='new'?btn('format','File requirements'):state==='map'?btn('confirm','Map fields →',true):btn('audit','Save log')+(hold.length?btn('resolve','Review rows →',true):good.length?btn('export','Export CSV ↓',true):'')
 if($('format'))$('format').onclick=method
 if($('confirm'))$('confirm').onclick=mapping
 if($('resolve'))$('resolve').onclick=()=>edit(hold[0].id,true)
 if($('export'))$('export').onclick=()=>download('inventory.csv','text/csv',agent.output())
 if($('audit'))$('audit').onclick=saveLog
}
function method(){
 dialog('How Crosswalk works','<h3>Source file</h3><p>UTF-8 CSV, TSV, semicolon or pipe. Up to 256 KiB, 2,000 records and 4–12 named columns. Include SKU, item, whole units and bin. Quoted fields may contain commas. Extra columns stay out of the export.</p>'+
 '<h3>Agent policy</h3><p>A local nearest-neighbor classifier compares names against '+sampleCount+' labeled examples using weighted words and character fragments. Name similarity counts for 72%, valid values in the first 100 rows for 28%. The planner scores all one-to-one assignments. A narrow lead or weak evidence triggers a pause. Explicitly confirmed mappings stay in this tab until cleared or reloaded.</p>'+
 '<h3>Check before import</h3><p>Inspect field choices before editing. SKU and bin pairs must be unique. Confirm unit conversions, check actual stock, and edit or omit flagged rows. Use Source to see the unaltered file, Ready to see accepted values, or select an outcome to restore a row. Import SKU and bin as text to keep leading zeros.</p>'+
 '<p>Values stay on this device. No automatic inventory updates. A plausible match can be wrong. Verify assignments before using the CSV. Decision logs include row data.</p>'+btn('forget','Clear saved mappings ('+book.size+')'))
 $('forget').onclick=()=>{book.clear();$('forget').textContent='Mappings cleared'}
}
$('method').onclick=method
install(samples[0].name,samples[0].body,0)
