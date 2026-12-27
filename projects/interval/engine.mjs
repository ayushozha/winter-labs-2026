export const duration=4000
export const practice='482731605'
function shuffle(list,rng){
 const arr=[...list]
 for(let i=arr.length-1;i>0;i--){
   const j=Math.floor(rng()*(i+1))
   ;[arr[i],arr[j]]=[arr[j],arr[i]]
 }
 return arr
}
export function number(exclude,rng=Math.random){
 for(let i=0;i<250;i++){
   const s=shuffle('0123456789',rng).slice(0,9).join('')
   if(!exclude.has(s))return s
 }
 throw Error('Random number generator failed')
}
export function session(rng=Math.random){
 const order=shuffle([true,true,false,false],rng)
 const used=new Set([practice])
 return order.flatMap(first=>[first,!first]).map((grouped,i)=>{
   const digits=number(used,rng)
   used.add(digits)
   return {grouped,digits,round:i+1}
 })
}
export function score(trial,input){
 if(!/^[0-9?]{9}$/.test(input))throw RangeError('Enter nine positions')
 const hits=Array.from(trial.digits,(digit,i)=>Number(input[i]===digit))
 return {...trial,input,hits,total:hits.reduce((x,y)=>x+y,0)}
}
export function results(rows){
 const stats=flag=>{
  const group=rows.filter(r=>r.grouped===flag)
  if(group.length!==4)throw RangeError('Finish all eight rounds')
  const positions=Array.from({length:9},(_,i)=>group.reduce((a,row)=>a+row.hits[i],0))
  const total=positions.reduce((x,y)=>x+y,0)
  return {positions,total,perfect:group.filter(row=>row.total===9).length}
 }
 const spaced=stats(true),even=stats(false)
 const lead=spaced.total-even.total
 return {spaced,even,lead}
}
export function csv(rows){
 const fields=['round','layout','elapsed_ms','target','response','correct',...Array.from({length:9},(_,i)=>'position_'+(i+1))]
 return [fields,...rows.map(r=>[r.round,r.grouped?'triads':'even',r.elapsed,r.digits,r.input,r.total,...r.hits])].map(row=>row.join(',')).join('\r\n')
}
