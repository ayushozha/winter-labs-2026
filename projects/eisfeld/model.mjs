const vocab={meereis:'sea ice',arktis:'arctic',arktisch:'arctic',wälder:'forest',wald:'forest',speichern:'storage',kohlenstoff:'carbon',dürre:'drought',regen:'rain rainfall',temperatur:'temperature',emissionen:'emissions',alpen:'alps',verkehr:'transport',klima:'climate',meer:'sea',sturm:'storm',eis:'ice',erwärmung:'warming',ozean:'ocean',energie:'energy',gletscher:'glacier',schnee:'snow'}
const tokens=text=>text.toLowerCase().match(/\p{L}+/gu)||[]
export function rank(q,lines){
 const terms=[...new Set(tokens(q).flatMap(w=>(vocab[w]||w).split(' ')))]
 const docs=lines.map(tokens)
 const avg=docs.reduce((n,d)=>n+d.length,0)/docs.length||1
 const idf=terms.map(w=>Math.log(1+(docs.length+1)/(docs.filter(d=>d.includes(w)).length+.5)))
 return docs.map((doc,i)=>{
  const hits=terms.filter(w=>doc.includes(w))
  const score=terms.reduce((sum,w,j)=>{
   const tf=doc.filter(t=>t===w).length
   return sum+idf[j]*tf*2.2/(tf+1.2*(.25+.75*doc.length/avg))
  },0)
  return {id:i+1,text:lines[i],hits,score}
 }).sort((a,b)=>b.score-a.score||a.id-b.id).slice(0,10)
}
export function solve(q,text){
 const lines=text.split(/\r?\n/).filter(s=>s.trim())
 if(!q.trim()||!lines.length)throw Error('Add a question and at least one abstract.')
 const rows=rank(q,lines)
 return {title:rows[0].score?'Closest match · '+rows[0].id:'No shared concepts',rows}
}
