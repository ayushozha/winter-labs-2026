import {names,labels,scale,pp,pct,value,bin,id,neighbor,worst,csv} from './survey.mjs'
const $=id=>document.getElementById(id)
const colors=['#cfe9b4','#96cf8b','#378372','#1c5148','#d76630']
const num=x=>x.toLocaleString('en-US')
const leaves=['#cbe1ad','#8dc78b','#459e75','#22674e','#0f3728']
const tints=layer=>layer==='avg'?colors:leaves
let budget=5,model=3,layer='avg',selected=0,study,cells,tiles
const current=()=>cells[selected]
const location=r=>[Math.round(260+(r.x-23)*11),Math.round(219+(21.5-r.y)*11)]
const ns='http://www.w3.org/2000/svg'
function shape(name,attrs,parent=$('map')){
  const node=document.createElementNS(ns,name)
  for(const k in attrs)node.setAttribute(k,attrs[k])
  parent.appendChild(node)
  return node
}
function inspect(i){
  selected=i
  const r=current(),v=r.runs[budget],pos=location(r)
  $('cursor').setAttribute('transform','translate('+pos.join(' ')+')')
  $('cell').textContent='Square '+id(r)
  $('zone').textContent='Band '+r.fold+' / '+num(r.n)+' trees'
  $('detail').textContent=r.genera+' genera · '+r.center[1].toFixed(4)+'° N, '+(-r.center[0]).toFixed(4)+'° W'
  $('values').innerHTML=[['Draw 1 estimate',pct(v.first[model])],['Inventory',pct(r.truth)],['Avg. error',pp(v.avg[model])+' pp']].map(([name,stat])=>'<div>'+name+'<strong>'+stat+'</strong></div>').join('')
  $('draws').textContent=r.draws.slice(0,budget).join(' · ')
  $('note').textContent='In the full square, '+r.top[0][0]+' is the most common genus ('+r.top[0][1]+' records). Estimates vary by '+pp(v.spread[model])+' points across draws, measured as one standard deviation.'
}
function paint(){
  $('many').textContent=({5:'five',10:'ten',15:'fifteen'})[budget]
  $('model').disabled=layer==='truth'
  for(const [group,v] of [['budget',budget],['layer',layer]]){
    for(const btn of $(group).querySelectorAll('button'))btn.setAttribute('aria-pressed',String(btn.value)===String(v))
  }
  const shades=tints(layer)
  tiles.forEach((r,i)=>{
    const v=value(cells[i],budget,model,layer)
    r.setAttribute('fill',shades[bin(v,layer)])
  })
  const cuts=[0,...scale(layer)]
  $('key').innerHTML=cuts.map((n,i)=>'<span><b style="background:'+shades[i]+'"></b>'+n+(cuts[i+1]?'–&lt;'+cuts[i+1]:'+')+'</span>').join('')
  $('units').textContent=labels[layer]
  const m=study.metrics[budget]
  for(let i=0;i<names.length;i++){
    const row=$('bars').children[i]
    row.classList.toggle('active',i===model)
    row.querySelector('i').style.setProperty('--w',Math.min(100,m.mae[i]*1000)+'%')
    row.querySelector('output').textContent=pp(m.mae[i])
  }
  $('finding').innerHTML='With '+names[model].toLowerCase()+', <strong>'+pct(m.large[model])+'</strong> of estimates miss by at least 10 points.'
  $('bandCaption').textContent=budget+' records per cell · mean error in percentage points'
  $('bandRows').innerHTML=m.bands.map((row,i)=>'<tr><th scope="row">'+['1 West','2','3','4','5 East'][i]+'</th>'+row.map(x=>'<td>'+pp(x)+'</td>').join('')+'</tr>').join('')
  $('tip').hidden=true
  inspect(selected)
}
function mount(){
  cells=study.cells
  const a=study.audit
  selected=Math.max(0,cells.findIndex(r=>r.x===21&&r.y===24))
  tiles=cells.map((r,i)=>{
    const [x,y]=location(r)
    return shape('rect',{x:x-5,y:y-5,width:10,height:10,rx:1.7,class:'tile','data-idx':i})
  })
  const g=shape('g',{id:'cursor','pointer-events':'none',fill:'none'})
  shape('circle',{r:12,stroke:'#fff','stroke-width':6},g)
  shape('circle',{r:12,stroke:'#0b251f','stroke-width':3},g)
  shape('path',{d:'M-19 0h6M13 0h6M0 -19v6M0 13v6',stroke:'#0b251f','stroke-width':2},g)
  $('bars').innerHTML=names.map(n=>'<li><span>'+n+'</span><b><i></i></b><output></output></li>').join('')
  $('readout').textContent=num(a.retained)+' records · '+num(a.cells)+' squares · '+study.repeats+' simulated surveys per square'
  $('exclusions').textContent='The source has '+num(a.rows)+' distinct IDs. In order, we removed '+num(a.missingLocation)+' records without coordinates, '+num(a.noGenus)+' without a usable genus, and '+num(a.sparseSites)+' in '+a.sparseCells+' squares below 25 records. Dates on the source rows range from '+study.dates.join(' to ')+'.'
  $('explorer').hidden=false
  $('status').hidden=true
  $('export').disabled=false
  $('review').disabled=false
  new ResizeObserver(()=>{
    const {width,height}=$('map').getBoundingClientRect()
    $('map').parentElement.style.setProperty('--bar',55*Math.min(width/520,height/439)+'px')
  }).observe($('map'))
  $('map').addEventListener('click',e=>{
    if(e.target.classList.contains('tile')){inspect(Number(e.target.dataset.idx));$('tip').hidden=true}
  })
  $('map').addEventListener('pointermove',e=>{
    const tip=$('tip')
    if(!e.target.classList.contains('tile')||e.pointerType==='touch'){tip.hidden=true;return}
    const c=cells[e.target.dataset.idx],v=value(c,budget,model,layer)
    tip.textContent=id(c)+' · '+(layer==='avg'?pp(v)+' pp':pct(v))
    tip.hidden=false
    const b=tip.parentElement.getBoundingClientRect()
    tip.style.left=Math.min(e.clientX-b.left+12,b.width-tip.offsetWidth-5)+'px'
    tip.style.top=Math.max(0,e.clientY-b.top-43)+'px'
  })
  $('map').addEventListener('pointerleave',()=>$('tip').hidden=true)
  $('map').addEventListener('keydown',e=>{
    const dir=({ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]})[e.key]
    if(!dir)return
    e.preventDefault()
    inspect(neighbor(cells,selected,...dir))
  })
  $('next').onclick=()=>inspect((selected+1)%cells.length)
  $('prev').onclick=()=>inspect((selected+cells.length-1)%cells.length)
  $('review').onclick=()=>{
    selected=worst(cells,budget,model)
    layer='avg'
    paint()
    if($('explorer').getBoundingClientRect().top<0)$('explorer').scrollIntoView({block:'start'})
  }
  $('model').onchange=e=>{model=Number(e.target.value);paint()}
  for(const btn of $('budget').children)btn.onclick=()=>{budget=Number(btn.value);paint()}
  for(const btn of $('layer').children)btn.onclick=()=>{layer=btn.value;paint()}
  $('export').onclick=()=>{
    const file=new Blob([csv(cells,budget,model)],{type:'text/csv;charset=utf-8'})
    const a=document.createElement('a')
    a.href=URL.createObjectURL(file)
    a.download='grovefold-'+budget+'-'+study.methods[model]+'.csv'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
  paint()
}
try{
  const r=await fetch('./results.json')
  if(!r.ok)throw Error('Could not load the survey')
  study=await r.json()
  mount()
}catch(e){
  $('status').textContent='The inventory could not be opened. Check your connection and reload this page.'
  console.error(e)
}
