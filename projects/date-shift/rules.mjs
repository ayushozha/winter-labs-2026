const start=l=>({m:[0,1,11][l],d:1,goal:[12,17,31][l],locked:[[8],[2,9],[2,15,23]][l],n:[3,4,6][l]})
const labels=()=>['Day','Week']
const step=(s,i)=>{
 let d=s.d+(i?7:1)
 if(!i)while([0,6].includes(new Date(Date.UTC(2026,s.m,d)).getUTCDay()))d++
 return {...s,d,n:s.n-1}
}
const won=s=>s.d===s.goal
const lost=s=>!won(s)&&(s.locked.includes(s.d)||s.d>s.goal||!s.n)
const status=s=>won(s)?'Right on time.':lost(s)?'Missed the appointment. Try a different week.':'Today '+s.d+' · Target '+s.goal+' · '+s.n+' moves left'

export {start,step,won,lost,status,labels}
