const $=q=>document.querySelector(q)
import {select} from './model.mjs'
const ideas=['Extend the pier','Light the pier','Add boat berths','Fund a reading room','Run night buses']
let fair,matrix
function refresh(){
 $('#votes').setAttribute('aria-pressed',!fair);$('#fair').setAttribute('aria-pressed',fair)
 $('#matrix').innerHTML=matrix.map((row,r)=>'<div class="item"><span>'+ideas[r]+'</span>'+row.map((v,i)=>'<button id="v'+r+i+'" aria-pressed="'+Boolean(v)+'" aria-label="Resident '+(i+1)+', '+ideas[r]+'">'+(v?'●':'○')+'</button>').join('')+'</div>').join('')
 const result=select(matrix,+$('#limit').value,fair)
 $('#reach').textContent=result.reach+' / 8'
 $('#chosen').innerHTML=result.picks.map((id,i)=>'<p>0'+(i+1)+' · '+ideas[id]+'</p>').join('')||'No votes yet.'
}
$('#matrix').onclick=e=>{if(e.target.tagName==='BUTTON'){const [_,r,c]=e.target.id;matrix[r][c]=1-matrix[r][c];refresh();$('#v'+r+c).focus()}}
$('#votes').onclick=()=>{fair=false;refresh()}
$('#fair').onclick=()=>{fair=true;refresh()}
$('#limit').onchange=refresh
$('#reset').onclick=()=>{matrix=['11111000','11111000','11111000','00000111','11000001'].map(row=>[...row].map(Number));fair=false;$('#limit').value=2;refresh()}
$('#reset').click()
