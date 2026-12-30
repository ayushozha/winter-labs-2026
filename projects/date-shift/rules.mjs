// Three passes over the same three months: plain dates, then errands, then closed days.
// d: today, goal: appointment, locked: crossed-out dates, n: move budget (always the fewest possible),
// stops: errands still to visit in date order, shut: closed dates that Day skips like a weekend.
const STAGES=[
 {m:0,d:1,goal:12,locked:[8],n:3},
 {m:1,d:1,goal:17,locked:[2,9],n:4},
 {m:11,d:1,goal:31,locked:[2,15,23],n:6},
 {m:0,d:1,goal:26,locked:[12],n:5,stops:[2,19],tip:'New: ringed dates are errands. Stop on each one, in date order, before the target.'},
 {m:1,d:1,goal:26,locked:[11,16],n:7,stops:[8,19]},
 {m:11,d:1,goal:29,locked:[8,21],n:8,stops:[16,18]},
 {m:0,d:1,goal:27,locked:[2],n:5,stops:[9],shut:[19],tip:'New: shaded dates are closed. Day skips them just like a weekend.'},
 {m:1,d:1,goal:27,locked:[24],n:7,stops:[17,25],shut:[16]},
 {m:11,d:1,goal:31,locked:[2,16],n:9,stops:[9,17,28],shut:[24,25]}
]
const count=STAGES.length
const start=l=>({stops:[],done:[],shut:[],...JSON.parse(JSON.stringify(STAGES[l]))})
const labels=()=>['Day','Week']
const weekday=(s,d)=>new Date(Date.UTC(2026,s.m,d)).getUTCDay()
const name=(s,d)=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][weekday(s,d)]+' '+d
const step=(s,i)=>{
 let d=s.d+(i?7:1)
 if(!i)while([0,6].includes(weekday(s,d))||s.shut.includes(d))d++
 return {...s,d,n:s.n-1,stops:s.stops.filter(x=>x!==d),done:s.stops.includes(d)?[...s.done,d]:s.done}
}
const won=s=>s.d===s.goal&&!s.stops.length
// Why a state is lost, checked in the order a player would notice; '' while in play or won.
const why=s=>won(s)?'':
 s.locked.includes(s.d)?name(s,s.d)+' is crossed out.':
 s.stops[0]<s.d?(s.d===s.goal?'Reached the target before':'Went past')+' the errand on '+name(s,s.stops[0])+'.':
 s.d>s.goal?'Went past the target, '+name(s,s.goal)+'.':
 !s.n?'Out of moves on '+name(s,s.d)+', short of '+name(s,s.goal)+'.':''
const lost=s=>!!why(s)
const status=s=>won(s)?'Right on time.':lost(s)?'Missed the appointment. '+why(s):
 'Today '+s.d+(s.stops.length?' · Errand '+s.stops[0]:'')+' · Target '+s.goal+' · '+s.n+(s.n===1?' move':' moves')+' left'
// The plan from here: where to, in how many moves, and which errands are still open.
const brief=s=>{
 const e=s.stops.map(x=>name(s,x)),last=e.pop()
 return name(s,s.d)+' to '+name(s,s.goal)+' in '+s.n+(s.n===1?' move':' moves')+(last?', with '+(e.length?'errands on '+e.join(', ')+' and ':'an errand on ')+last:'')+'.'
}
// What move i just did, going from state a to state b.
const told=(a,b,i)=>{
 let rest=0,closed=0
 for(let d=a.d+1;d<b.d;d++)a.shut.includes(d)?closed++:rest++
 const hop=i?[]:[rest&&'the weekend',closed&&(closed>1?closed+' closed days':'a closed day')].filter(Boolean)
 return (i?'Week: ':'Day: ')+name(a,a.d)+' → '+name(b,b.d)+(hop.length?', skipping '+hop.join(' and '):'')+(i&&b.shut.includes(b.d)?', a closed day':'')+'.'+(b.done.length>a.done.length?' Errand done.':'')
}

export {start,step,won,lost,status,labels,count,why,brief,told}
