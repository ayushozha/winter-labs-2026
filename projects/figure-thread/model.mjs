const terms=s=>new Set((s.toLowerCase().match(/[\p{L}\d]+/gu)||[]).filter(x=>x.length>1&&!('why did what by the and this that was is on of in how to an for we'.split(' ').includes(x))))
export function solve(query,evidence){
const words=[...terms(query)],ids=new Set()
if(!words.length)throw Error('Enter a question with specific terms.')
const candidates=evidence.trim().split('\n').map(row=>{
const m=row.match(/^([FP][\w.-]+)\s*\|\s*(.+)$/)
if(!m||ids.has(m[1]))throw Error('Use one unique F or P label per source line.')
ids.add(m[1])
const tokens=terms(m[2])
return {id:m[1],text:m[2],matched:words.filter(w=>tokens.has(w))}})
if(candidates.length>300)throw Error('Please use 300 or fewer lines.')
const weight=w=>Math.log(1+candidates.length/(1+candidates.filter(c=>c.matched.includes(w)).length))
let best=0,hits=[],covered=[]
for(const a of candidates.filter(c=>c.id.startsWith('F')&&c.matched.length)){
 for(const b of [null,...candidates.filter(c=>c!==a&&c.matched.length)]){
 const pair=b?[a,b]:[a],terms=[...new Set(pair.flatMap(c=>c.matched))]
 const score=terms.reduce((s,t)=>s+weight(t),0)-pair.length*.05
 if(score>best){best=score;hits=pair;covered=terms}
 }}
return {title:hits.length?hits.map(h=>h.id).join(' + ')+' · strongest link':'No matching figure',hits,unmatched:words.filter(w=>!covered.includes(w)),image_ids:hits.filter(h=>h.id[0]==='F').map(h=>h.id),paragraph_ids:hits.filter(h=>h.id[0]==='P').map(h=>h.id)}
}
