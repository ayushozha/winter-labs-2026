import {demo,solve,rank,toCsv} from './model.mjs'

const $=id=>document.getElementById(id)
const colors=['var(--lavender)','var(--blue)','var(--lime)']
const icons=['bird','sky','plant']
const ordinals=['first','second','third']
let data=demo(),result,draft,kind

function node(tag,cls='',text=''){
  const item=document.createElement(tag)
  item.className=cls
  item.textContent=text
  return item
}
function picture(i){
  const uri='http://www.w3.org/2000/svg'
  const icon=document.createElementNS(uri,'svg')
  const ref=document.createElementNS(uri,'use')
  ref.setAttribute('href','#'+icons[i])
  icon.setAttribute('aria-hidden','true')
  icon.append(ref)
  return icon
}
function render(){
  const {draw,rooms,people}=data
  const n=people.length
  $('draw').textContent='Draw '+String(draw).padStart(2,'0')
  $('board').hidden=!result.ok
  $('empty').hidden=result.ok
  $('reason').textContent=result.reason||''
  $('result').firstElementChild.style.display=result.ok?'':'none'
  $('score').textContent=result.ok?result.first+' of '+n+' first choices':n+' student'+(n===1?'':'s')
  $('filled').textContent=result.ok?2*n+' seats filled':'Unscheduled'
  for(const id of ['passes','csv','shuffle'])$(id).disabled=!result.ok
  $('tickets').replaceChildren()
  $('printable').replaceChildren()
  $('cards').replaceChildren()
  for(const el of document.querySelectorAll('.key'))el.hidden=!result.ok
  if(!result.ok)return
  $('other').hidden=result.first+result.second===2*n
  rooms.forEach((room,j)=>{
    const row=node('section','ticket')
    row.style.setProperty('--shade',colors[j])
    const stub=node('div','stub')
    const desc=node('div')
    desc.append(node('h3','',room.name),node('p','',room.seats+' seat'+(room.seats===1?'':'s')+' per round'))
    stub.append(picture(j),desc)
    row.append(stub)
    for(let r=0;r<2;r++){
      const column=node('div','column'),ul=node('ul')
      const label='Round '+(r+1)
      ul.setAttribute('aria-label',room.name+' · '+label)
      people.forEach((p,i)=>{
        if(result.assignments[i][r]!==j)return
        const level=rank(p,j)
        const item=node('li','entry')
        const mark=node('span','mark '+['top','middle','last'][level-1])
        const meaning=ordinals[level-1]+' choice'
        mark.setAttribute('role','img')
        mark.setAttribute('aria-label',meaning)
        item.title=p.name+' · '+meaning
        item.append(mark,node('span','',p.name))
        ul.append(item)
      })
      if(!ul.childElementCount)ul.append(node('li','vacant','Open'))
      column.append(node('span','slot',label),ul)
      row.append(column)
    }
    $('tickets').append(row)
  })
  people.forEach((p,i)=>{
    const pass=node('article','pass')
    const h=node('div','passName',p.name)
    h.append(node('small','',$('draw').textContent))
    pass.append(h)
    result.assignments[i].forEach((j,r)=>{
      const line=node('p','',rooms[j].name)
      line.prepend(node('span','','Round '+(r+1)))
      pass.append(line)
    })
    $('printable').append(pass.cloneNode(true))
    $('cards').append(pass)
  })
}
function update(proposed){
  const answer=solve(proposed)
  data=proposed
  result=answer
  render()
}
function field(parent,index,key,label){
  const object=draft[kind][index]
  const container=node('label')
  const simple=['name','seats'].includes(key)
  const el=node(simple?'input':'select')
  el.id=key+'-'+index
  el.setAttribute('aria-label',label+' '+(index+1))
  if(simple){
    if(key==='name'){
      el.maxLength=16
      el.autocomplete='off'
      el.spellcheck=false
    }else{
      el.type='number'
      el.min=1;el.max=12
    }
    el.required=true
  }else{
    if(key==='block')el.add(new Option('None','-1'))
    for(let r=0;r<(key==='block'?2:1);r++){
      draft.rooms.forEach((room,j)=>{
        const name=key==='block'?'R'+(r+1)+' · '+room.name:room.name
        el.add(new Option(name,String(r*3+j)))
      })
    }
  }
  el.value=object[key]
  el.oninput=()=>{
    const old=object[key]
    object[key]=key==='name'?el.value:Number(el.value)
    if(key==='first'||key==='second'){
      const other=key==='first'?'second':'first'
      if(object[other]===object[key]){
        object[other]=old
        $(other+'-'+index).value=old
      }
    }
    $('errors').textContent=''
  }
  container.append(node('span','',label),el)
  parent.append(container)
}
function fields(){
  $('fields').replaceChildren()
  const rooms=kind==='rooms'
  $('add').hidden=rooms
  $('add').disabled=draft.people.length>=12
  draft[kind].forEach((item,i)=>{
    const row=node('div','formrow'+(rooms?' roomrow':''))
    if(rooms){
      const swatch=node('span','swatch')
      swatch.style.setProperty('--shade',colors[i])
      row.append(swatch)
      field(row,i,'name','Workshop')
      field(row,i,'seats','Seats per round')
    }else{
      field(row,i,'name','Alias')
      field(row,i,'first','First choice')
      field(row,i,'second','Second choice')
      field(row,i,'block','Blocked slot')
      const remove=node('button','remove','×')
      remove.id='remove-'+i
      remove.type='button'
      remove.setAttribute('aria-label','Remove student '+(i+1))
      remove.disabled=draft.people.length===1
      remove.onclick=()=>{
        draft.people.splice(i,1)
        $('errors').textContent=''
        fields()
        $('name-'+Math.min(i,draft.people.length-1)).focus()
      }
      row.append(remove)
    }
    $('fields').append(row)
  })
}
function edit(next){
  kind=next
  draft=structuredClone(data)
  const rooms=kind==='rooms'
  $('editorTitle').textContent=rooms?'Edit workshops':'Edit requests'
  $('hint').textContent=rooms?
    'Each workshop runs twice. Use 1 to 12 seats per round. Renaming keeps existing requests.':
    'Use short aliases for up to 12 students. Picking the same workshop swaps the two preferences. A blocked slot is always avoided.'
  $('errors').textContent=''
  fields()
  $('edit').showModal()
  $('edit').scrollTop=0
}
$('add').onclick=()=>{
  if(draft.people.length>=12)return
  const id=draft.people.length
  draft.people.push({name:'',first:0,second:1,block:-1})
  fields()
  $('name-'+id).focus()
}
$('form').onsubmit=e=>{
  e.preventDefault()
  draft[kind].forEach(r=>{r.name=r.name.trim()})
  try {
    update(draft)
    $('edit').close()
  }catch(err){
    $('errors').textContent=err.message
    $('errors').scrollIntoView({block:'nearest'})
  }
}
$('workshops').onclick=$('change').onclick=()=>edit('rooms')
$('requests').onclick=()=>edit('people')
$('help').onclick=()=>$('guide').showModal()
$('passes').onclick=()=>$('preview').showModal()
$('print').onclick=()=>{
  $('preview').close()
  window.print()
}
for(const b of document.querySelectorAll('.quit'))b.onclick=()=>b.closest('dialog').close()
$('reset').onclick=()=>update(demo())
$('shuffle').onclick=()=>update({...data,draw:data.draw%9999+1})
$('csv').onclick=()=>{
  const file=node('a')
  file.download='fair-circuit-'+data.draw+'.csv'
  file.href=URL.createObjectURL(new Blob([toCsv(data)],{type:'text/csv;charset=utf-8'}))
  file.click()
  setTimeout(()=>URL.revokeObjectURL(file.href),1000)
}
update(data)
