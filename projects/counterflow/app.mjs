import {verify,fields,first,last,profile,sequence,compare,profileData,rankingData} from './model.mjs'
const el=id=>document.getElementById(id)
const visible=(id,on)=>el(id).hidden=!on
const put=(id,value)=>el(id).textContent=value
const format=(n,d=2)=>n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})
const signed=(value,d=2)=>(value>=0?'+':'−')+format(Math.abs(value),d)
const age={child:'Ages 0–14',older:'Ages 65+',both:'Combined'}
const keys=Object.keys(age)
const colors={child:'#006c63',older:'#c73619',both:'#292a29'}
const active=(selector,f)=>document.querySelectorAll(selector).forEach(f)
let data,item,tab='profile',raw=false,from=2000,to=2025,band=2,minimum=1e6,focus=2013
let report,points,chart,xAxis,magnitude
function formatValue(v,signedValue=false){
 const n=raw?v/magnitude:v
 return signedValue?signed(n):format(n)
}
function adjustedUnit(){
 if(!raw)return 'Per 100 people aged 15–64'
 if(magnitude===1e6)return 'People in millions'
 if(magnitude===1000)return 'People in thousands'
 return 'People'
}
function profileHeadline(r){
 const direction=r.both>0?'rose':'fell'
 if(raw){
  const verb=r.both>0?'more':'fewer'
  return format(Math.abs(r.both),0)+' '+verb+' people across the two groups. The 15–64 population changed by '+signed(r.b.working-r.a.working,0)+'.'
 }
 const firstHalf=Math.abs(r.both)<.005?'The combined ratio barely changed.':'The combined ratio '+direction+' by '+format(Math.abs(r.both))+' per 100 people aged 15–64.'
 if(r.reversal)return firstHalf+' The two groups traded places.'
 if(r.offset>0)return firstHalf+' The age groups moved in opposite directions.'
 return firstHalf+' The two ratios did not offset one another.'
}
function updateProfile(){
 report=profile(item,from,to,raw)
 points=sequence(item,from,to,raw)
 const largest=Math.max(...points.map(x=>x.both))
 magnitude=raw?(largest>=1e6?1e6:largest>=1000?1000:1):1
 put('title',item.name+'’s changing age mix')
 put('summary',profileHeadline(report))
 put('scale',adjustedUnit())
 put('caption',adjustedUnit())
 const table=el('change')
 table.tHead.innerHTML='<tr><th>Group</th><th>'+from+'</th><th>'+to+'</th><th>Change</th></tr>'
 table.tBodies[0].innerHTML=keys.map(k=>'<tr class="'+k+'"><th scope="row">'+age[k]+'</th><td>'+formatValue(report.a[k])+'</td><td>'+formatValue(report.b[k])+'</td><td>'+formatValue(report[k],true)+'</td></tr>').join('')
 const unit=raw?(magnitude===1e6?' million people':magnitude===1000?' thousand people':' people'):' per 100 people aged 15–64'
 const offset=report.offset
 put('number',formatValue(offset))
 put('meaning',offset===0?'Neither group offset a change in the other.':'The two groups moved in opposite directions. Their changes canceled out by '+(formatValue(offset)==='0.00'?'less than 0.005':formatValue(offset))+unit+'.')
 put('caveat',to>=2024?'Shaded years include projections.':'Series ends before the projection period.')
 const slider=el('cursor')
 slider.min=from;slider.max=to
 slider.value=focus=Math.min(to,Math.max(from,focus))
 active('[data-scale]',node=>node.setAttribute('aria-pressed',String((node.dataset.scale==='count')===raw)))
 plot()
}
function plot(){
 if(tab!=='profile'||!points)return
 const svg=el('chart'),w=svg.clientWidth,h=svg.clientHeight
 if(w<100||h<100)return
 const compact=w<510
 const cap=Math.max(...points.map(p=>p.both))/magnitude
 const tickBasis=cap/5
 const power=10**Math.floor(Math.log10(tickBasis))
 const step=[1,1.5,2,2.5,3,4,5,6,8,10].map(a=>a*power).find(n=>n>=tickBasis)||power*10
 const max=step*5
 const dp=step<.1?3:step<1?2:step%1?1:0
 const margin=(compact?12:17)+format(max,dp).length*(compact?7.3:10)
 const right=w-(compact?19:31),base=h-(compact?29:34),top=14
 const dx=(right-margin)/(to-from)
 const x=year=>margin+(year-from)*dx
 const y=v=>base-(base-top)*v/(max*magnitude)
 const size=compact?11:Math.min(16,12+w/215)
 const stroke=(x1,y1,x2,y2,c,other='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" '+other+'/>'
 const text=(v,tx,ty,align='middle')=>'<text x="'+tx+'" y="'+ty+'" font-size="'+size+'" fill="#292a29" text-anchor="'+align+'">'+v+'</text>'
 let s=''
 if(to>=2024) {
   const start=Math.max(x(2023.5),margin)
   s+='<rect x="'+start+'" y="'+top+'" height="'+(base-top)+'" width="'+(right-start)+'" fill="#f4e9cc"/>'
 }
 for(let i=0;i<=5;i++){
   const yy=base-(base-top)*i/5
   s+=stroke(margin,yy,right,yy,i?'#939385':'#292a29',i?'stroke-dasharray="2 4"':'')
   s+=text(format(step*i,dp),margin-9,yy+size*.33,'end')
 }
 const skip=Math.max(1,Math.ceil((compact?43:62)/dx))
 for(const p of points){
   if(p.year===from||p.year===to||((p.year-from)%skip===0&&p.year<=to-skip)){
     s+=text(p.year,x(p.year),base+size+9)
     s+=stroke(x(p.year),base,x(p.year),base+5,'#292a29')
   }
 }
 for(const key of keys){
   const color=colors[key]
   s+='<polyline class="'+key+'" stroke="'+color+'" stroke-width="'+(compact?2.45:key==='both'?3.1:4.1)+'" '+(key==='both'?'stroke-dasharray="10 7"':'')+' fill="none" points="'+points.map(p=>x(p.year)+','+y(p[key])).join(' ')+'"/>'
   for(const p of [points[0],points.at(-1)]){
      const r=compact?3.6:5
      s+=key==='older'?'<rect x="'+(x(p.year)-r)+'" y="'+(y(p[key])-r)+'" width="'+(2*r)+'" height="'+(2*r)+'" fill="'+color+'"/>':'<circle cx="'+x(p.year)+'" cy="'+y(p[key])+'" r="'+r+'" fill="'+color+'"/>'
   }
 }
 s+='<g id="inspection"></g>'
 svg.setAttribute('viewBox','0 0 '+w+' '+h)
 svg.innerHTML=s
 svg.setAttribute('aria-label',item.name+', '+from+' to '+to+'. '+adjustedUnit()+'. '+el('summary').textContent)
 Object.assign(el('cursor').style,{left:margin-7+'px',top:'0',height:base+'px',width:right-margin+14+'px'})
 xAxis={x,y,top,base,margin,right,compact}
 inspect()
}
function inspect(){
 if(tab!=='profile'||!xAxis)return
 const p=points[focus-from],{x,y,base,top,compact}=xAxis
 const xx=x(focus)
 let s='<line x1="'+xx+'" y1="'+top+'" x2="'+xx+'" y2="'+base+'" stroke="#494d46" stroke-width="1.4"/>'
 const r=compact?5:7
 for(const key of keys){
   const yy=y(p[key])
   const fill=' fill="'+colors[key]+'" stroke="#fffaf0" stroke-width="1.5"'
   s+=key==='older'?'<rect x="'+(xx-r)+'" y="'+(yy-r)+'" width="'+2*r+'" height="'+2*r+'" '+fill+'/>':'<circle cx="'+xx+'" cy="'+yy+'" r="'+r+'" '+fill+'/>'
 }
 el('inspection').innerHTML=s
 el('reading').innerHTML='<strong>'+focus+(focus>=2024?'*':'')+'</strong>'+keys.map(k=>'<span class="'+k+'">'+age[k]+' <b>'+formatValue(p[k])+'</b></span>').join('')
 el('cursor').value=focus
 el('cursor').setAttribute('aria-valuetext',el('reading').innerText.replace(/\s+/g,' ')+' · '+adjustedUnit())
}
function comparison(){
 chart=compare(data,from,to,band,minimum)
 const {eligible,close,shifts}=chart
 put('title','Little net change, different age mixes')
 put('summary','Compare changes per 100 people aged 15–64. Each economy counts once.')
 put('count',close.length+' of '+eligible.length+' economies '+(close.length===1?'falls':'fall')+' within ±'+band)
 put('scope',shifts.length+' had a child ratio fall by at least five and an older ratio rise by at least five.'+(minimum?' Both years must meet the population floor.':' All population sizes qualify.'))
 put('caveat',to>=2024?'2024–25 include projections.':'Series ends before the projection period.')
 const body=el('ranking').tBodies[0]
 body.replaceChildren()
 for(const r of close){
   const tr=body.insertRow()
   tr.classList.toggle('match',shifts.includes(r))
   const th=document.createElement('th'),btn=document.createElement('button')
   th.scope='row'
   btn.dataset.code=r.row.id
   btn.textContent=r.row.name
   btn.onclick=()=>{item=r.row;raw=false;focus=to;activate('profile');el('economy').focus()}
   th.append(btn)
   tr.append(th)
   for(const key of [...keys,'offset']){
     const cell=tr.insertCell()
     cell.className=key
     cell.textContent=key==='offset'?format(r[key]):signed(r[key])
   }
 }
 visible('empty',!close.length)
 visible('ranking',!!close.length)
}
function render(){
 put('years',from+'–'+to)
 put('message','')
 el('economy').value=item.id;el('from').value=from;el('to').value=to;el('floor').value=minimum;el('band').value=band
 for(const opt of el('to').options)opt.disabled=+opt.value<=from
 for(const opt of el('from').options)opt.disabled=+opt.value>=to
 if(tab==='profile')updateProfile()
 if(tab==='compare')comparison()
 if(tab==='guide'){
   put('title','Methods and sources')
   put('summary','The study compares age groups at two dates and checks the years between them.')
   put('years','1995–2025')
   put('caveat','2024–25 include projections.')
 }
}
function activate(next){
 tab=next
 active('[data-tab]',node=>{
   if(node.dataset.tab===next)node.setAttribute('aria-current','page')
   else node.removeAttribute('aria-current')
 })
 for(const name of ['profile','compare','guide'])visible(name,name===tab)
 visible('controls',tab!=='guide')
 visible('locale',tab==='profile')
 visible('units',tab==='profile')
 visible('criteria',tab==='compare')
 visible('export',tab!=='guide')
 render()
 window.scrollTo(0,0)
}
function download(){
 const inProfile=tab==='profile'
 const values=inProfile?profileData(item,from,to):rankingData(chart,band,minimum)
 const source=new Blob([values.map(row=>row.join(',')).join('\r\n')+'\r\n'],{type:'text/csv;charset=UTF-8'})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(source)
 a.download='counterflow-'+(inProfile?item.id:'comparison')+'-'+from+'-'+to+'.csv'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 put('message',(values.length-1)+' rows exported')
}
async function init(){
 const response=await fetch('data/ages.json')
 if(!response.ok)throw Error('No file')
 data=verify(await response.json()).slice().sort((a,b)=>a.name.localeCompare(b.name,'en'))
 item=data.find(x=>x.id==='THA')
 data.forEach(d=>el('economy').add(new Option(d.name,d.id)))
 for(let year=first;year<=last;year++){
   if(year<last)el('from').add(new Option(year,year))
   if(year>first)el('to').add(new Option(year,year))
 }
 for(const [i,code] of fields.entries()){
   const a=document.createElement('a'),li=document.createElement('li')
   a.href='https://data.worldbank.org/indicator/'+code
   a.textContent=['Ages 0–14','Ages 15–64','Ages 65+','Total population'][i]+' · '+code
   li.append(a);el('series').append(li)
 }
 active('[data-tab]',node=>node.onclick=()=>activate(node.dataset.tab))
 active('[data-scale]',node=>node.onclick=()=>{raw=node.dataset.scale==='count';render()})
 el('economy').onchange=e=>{item=data.find(row=>row.id===e.target.value);render()}
 el('from').onchange=e=>{from=+e.target.value;render()}
 el('to').onchange=e=>{to=+e.target.value;render()}
 el('floor').onchange=e=>{minimum=+e.target.value;render()}
 el('band').onchange=e=>{band=+e.target.value;render()}
 el('export').onclick=download
 el('export').disabled=false
 el('seeOthers').onclick=()=>{activate('compare');el('compareTab').focus()}
 el('reset').onclick=()=>{from=2000;to=2025;band=2;minimum=1e6;focus=2013;activate('compare');el('compareTab').focus()}
 const slider=el('cursor')
 slider.oninput=()=>{focus=Number(slider.value);inspect()}
 let pressed=false
 const scrub=e=>{
   if(e.pointerType==='touch'&&!pressed)return
   const pos=(e.clientX-el('chart').getBoundingClientRect().left-xAxis.margin)/(xAxis.right-xAxis.margin)
   focus=Math.min(to,Math.max(from,from+Math.round(pos*(to-from))))
   inspect()
 }
 slider.onpointerdown=e=>{
   e.preventDefault()
   slider.focus({preventScroll:true})
   slider.setPointerCapture(e.pointerId)
   pressed=true
   scrub(e)
 }
 slider.onpointermove=scrub
 slider.onpointerup=slider.onpointercancel=()=>pressed=false
 visible('loading',false)
 visible('research',true)
 new ResizeObserver(plot).observe(el('plot'))
 activate('profile')
}
init().catch(()=>{
 visible('research',false)
 visible('loading',true)
 put('loading','The age data is missing or inconsistent. Check the bundled file and reload.')
 active('header button',b=>b.disabled=true)
})
