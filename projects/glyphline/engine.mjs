export function vector(s,clean){
 const text=(clean?s.replace(/[^\p{L}\p{N}\s]/gu,''):s).trim()
 const counts=new Map()
 for(const n of [2,3,4])for(let i=0;i+n<=text.length;i++){
  const bit=text.slice(i,i+n)
  counts.set(bit,(counts.get(bit)||0)+1)
 }
 return counts
}
export function similarity(a,b){
 let dot=0,aa=0,bb=0
 for(const [k,n] of a){dot+=n*(b.get(k)||0);aa+=n*n}
 for(const n of b.values())bb+=n*n
 return aa&&bb?dot/Math.sqrt(aa*bb):0
}
export function rank(s,refs,clean){
 const v=vector(s,clean)
 return Object.entries(refs).map(([name,text])=>({name,score:similarity(v,vector(text,clean))})).sort((a,b)=>b.score-a.score)
}
