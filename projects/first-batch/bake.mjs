import {makeBook,stock,dollar,csv} from './model.mjs'
const $=s=>document.querySelector(s)
let items=structuredClone(stock),cap=10,r=70,book
const pieces=(item,n)=>n+' '+(n!==1?item.unit:({loaves:'loaf',rolls:'roll',twists:'twist'})[item.unit])
const label=i=>i.start===i.end?i.start+'%':i.start+'–'+i.end+'%'
const cells=v=>v.map(x=>'<td>'+x+'</td>').join('')
const row=(v,sel=false)=>'<tr class="'+(sel?'selected':'')+'">'+cells(v)+'</tr>'
const table=(head,body)=>'<div class="dialog-scroll"><table><thead><tr>'+head.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>'
function recalc(){book=makeBook(items,cap);paint()}
function paint(){
 const {plan,interval,value,delta}=book.at(r)
 $('#limit').value=cap
 $('#less').disabled=!cap
 $('#more').disabled=cap===24
 $('#rain').value=r
 $('#rain').style.setProperty('--percentage',r+'%')
 $('#chance').value=r+'%'
 $('#occupancy').textContent=plan.trays+' of '+cap+(cap===1?' tray':' trays')
 $('#items').innerHTML=items.map((i,k)=>'<div class="item"><span class="etch '+['rye','rolls','twists'][k]+'"></span><b>'+i.label+'</b><span class="pieces">'+pieces(i,plan.amounts[k])+'</span><strong>'+plan.x[k]+' '+(plan.x[k]===1?'tray':'trays')+'</strong></div>').join('')
 $('#expected').textContent=dollar(value)
 $('#expected').classList.toggle('long',dollar(value).length>8)
 $('#savings').textContent=delta?'+'+dollar(delta)+' vs. the usual plan':'Matches the usual margin'
 $('#boundary').textContent=interval.start>0&&interval.end===100?'Below '+interval.start+'% rain, the plan changes.':interval.end<100&&interval.start===0?'Above '+interval.end+'% rain, the plan changes.':book.steps.length===1?'Same mix at every forecast.':'This mix wins at '+label(interval)+' rain.'
 $('#note').textContent=JSON.stringify(items)===JSON.stringify(stock)?'Based on two sample days.':'Using your edited inputs.'
}
function drawer(title,body){
 $('#dialog-title').textContent=title
 $('#contents').innerHTML=body
 $('#drawer').showModal()
 $('#drawer').scrollTop=0
}
$('#close').onclick=()=>$('#drawer').close()
$('#reset').onclick=()=>{cap=10;r=70;items=structuredClone(stock);recalc()}
$('#less').onclick=()=>{if(cap>0)cap--;recalc()}
$('#more').onclick=()=>{if(cap<24)cap++;recalc()}
$('#rain').oninput=e=>{r=+e.target.value;paint()}
$('#print').onclick=()=>window.print()
$('#edit').onclick=()=>{
 const fields=['yield','clear','rain','price','cost']
 const body=items.map((i,k)=>'<tr><th scope="row">'+i.label+'</th>'+cells(fields.map(f=>'<input required type="number" inputmode="'+(['cost','price'].includes(f)?'decimal':'numeric')+'" aria-label="'+i.label+' '+f+'" name="'+k+'-'+f+'" min="'+(f==='yield'?1:0)+'" max="'+(f==='yield'?99:['cost','price'].includes(f)?999.99:999)+'" step="'+(['cost','price'].includes(f)?'.01':1)+'" value="'+(['cost','price'].includes(f)?(i[f]/100).toFixed(2):i[f])+'">'))+'</tr>').join('')
 drawer('Demand & costs','<p>Enter pieces per tray, demand in pieces on each type of day and price and variable cost per piece in USD. The two demand scenarios are illustrative. Changes last until you reload.</p><form id="inputs">'+table(['Product','Per tray','Clear','Rain','Price $','Cost $'],body)+'<button class="red" type="submit">Apply inputs</button></form>')
 $('#inputs').onsubmit=e=>{
   e.preventDefault()
   const data=new FormData(e.target)
   const copy=structuredClone(items)
   copy.forEach((item,k)=>{for(const f of fields)item[f]=Math.round(Number(data.get(k+'-'+f))*(['cost','price'].includes(f)?100:1))})
   items=copy;recalc();$('#drawer').close()
 }
}
$('#how').onclick=()=>{
 drawer('How it works','<p>Choose a whole number of trays of each product before the weather is known. All trays take one slot. You can leave slots empty.</p><h3>What is a good plan?</h3><p>Make the largest expected margin. For each product, sell the smaller of demand and output. Multiply sales by price, then subtract the variable cost of every piece baked, including leftovers. Sum the three products. This excludes fixed costs and labor.</p><h3>How is rain used?</h3><p>If the rain probability is p, the score is (1 − p) × clear margin + p × rain margin. We compare every feasible mix, including the empty oven, at each whole percent. Exact ties go to fewer trays, then more rye, then more rolls. Money rounds once for display.</p><h3>The usual mix</h3><p>Start by splitting all slots evenly across the three products. Give the first extra tray to rye and the next to rolls. At ten slots, that is 4, 3 and 3.</p><h3>When could it mislead?</h3><p>Both days are fictional. There is no resale value, substitution, shortage penalty, second bake or difference in tray duration. A forecast is a probability, never a promise of earnings. Check real production and demand before using the result.</p>')
}
$('#compare').onclick=()=>{
 const {plan,value,baseValue,interval,tied}=book.at(r)
 let report='<p>At '+r+'% rain, '+book.plans.length+' possible mixes were compared. '+(tied>1?tied+' plans tie for the best expected margin. See How it works for tie rules.':'There is a unique best mix.')+'</p>'
 const metrics=(name,p,v)=>row([name,p.x.join(' / '),dollar(p.clear.margin*100),dollar(p.rain.margin*100),dollar(v)],p===plan)
 report+=table(['Mix','Trays¹','Clear','Rain','Expected'],metrics('Recommended',plan,value)+metrics('Usual',book.baseline,baseValue))
 report+='<p>¹ Rye, rolls, twists. Each margin is in USD. Gains use unrounded values.</p>'
 report+='<h3>When does the plan change?</h3>'
 report+=table(['Rain chance','Rye','Rolls','Twists','Unused'],book.steps.map(i=>row([label(i),...i.plan.x,cap-i.plan.trays],interval===i)).join(''))
 report+='<h3>What the recommended mix misses</h3>'
 report+=table(['Sample day','Unsold pieces','Unfilled pieces'],['clear','rain'].map(day=>row([day==='clear'?'Clear':'Rain',plan[day].left,plan[day].short])).join(''))
 report+='<p>Rain chance is tested in steps of one percentage point. Download every mix, including losing ones, to check the result.</p><button id="csv">Download all mixes</button>'
 drawer('Compare plans',report)
 $('#csv').onclick=()=>{
   const a=document.createElement('a')
   a.download='first-batch-'+r+'-percent.csv'
   a.href=URL.createObjectURL(new Blob([csv(book,r)],{type:'text/csv;charset=utf-8'}))
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
}
recalc()
