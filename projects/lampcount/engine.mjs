export function replay(events){
 const count={left:0,right:0},log=[],seen=new Set()
 for(const e of events){
  const id=e.leg+'-'+e.rep
  if(!['left','right'].includes(e.leg)||!Number.isInteger(e.rep))throw Error('Bad event')
  const valid=e.phase==='up'&&e.depth==='full'&&!seen.has(id)
  if(valid){seen.add(id);count[e.leg]++}
  log.push({...e,valid})
 }
 return {count,log}
}
