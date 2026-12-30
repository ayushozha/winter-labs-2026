const $=q=>document.querySelector(q)
import {glossary,annotate} from './model.mjs'
let lex,all
const categories=Object.keys(glossary).sort().map(k=>'<option>'+k+'</option>').join('')
$('#category').innerHTML=categories
$('#type').innerHTML='<option>All</option>'+categories
function show(){
 const text=$('#readme').value,letters=[...text],marked=$('#marked')
 all=annotate(text,lex)
 const rows=all.filter(f=>$('#type').value==='All'||f.type===$('#type').value)
 $('#count').textContent=rows.length+(rows.length===1?' mention':' mentions')
 $('#list').replaceChildren();marked.replaceChildren()
 let pos=0
 for(const f of rows){
  const m=document.createElement('mark');m.textContent=f.text;m.title=f.type
  marked.append(letters.slice(pos,f.start).join(''),m);pos=f.end
  const row=document.createElement('div'),small=document.createElement('small')
  small.textContent=f.type+' · '+f.start+'–'+f.end;row.append(f.text,small);$('#list').append(row)
 }
 marked.append(letters.slice(pos).join(''))
}
$('#reset').onclick=()=>{lex=structuredClone(glossary);$('#type').value='All';$('#category').value='Dataset';$('#term').value='Atlas Mini';$('#readme').value=$('#readme').defaultValue;show()}
$('#learn').onclick=()=>{
 const name=$('#term').value.trim()
 if(!name)return $('#term').focus()
 for(const type in lex)lex[type]=lex[type].filter(n=>n.toLowerCase()!==name.toLowerCase())
 lex[$('#category').value].push(name);$('#type').value=$('#category').value;show()
}
$('#save').onclick=()=>{const a=document.createElement('a');a.download='spans.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(all,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
$('#type').onchange=$('#readme').oninput=show
$('#reset').click()
