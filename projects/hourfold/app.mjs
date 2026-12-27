import {utc,parse,resolve,offset,decision} from './clock.mjs'
const el=id=>document.getElementById(id)
const txt=(id,v)=>el(id).textContent=v
const make=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text})
const buttons=(parent,value)=>[...el(parent).querySelectorAll('button')].forEach(b=>b.setAttribute('aria-pressed',String(b.id===value)))
const read=async name=>{
 const r=await fetch('data/'+name+'.json')
 if(!r.ok)throw Error('Unable to open the local time data. Reload to try again.')
 return r.json()
}
let db,library,state,selected=null
function save(name,bytes,type='application/json'){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([bytes],{type}));a.download=name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function setFields(zone,stamp){
 el('zone').value=zone
 el('date').value=stamp.slice(0,10)
 el('time').value=stamp.slice(11)
 inspect()
}
function result(index){
 selected=index
 el('save').disabled=index===null
 if(index===null){
  txt('note',state.kind==='gap'?'This reading has no UTC instant to save.':'Choose earlier or later before saving.')
 }else{
  txt('note','Selected '+state.candidates[index].instant.replace('T',' ').replace('Z',' UTC')+' · Download as JSON')
 }
}
function dateText(iso){
 return iso.slice(0,10)+' · '+iso.slice(11,16)
}
function inspect(){
 try{
  const wall=el('date').value+'T'+el('time').value
  state=resolve(db,el('zone').value,wall)
  const {kind,candidates,gap,zone}=state,n=parse(wall)
  txt('error','')
  txt('kind','01 / '+({fold:'Repeated time',unique:'Unique time',gap:'Skipped time'})[kind])
  txt('heading',({fold:'One time, two instants.',unique:'One time, one instant.',gap:'This time never occurs.'})[kind])
  el('analysis').hidden=false
  el('graphic').className=kind
  const step=kind==='fold'&&candidates[0].offsetMinutes-candidates[1].offsetMinutes===30?15:30
  const labels=[-2,-1,0,1,2].map(i=>make('span',utc(n+step*i).slice(11,16)))
  el('ruler').replaceChildren(...labels)
  el('ends').replaceChildren()
  const rows=el('choices')
  rows.querySelectorAll('label').forEach(e=>e.remove())
  rows.hidden=kind==='gap'
  el('gap').hidden=!rows.hidden
  for(const [i,{instant,offsetMinutes}] of candidates.entries()){
   const end=make('div',''),when=instant.slice(11,16)
   end.append(make('strong',when),make('span','UTC'))
   el('ends').append(end)
   const row=make('label','')
   const radio=Object.assign(make('input',''),{type:'radio',name:'instant',id:'time'+i,value:String(i),checked:kind==='unique'})
   const caption=kind==='unique'?'Only match':i===0?'Earlier':'Later'
   row.append(radio,make('strong',caption),make('span',offset(offsetMinutes)),make('small',dateText(instant)+' UTC'))
   radio.onchange=()=>result(i)
   rows.append(row)
  }
  let brief='Exact match',info='Only one instant maps back to this local time.'
  if(kind==='gap'){
   brief=gap.minutes+' minutes skipped'
   info='No UTC instant maps back to this local reading.'
   txt('missing','No matching instant')
   txt('range','The clock skips '+dateText(gap.from)+' through the minute before '+dateText(gap.until)+'.')
   el('jump').onclick=()=>setFields(zone,gap.until)
  }
  if(kind==='fold'){
   brief=(candidates[0].offsetMinutes-candidates[1].offsetMinutes)+' minutes apart'
   info='The clock moves back. The same local reading occurs twice.'
  }
  txt('brief',brief);txt('distance',info)
  buttons('presets',db.examples.find(e=>zone===e[1]&&wall===e[2])?.[0])
  result(kind==='unique'?0:null)
 }catch(e){clear();txt('error',e.message)}
}
function clear(){
 state=null;selected=null
 el('save').disabled=true
 txt('error','')
 txt('heading','Check a local time.')
 txt('kind','01 / Awaiting input')
 txt('brief','New reading')
 txt('distance','Inspect the new time to see possible instants.')
 txt('note','Inspect the new time before saving.')
 el('analysis').hidden=true
 buttons('presets','')
}
function tab(pack){
 el('pack').hidden=!pack;el('inspector').hidden=pack
 el('packTab').setAttribute('aria-pressed',String(pack))
 el('clockTab').setAttribute('aria-pressed',String(!pack))
 window.scrollTo(0,0)
}
function topic(v){
 const [id,query,title,rule,sample,note,ref]=v
 txt('topicLabel','Guide '+String(library.guides.indexOf(v)+1).padStart(2,'0')+' / 08')
 txt('topic',title);txt('rule',rule);txt('example',sample);txt('caution',note)
 el('reference').href=ref
 buttons('topics','topic-'+id)
 el('card').hidden=false
}
function topics(choose=null){
 const q=el('search').value.trim().toLowerCase()
 const hits=library.guides.filter(v=>v.slice(1,6).join(' ').toLowerCase().includes(q))
 const list=el('topics')
 list.replaceChildren()
 for(const v of hits){
  const button=make('button',v[1][0].toUpperCase()+v[1].slice(1))
  button.id='topic-'+v[0]
  button.onclick=()=>topic(v)
  list.append(button)
 }
 if(hits.length)topic(hits.find(v=>v[0]===choose)||hits[0])
 else{list.append(make('p','No match. Try “offset” or “gap”.'));el('card').hidden=true}
}
function showProof(mode){
 const data=JSON.stringify(library[mode],null,2)
 txt('proofTitle',mode==='verify'?'Receipt verification':'Citation')
 txt('proofNote','Saved output from knolo receipt '+mode+' · CLI 6.2.11')
 txt('output',data)
 el('saveProof').onclick=()=>save('hourfold-'+mode+'.json',data+'\n')
 el('proof').showModal()
}
try{
 ;[db,library]=await Promise.all([read('clock'),read('proofs')])
 txt('iana',db.iana)
 for(const key of Object.keys(db.zones))el('zone').add(new Option(key,key))
 const labels=['New York · fall','New York · spring','Lord Howe Island','Apia · skipped day','Kathmandu','Dublin','Chatham Islands','Auckland']
 db.examples.forEach(([id,zone,stamp],i)=>{
  const b=make('button',labels[i]);b.id=id;b.append(make('span','→'))
  b.onclick=()=>{setFields(zone,stamp);window.scrollTo(0,0)}
  el('presets').append(b)
 })
 el('inputs').onsubmit=e=>{e.preventDefault();inspect()}
 el('inputs').oninput=clear
 el('save').onclick=()=>{
  if(!state||selected===null)return
  save('hourfold-'+state.wall.replace(':','')+'.json',JSON.stringify(decision(state,selected),null,2)+'\n')
 }
 el('guideLink').onclick=()=>{
  el('search').value=''
  const id=state?.gap?.minutes===1440?'apia':state?.zone==='Australia/Lord_Howe'?'lord-howe':state?.kind==='fold'?'fall-fold':state?.kind==='gap'?'spring-gap':'validity'
  topics(id);tab(true)
 }
 el('clockTab').onclick=()=>tab(false)
 el('packTab').onclick=()=>tab(true)
 el('search').oninput=()=>topics()
 txt('question',JSON.stringify(library.queries[0].query))
 el('verify').onclick=()=>showProof('verify')
 el('cite').onclick=()=>showProof('cite')
 el('close').onclick=()=>el('proof').close()
 topics()
 setFields(db.examples[0][1],db.examples[0][2])
}catch(e){txt('error',e.message);txt('note','Load failed. Reload to try again.')}
