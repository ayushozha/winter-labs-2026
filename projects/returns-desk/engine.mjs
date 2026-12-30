export function read(text){
 const runs=new Map()
 for(const s of text.trim().split(/\r?\n/)){
  const {trace_id:id,span_id:key,parent_span_id:parent,name,status,duration_ms:ms,start_ns:start}=JSON.parse(s)
  if(![id,key,name].every(v=>typeof v==='string'&&v.length>0)||!['OK','UNSET','ERROR'].includes(status)||!Number.isFinite(ms)||ms<0||!/^\d+$/.test(String(start)))throw Error('Invalid span')
  if(!runs.has(id))runs.set(id,[])
  runs.get(id).push({id,key,parent,name,status,ms,start:String(start)})
 }
 for(const steps of runs.values()){
  if(steps.length>2000||new Set(steps.map(x=>x.key)).size!==steps.length)throw Error('Check trace size and IDs')
  steps.sort((a,b)=>Number(BigInt(a.start)-BigInt(b.start)))
 }
 return runs
}
export function inspect(steps,ref){
 const failed=steps.filter(s=>s.status==='ERROR')
 const recovered=failed.filter(s=>{
  const later=steps.slice(steps.indexOf(s)+1).find(x=>x.name===s.name&&x.parent===s.parent)
  return later?.status==='OK'
 })
 const pending=failed.filter(x=>!recovered.includes(x))
 const first=pending.find(x=>!pending.some(y=>y.parent===x.key))??pending[0]
 let same=0
 while(steps[same]&&ref[same]&&steps[same].name===ref[same].name&&steps[same].status===ref[same].status)same++
 return {same,first,recovered:recovered.length,status:first?'error':recovered.length?'retry':'clear'}
}
