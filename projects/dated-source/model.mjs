const tokens=t=>new Set(t.toLowerCase().match(/[\p{L}\d]+/gu)||[])
export function solve(q,range,input){
 const match=range.trim().match(/^(\d{4})\s*[-–]\s*(\d{4})$/)
 const [start,end]=match?match.slice(1).map(Number):[0,9999]
 if((!match&&range.trim())||start>end)throw Error('Use a range like 1990-1999 or leave it empty.')
 const need=tokens(q)
 if(!need.size)throw Error('Provide a topic.')
 const rows=input.trim().split(/\r?\n/).map((line,i)=>{
   const text=line.trim().replace(/\s+/g,' ')
   const years=(text.match(/\b\d{4}\b/g)||[]).map(Number)
   const relevant=!match||years.some(y=>y>=start&&y<=end)
   const terms=tokens(text)
   const overlap=[...need].filter(w=>terms.has(w)).length
   const score=overlap/need.size+(match?(relevant?1:years.length?-.4:0):0)
   return {id:i+1,text,relevant,years,score,overlap}
 }).filter(d=>d.overlap).sort((a,b)=>b.score-a.score||a.id-b.id).slice(0,10)
 return {title:match?start+' – '+end:'All years',rows}
}
