// One inbound stop, one outbound destination. Time slot i means 09:00 + 5i.
export const intervals=11
export const end=intervals-1
export const minutes=5
export const clock=i=>'9:'+String(i*minutes).padStart(2,'0')
export const scenarios=[
 {id:'bell',title:'Class change',arrivals:[2,3,4,15,4,2,14,3,7,2,1]},
 {id:'steady',title:'Open house',arrivals:[5,5,3,6,6,5,5,5,6,4,4]},
 {id:'late',title:'Exam release',arrivals:[0,0,2,1,2,3,4,8,24,12,2]}
]
export function requireData(arrivals,capacity){
 if(!Array.isArray(arrivals)||arrivals.length!==intervals)throw RangeError('Enter one count for each of the eleven arrival times.')
 for(const a of arrivals)if(!Number.isInteger(a)||a<0||a>60)throw RangeError('Use a whole number from 0 to 60 at each arrival time.')
 if(!Number.isInteger(capacity)||capacity<4||capacity>40)throw RangeError('Seat count must be a whole number from 4 to 40.')
}
function requireTrips(count){
 if(!Number.isInteger(count)||count<2||count>8)throw RangeError('Choose two to eight departures.')
}
export function requirePlan(plan){
 if(!Array.isArray(plan))throw TypeError('Missing timetable.')
 requireTrips(plan.length)
 if(plan.at(-1)!==end)throw RangeError('Keep the last trip at 9:50.')
 for(let i=0;i<plan.length;i++){
  if(!Number.isInteger(plan[i])||plan[i]<1||plan[i]<=(plan[i-1]??0))throw RangeError('Departures must be unique and in order.')
 }
}
export function regular(count){
 requireTrips(count)
 return Array.from({length:count},(_,k)=>Math.round((k+1)*end/count))
}
export function simulate(arrivals,capacity,plan){
 requireData(arrivals,capacity)
 requirePlan(plan)
 return trace(arrivals,capacity,plan)
}
function trace(arrivals,capacity,plan){
 let boarded=0,waiting=0,totalWait=0,peak=0,arrived=0,rideWait=0,longest=0,rollovers=0
 const fifo=[],log=[]
 for(let at=0;at<=end;at++){
  const before=waiting
  const incoming=arrivals[at]
  if(incoming)fifo.push({at,count:incoming})
  waiting+=incoming;arrived+=incoming
  const ready=waiting
  peak=Math.max(peak,ready)
  const trip=plan.indexOf(at)+1
  const take=trip?Math.min(capacity,waiting):0
  const detail=[]
  let need=take
  while(need){
   const group=fifo[0]
   const n=Math.min(need,group.count)
   const wait=(at-group.at)*minutes
   detail.push({arrival:group.at,riders:n,wait})
   rideWait+=n*wait;longest=Math.max(longest,wait)
   need-=n;group.count-=n
   if(!group.count)fifo.shift()
  }
  boarded+=take;waiting-=take
  if(trip&&waiting)rollovers++
  totalWait+=before*minutes
  log.push({at,before,incoming,ready,trip,take,waiting,boarded,arrived,totalWait,detail})
 }
 return {log,plan:plan.slice(),capacity,arrived,boarded,waiting,peak,totalWait,rideWait,longest,rollovers,
  seats:plan.length*capacity,mean:arrived?totalWait/arrived:null,meanBoarded:boarded?rideWait/boarded:null}
}
export function compare(a,b){
 const order=a.waiting-b.waiting||a.totalWait-b.totalWait||a.longest-b.longest
 if(order)return order
 for(let i=0;i<a.plan.length;i++)if(a.plan[i]!==b.plan[i])return a.plan[i]-b.plan[i]
 return 0
}
export function optimum(arrivals,capacity,trips){
 requireData(arrivals,capacity);requireTrips(trips)
 let best=null,count=0
 const chosen=[]
 function visit(from,left){
  if(!left){
   const item=trace(arrivals,capacity,[...chosen,end])
   count++
   if(!best||compare(item,best)<0)best=item
   return
  }
  for(let at=from;at<=end-left;at++){
   chosen.push(at);visit(at+1,left-1);chosen.pop()
  }
 }
 visit(1,trips-1)
 return {...best,count}
}
export function csv(result){
 const rows=[['time','new_arrivals','waiting_before_boarding','trip','seats','boarded_now','still_waiting','cumulative_boarded','observed_person_minutes']]
 for(const r of result.log)rows.push([clock(r.at),r.incoming,r.ready,r.trip||'',r.trip?result.capacity:0,r.take,r.waiting,r.boarded,r.totalWait])
 return rows.map(a=>a.join(',')).join('\r\n')+'\r\n'
}
export function readSchedule(raw){
 if(typeof raw!=='string'||raw.length>8192)throw RangeError('Use a small Boarding Bell JSON file.')
 const x=JSON.parse(raw)
 if(x?.version!==1)throw Error('This file needs a Boarding Bell version 1 plan.')
 requireData(x.arrivals,x.capacity);requirePlan(x.plan)
 return {arrivals:x.arrivals.slice(),capacity:x.capacity,plan:x.plan.slice()}
}
