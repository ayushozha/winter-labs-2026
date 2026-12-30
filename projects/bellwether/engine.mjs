export function normalize(items,clock=Date.now()){
 if(!Array.isArray(items)||items.length>100)throw Error('Expected up to 100 issues')
 const seen=new Set()
 return items.filter(x=>!x.pull_request&&x.state==='open').map(x=>{
   if(!Number.isSafeInteger(x.number)||x.number<1||seen.has(x.number)||typeof x.title!=='string'||!Array.isArray(x.labels))throw Error('Invalid issue')
   seen.add(x.number)
   const labels=x.labels.map(l=>String(l.name??l).toLowerCase())
   const has=name=>labels.includes(name)
   const days=Math.max(0,Math.floor((clock-Date.parse(x.created_at))/86400000))
   if(!Number.isFinite(days)||!Number.isSafeInteger(x.comments)||x.comments<0)throw Error('Invalid date or count')
   const minutes=has('documentation')?15:has('good first issue')?20:has('bug')?45:30
   const score=1+Math.min(days,30)+Math.min(x.comments,12)*2+20*has('bug')+30*has('urgent')
   return {number:x.number,title:x.title,minutes,score,days}
 })
}
export function plan(issues,limit){
 if(!Number.isInteger(limit)||limit<0||limit>240)throw Error('Invalid time')
 const best=Array.from({length:limit+1},()=>({score:0,tasks:[],used:0}))
 for(const x of issues) for(let t=limit;t>=x.minutes;t--){
   const prev=best[t-x.minutes]
   if(prev.score+x.score>best[t].score)best[t]={score:prev.score+x.score,tasks:[...prev.tasks,x],used:prev.used+x.minutes}
 }
 return best[limit]
}
