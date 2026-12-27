export const roads=[
 {title:'First light',from:5,cap:3,start:3,sheds:[],blocked:[],seconds:45},
 {title:'The long way',from:6,cap:2,start:1,sheds:[8,11],blocked:['2:6','5:6'],seconds:42},
 {title:'Whiteout',from:9,cap:1,start:1,sheds:[4,7],blocked:['1:5','6:10','5:6'],seconds:40},
 {title:'Last round',from:10,cap:1,start:1,sheds:[8,11],blocked:['0:4','2:6','5:6','9:10'],seconds:36}
]
export const keys={up:-4,left:-1,down:4,right:1}
export const xy=n=>[[179,583,994,1406][n%4],[283,539,800][Math.floor(n/4)]]
export const edge=(a,b)=>Math.min(a,b)+':'+Math.max(a,b)
export function start(l){return {pos:l.from,done:0,salt:l.start,steps:0,tracks:[]}}
export function dest(l,n,d){
 if(!Object.hasOwn(keys,d))return -1
 const v=n+keys[d]
 if(v<0||v>11||Math.abs(v%4-n%4)>1||l.blocked.includes(edge(n,v)))return -1
 return v
}
export function step(l,s,d){
 const to=dest(l,s.pos,d)
 if(to<0||s.done===7)return null
 const link=edge(s.pos,to)
 let {salt,done}=s
 if(to<4&&s.pos<4){
  const flag=1<<Math.min(s.pos,to)
  if(!(done&flag)&&salt){done|=flag;salt--}
 }
 if(l.sheds.includes(to))salt=l.cap
 return {pos:to,done,salt,steps:s.steps+1,tracks:s.tracks.includes(link)?s.tracks:[...s.tracks,link]}
}
export function plan(l,s=start(l)){
 const q=[[s,[]]],seen=new Set()
 for(let i=0;i<q.length;i++){
  const [p,path]=q[i]
  if(p.done===7)return path
  const key=[p.pos,p.done,p.salt].join('.')
  if(seen.has(key))continue
  seen.add(key)
  for(const d in keys){
   const v=step(l,p,d)
   if(v)q.push([v,[...path,d]])
  }
 }
 return null
}
export function leg(l,s,d){
 const to=dest(l,s.pos,d)
 if(to===-1)return null
 const [x,y]=xy(s.pos),[a,b]=xy(to)
 const clear=s.tracks.includes(edge(s.pos,to))
 const time=Math.hypot(a-x,b-y)/(clear?580:424)+.075
 return {from:s.pos,to,d,time,clear}
}
export function position(m,f){
 let [x,y]=xy(m.from),[a,b]=xy(m.to),p=Math.max(0,Math.min(1,f))
 // Short acceleration and braking ramps around a constant-speed middle.
 const k=.15
 if(p<k)p=p*p/(2*k*(1-k))
 else if(p>1-k)p=1-(1-p)**2/(2*k*(1-k))
 else p=(p-k/2)/(1-k)
 return [x+(a-x)*p,y+(b-y)*p]
}
