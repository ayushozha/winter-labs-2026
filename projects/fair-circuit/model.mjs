// Rooms are 0–2. Blocked slots are -1 for none, otherwise round * 3 + room.
export function demo(){
  return {
    rooms:[{name:'Paper lab',seats:3},{name:'Stargazing',seats:3},{name:'Plant press',seats:2}],
    people:[
      ['Fern',0,1,-1],['Pip',1,0,-1],['Lark',0,2,-1],['Mira',1,0,4],
      ['Jules',2,1,-1],['Rowan',1,2,-1],['Sage',2,0,0],['Vale',0,1,-1]
    ].map(([name,first,second,block])=>({name,first,second,block})),
    draw:1
  }
}
function validate(data){
  const {rooms,people,draw}=data
  if(!Number.isInteger(draw)||draw<1||draw>9999)throw Error('Choose a draw from 1 to 9999.')
  if(rooms.length!==3||!people.length||people.length>12)throw Error('Use three workshops and 1 to 12 students.')
  for(const group of [rooms,people]){
    const names=new Set()
    for(const row of group){
      if(!/^[a-z][a-z 0-9-]{0,15}$/i.test(row.name)||row.name.trim()!==row.name)
        throw Error('Use 1 to 16 letters, numbers, spaces or dashes. Begin each name with a letter.')
      const name=row.name.toLowerCase()
      if(names.has(name))throw Error('Give each workshop and each student a distinct name.')
      names.add(name)
    }
  }
  if(rooms.some(r=>!Number.isInteger(r.seats)||r.seats<1||r.seats>12))
    throw Error('Allow 1 to 12 seats per round in each room.')
  for(const {first,second,block} of people) {
    if(![0,1,2].includes(first)||![0,1,2].includes(second)||first===second)
      throw Error('Choose two different preferences for each student.')
    if(!Number.isInteger(block)||block< -1||block>5)throw Error('Choose a valid unavailable slot.')
  }
}

// This deterministic shuffle chooses between tied schedules. It is not a uniform lottery.
function deck(seed){
  let state=seed
  return array=>{
    for(let i=array.length-1;i>0;i--){
      state=(Math.imul(1664525,state)+1013904223)>>>0
      const j=Math.floor((state/4294967296)*(i+1))
      ;[array[i],array[j]]=[array[j],array[i]]
    }
    return array
  }
}
const pairs=[[0,1],[0,2],[1,0],[1,2],[2,0],[2,1]]
export function solve(data){
  validate(data)
  const {rooms,people,draw}=data
  const n=people.length, capacity=rooms.map(r=>Math.min(r.seats,n))
  const shortage=n-capacity.reduce((a,b)=>a+b)
  if(shortage>0)return {ok:false,shortage,reason:'Add '+shortage+' seat'+(shortage===1?'':'s')+' per round to cover '+n+' students.'}
  if(capacity.reduce((sum,k)=>sum+Math.min(2*k,n),0)<2*n){
    const busiest=capacity.indexOf(Math.max(...capacity))
    return {ok:false,shortage:0,reason:'Each student can visit '+rooms[busiest].name+' only once. Increase capacity in another workshop.'}
  }
  const shuffle=deck(draw)
  const order=shuffle(people.map((p,i)=>i))
  const weight=n+1
  const options=order.map(id=>{
    const {first,second,block}=people[id]
    return shuffle(pairs.filter(([a,b])=>block!==a&&block!==b+3)
      .map(pair=>({pair,value:Number(pair.includes(first))*weight+Number(pair.includes(second))})))
  })
  const memo=Array.from({length:n},()=>new Map())
  const remaining=[...capacity,...capacity]
  function best(i){
    if(i===n)return {score:0}
    const key=remaining.reduce((s,v)=>s*13+v,0)
    if(memo[i].has(key))return memo[i].get(key)
    let answer=null
    for(const {pair,value} of options[i]){
      const a=pair[0],b=pair[1]+3
      if(!remaining[a]||!remaining[b])continue
      remaining[a]--
      remaining[b]--
      const next=best(i+1)
      remaining[a]++
      remaining[b]++
      if(next&&(!answer||value+next.score>answer.score))answer={score:value+next.score,pair,next}
      if(answer?.score===(n-i)*(weight+1))break
    }
    memo[i].set(key,answer)
    return answer
  }
  let result=best(0)
  if(!result)return {ok:false,shortage:0,reason:'The available seats conflict with blocked slots. Review room limits and requests.'}
  const score=result.score
  const assignments=Array(n)
  for(const id of order){
    assignments[id]=result.pair.slice()
    result=result.next
  }
  return {ok:true,assignments,first:Math.floor(score/weight),second:score%weight}
}
export function rank(person,room){
  return person.first===room?1:person.second===room?2:3
}
export function toCsv(data){
  const result=solve(data)
  if(!result.ok)throw Error('Only complete rotations can be exported.')
  const rows=['student,round_1,preference_1,round_2,preference_2,draw']
  data.people.forEach((p,i)=>{
    const [a,b]=result.assignments[i]
    rows.push([p.name,data.rooms[a].name,rank(p,a),data.rooms[b].name,rank(p,b),data.draw].join(','))
  })
  return rows.join('\r\n')+'\r\n'
}
