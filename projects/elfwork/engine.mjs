export function optimize(rows){
 if(!Array.isArray(rows)||rows.length>4096)throw Error('Expected up to 4096 instructions')
 const registers=Array.from({length:48},(_,i)=>i),physical=[...registers],ids=new Map(),out=[]
 for(const row of rows){
  if(!Array.isArray(row)||row.length!==4)throw Error('Every instruction needs four fields.')
  const [op,a,b,d]=row
  if(!['+','-','*','/'].includes(op)||![a,b,d].every(x=>Number.isInteger(x)&&x>=0&&x<48))throw Error('Expected one arithmetic operation and three registers from 0 to 47.')
  const left=registers[a],right=registers[b]
  const pair=[left,right]
  if(op==='+'||op==='*')pair.sort((x,y)=>x-y)
  const token=op+pair.join(',')
  if(!ids.has(token))ids.set(token,48+ids.size)
  const target=ids.get(token)
  const ia=physical.indexOf(left),ib=physical.indexOf(right)
  registers[d]=target
  if(physical.includes(target))continue
  const slot=physical.findIndex(x=>!registers.includes(x))
  if(slot<0||ia<0||ib<0)throw Error('No free slot')
  out.push([op,ia,ib,slot]);physical[slot]=target
 }
 return out
}
