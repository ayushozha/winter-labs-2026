export function select(matrix,budget,fair){
 const count=matrix[0].map(()=>0),picks=[]
 while(picks.length<Math.min(budget,matrix.length)){
  const score=matrix.map((r,j)=>picks.includes(j)?-1:r.reduce((s,v,i)=>s+v/(fair?count[i]+1:1),0))
  const best=score.indexOf(Math.max(...score))
  if(score[best]<=0)break
  picks.push(best)
  matrix[best].forEach((v,i)=>count[i]+=v)
 }
 return {picks,reach:count.filter(Boolean).length}
}
