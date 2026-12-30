const $=q=>document.querySelector(q)
import {infer} from './model.mjs'
const fields={
 FORWARD_ENTAILMENT:['A → B','Forward entailment','The first phrase adds detail to the second.'],
 BACKWARD_ENTAILMENT:['A ← B','Backward entailment','The second phrase adds detail to the first.'],
 EQUIVALENCE:['A ↔ B','Equivalent wording','Both phrases match after normalizing articles and common synonyms.'],
 NEGATIVE_OTHER:['A ≠ B','Other relation','No reliable lexical direction. Check the meaning manually.']
}
function show(){
 const f=fields[infer($('#a').value,$('#b').value)]
 ;['#arrow','#label','#why'].forEach((sel,i)=>$(sel).textContent=f[i])
}
function fill(a,b){$('#a').value=a;$('#b').value=b;show()}
$('#flip').onclick=()=>fill($('#b').value,$('#a').value)
$('#reset').onclick=()=>fill($('#a').defaultValue,$('#b').defaultValue)
$('#other').onclick=()=>fill('A red kettle','A garden gate')
$('#same').onclick=()=>fill('The small bicycle','A little bike')
$('#a').oninput=$('#b').oninput=show
show()
