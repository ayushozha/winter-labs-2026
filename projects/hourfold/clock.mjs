export const utc = min=>new Date(min*60000).toISOString().slice(0,16)+'Z'
export function parse(wall){
 if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(wall))throw Error('Enter a date and a local time to the minute.')
 const n=Date.parse(wall+':00Z')/60000
 if(!Number.isInteger(n)||utc(n)!==wall+'Z')throw Error('Enter a valid local date and time.')
 if(wall.slice(0,4)<'2011'||wall.slice(0,4)>'2028')throw Error('Choose a year from 2011 through 2028.')
 return n
}
export const pad=n=>String(n).padStart(2,'0')
export function offset(minutes){
 const m=Math.abs(minutes)
 return 'UTC'+(minutes<0?'−':'+')+pad(Math.floor(m/60))+':'+pad(m%60)
}
export function resolve(db,zone,wall){
 const rows=Object.hasOwn(db.zones,zone)&&db.zones[zone]
 if(!rows)throw Error('Choose a supported time zone.')
 const n=parse(wall),found=[]
 let gap=null
 for(const [i,[left,minutes]] of rows.entries()){
  const right=rows[i+1]?.[0]??db.end
  const at=n-minutes
  if(at>=left&&at<right)found.push({instant:utc(at),offsetMinutes:minutes})
  if(i&&n>=left+rows[i-1][1]&&n<left+minutes){
   gap={from:utc(left+rows[i-1][1]).slice(0,-1),until:utc(left+minutes).slice(0,-1),
    minutes:minutes-rows[i-1][1]}
  }
 }
 if(!found.length&&!gap)throw Error('Outside the table. Try another date.')
 return {zone,wall,iana:db.iana,candidates:found,kind:['gap','unique','fold'][found.length],gap}
}
export function decision(state,index){
 if(!Number.isInteger(index)||!state.candidates[index])throw Error('Select a valid instant first.')
 return {...state,choice:state.kind==='unique'?'only':index===0?'earlier':'later',selected:state.candidates[index]}
}
