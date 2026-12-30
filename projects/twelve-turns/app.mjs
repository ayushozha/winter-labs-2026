const $=q=>document.querySelector(q)
import {seed,months,progress} from './model.mjs'
const key='twelve-turns.2027.v1'
let goals=seed(),index,period,onConfirm
try{goals=JSON.parse(localStorage.getItem(key))||goals}catch{}
const make=(tag,s)=>{const item=document.createElement(tag);item.textContent=s;return item}
function render(){
 const {checked,score}=progress(goals)
 $('#progress').textContent=score+'%'
 $('#stat').textContent='On track or done across '+checked+' of '+(goals.length*12)+' recorded months.'
 $('#year').replaceChildren()
 if(!goals.length)$('#year').append(make('p','Add a resolution to begin.'))
 goals.forEach((g,i)=>{
  const article=make('article',''),row=make('div',''),text=make('div',''),edit=make('button','Edit'),calendar=make('div','')
  row.className='row';calendar.className='months'
  text.style.minWidth='0';text.append(make('h2',g.title),make('small',g.why))
  edit.onclick=()=>openGoal(i);edit.id='edit'+i
  row.append(text,edit)
  months.forEach((month,m)=>{
   const [s,note]=g.log[m]||['',''],b=make('button',month)
   b.id='m'+i+'-'+m;b.dataset.s=s
   b.setAttribute('aria-label',[g.title,month,s||'No entry'].join(' · '))
   b.append(make('b',({'On track':'↗','Off track':'↘','Done':'✓'})[s]||'·'))
   b.title=s+' '+note
   b.onclick=()=>{
    index=i;period=m;$('#month').textContent=month+' · '+g.title
    $('#status').value=s||'On track';$('#note').value=note;$('#clear').hidden=!s
    $('#check').showModal()
   }
   calendar.append(b)
  })
  article.append(row,calendar);$('#year').append(article)
 })
}
function commit(){
 try{localStorage.setItem(key,JSON.stringify(goals));$('#message').textContent='Saved in this browser.'}catch{$('#message').textContent='Browser storage unavailable. Changes will be lost on refresh.'}
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());render()
}
function confirmChange(text,fn){onConfirm=fn;$('#warning').textContent=text;$('#confirm').showModal()}
$('#yes').onclick=()=>{onConfirm();commit()}
function openGoal(i){
 index=i;$('#task').textContent=i===-1?'New resolution':'Edit resolution'
 $('#name').value=goals[i]?.title||'';$('#why').value=goals[i]?.why||'';$('#remove').hidden=i===-1;$('#goal').showModal()
}
$('#add').onclick=()=>openGoal(-1)
$('#goalForm').onsubmit=e=>{
 e.preventDefault()
 const title=$('#name').value.trim(),why=$('#why').value.trim()
 if(!title||!why){$('#task').textContent='Fill in both fields.';return}
 if(index===-1)goals.unshift({title,why,log:{}})
 else Object.assign(goals[index],{title,why})
 commit()
}
$('#monthForm').onsubmit=e=>{e.preventDefault();goals[index].log[period]=[$('#status').value,$('#note').value.trim()];commit()}
$('#remove').onclick=()=>confirmChange('Remove this goal and its notes?',()=>goals.splice(index,1))
$('#reset').onclick=()=>confirmChange('Replace all goals with the three examples?',()=>goals=seed())
$('#clear').onclick=()=>confirmChange('Clear this check-in?',()=>delete goals[index].log[period])
for(const b of document.querySelectorAll('[data-back]'))b.onclick=()=>b.closest('dialog').close()
render()
