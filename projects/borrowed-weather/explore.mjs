const $=s=>document.querySelector(s)
const descriptions={
 all:'Every hour with rental counts from both one day and one week earlier.',
 wet:'The target hour had a weather code of 3 or 4, including rain or snow.',
 dry:'Codes 1 and 2 include clear, cloudy or misty conditions.',
 shift:'The target hour had code 3 or 4. One day earlier it had code 1 or 2.',
 peak:'Working days at 7, 8 and 9 am and 4, 5 and 6 pm, local time.',
 other:'Hours outside the six selected working-day commute hours.'
}
const rows=['Copy last week','Calendar and lagged counts','Yesterday’s weather','Target-hour weather','Substitute yesterday at test']
const names='January February March April May June July August September October November December'.split(' ')
names.forEach((name,i)=>$('#period').add(new Option(name,String(i+1))))
const fmt=x=>x.toLocaleString('en-US',{maximumFractionDigits:2,minimumFractionDigits:2})
function node(tag,value,parent){
 const n=document.createElement(tag)
 if(value!=null)n.textContent=value
 parent.append(n)
 return n
}
function render(groups){
 const selected=$('#hours').value,month=Number($('#period').value),model=$('#model').value
 const group=groups[selected]
 const s=month?group.byMonth[month-1]:group
 const target=$('#result'),chart=$('#bars'),body=$('tbody')
 for(const el of [target,chart,body])el.replaceChildren()
 $('#context').textContent=descriptions[selected]
 $('#count').textContent=s.n.toLocaleString('en-US')+' matched '+(s.n===1?'hour':'hours')
 $('#more').hidden=!s.n
 if(!s.n){
  target.textContent='No matching hours in this month. Choose a longer period.'
  return
 }
 const values=s[model],delta=values[2]-values[3]
 const limit=Math.max(1,values[2],values[3])
 target.append('Using the target hour’s weather '+(delta>0?'lowered':delta<0?'raised':'changed')+' average error by ')
 node('strong',fmt(Math.abs(delta))+' rentals per hour',target)
 target.append(' compared with using yesterday’s weather.')
 if(!month&&model==='mae'){
  $('#context').textContent+=' The 95% interval for yesterday minus target is '+group.ci.map(fmt).join(' to ')+' using seven-day blocks.'
 }
 if(s.n<50)$('#context').textContent+=' This small group gives an unstable estimate.'
 values.forEach((v,i)=>{
   if(i===2||i===3){
    const bar=node('div',null,chart)
    bar.className='bar'
    node('span',rows[i],bar)
    const track=node('div',null,bar)
    track.setAttribute('aria-hidden','true')
    node('i',null,track).style.width=(100*v/limit)+'%'
    node('b',fmt(v),bar)
   }
   const tr=node('tr',null,body)
   node('th',rows[i],tr).scope='row'
   node('td',fmt(v),tr)
 })
}
try{
 const response=await fetch('./data/results.json')
 if(!response.ok)throw Error()
 const {groups}=await response.json()
 $('form').addEventListener('change',()=>render(groups))
 $('#reset').addEventListener('click',()=>{
  $('form').reset()
  $('#more').open=false
  render(groups)
 })
 render(groups)
}catch{
 $('#result').textContent='The results could not load. Download the paper to see the annual comparison.'
 for(const el of document.querySelectorAll('select,button'))el.disabled=true
}
