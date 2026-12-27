// Quantities are whole pieces or trays. Prices, costs and realized margins are integer cents.
// A weighted score is a hundredth of a cent, so ties can be compared exactly.
export const stock=[
  {label:'Rye loaves',unit:'loaves',yield:6,clear:26,rain:16,price:650,cost:250},
  {label:'Dinner rolls',unit:'rolls',yield:12,clear:36,rain:48,price:280,cost:85},
  {label:'Twists',unit:'twists',yield:8,clear:38,rain:15,price:425,cost:150}
]
const check=(v,hi=99999,lo=0)=>{if(!Number.isInteger(v)||v>hi||v<lo)throw new RangeError('Expected whole numbers between '+lo+' and '+hi)}
export function validate(items){
  if(!Array.isArray(items)||items.length!==3)throw new RangeError('Three products required')
  for(const item of items){
    check(item.yield,99,1)
    check(item.clear,999);check(item.rain,999)
    check(item.price);check(item.cost)
  }
}
export function usual(cap){
  check(cap,24)
  return [0,1,2].map(i=>Math.floor(cap/3)+Number(i<cap%3))
}
function planFor(items,x){
  const amounts=items.map(({yield:u},i)=>u*x[i])
  const row={x,amounts,trays:x.reduce((a,b)=>a+b,0)}
  for(const day of ['clear','rain']){
    let margin=0,left=0,short=0
    items.forEach((it,i)=>{
      const sell=Math.min(amounts[i],it[day])
      margin+=it.price*sell-it.cost*amounts[i]
      left+=amounts[i]-sell
      short+=it[day]-sell
    })
    row[day]={margin,left,short}
  }
  return row
}
export function score(p,r){return p.clear.margin*(100-r)+p.rain.margin*r}
function earlier(a,b){
  if(a.trays!==b.trays)return a.trays<b.trays
  if(a.x[0]!==b.x[0])return a.x[0]>b.x[0]
  return a.x[1]>b.x[1]
}
function best(plans,r){
  let current=plans[0],v=score(current,r)
  for(const plan of plans){
    const pv=score(plan,r)
    if(pv>v||pv===v&&earlier(plan,current)){current=plan;v=pv}
  }
  return current
}
export function makeBook(items=stock,cap=10){
  validate(items);check(cap,24)
  const plans=[]
  for(let i=0;i<=cap;i++)for(let j=0;j<=cap-i;j++)for(let k=0;k<=cap-i-j;k++)
    plans.push(planFor(items,[i,j,k]))
  const baseline=planFor(items,usual(cap))
  const steps=[]
  for(let r=0;r<=100;r++){
    const plan=best(plans,r)
    if(!steps.length||steps.at(-1).plan!==plan)steps.push({start:r,end:r,plan})
    else steps.at(-1).end=r
  }
  return {
    plans,steps,baseline,
    at(r){
      check(r,100)
      const interval=steps.find(i=>i.start<=r&&r<=i.end)
      const plan=interval.plan
      const value=score(plan,r),baseValue=score(baseline,r)
      return {plan,interval,value,baseValue,delta:value-baseValue,tied:plans.reduce((n,p)=>n+(score(p,r)===value),0)}
    }
  }
}
export const dollar=v=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:2}).format(Math.sign(v)*Math.floor((Math.abs(v)+50)/100)/100)
export function csv(book,r){
  const rows=[['Rain probability (%)','Rye trays','Roll trays','Twist trays','Clear margin (cents)','Rain margin (cents)','Expected margin (USD)','Clear leftovers','Rain leftovers','Clear unmet orders','Rain unmet orders']]
  for(const p of book.plans)rows.push([r,...p.x,p.clear.margin,p.rain.margin,(score(p,r)/10000).toFixed(4),p.clear.left,p.rain.left,p.clear.short,p.rain.short])
  return rows.map(row=>row.join(',')).join('\r\n')+'\r\n'
}
