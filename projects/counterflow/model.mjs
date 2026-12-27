export const first=1995,last=2025
export const fields=['SP.POP.0014.TO','SP.POP.1564.TO','SP.POP.65UP.TO','SP.POP.TOTL']
const fail=s=>{throw new Error(s)}
export function verify(d){
  if(!d||d.first!==first||d.last!==last||d.vintage!=='2026-12-16'||JSON.stringify(d.fields)!==JSON.stringify(fields))fail('Unexpected source version')
  if(!Array.isArray(d.economies)||d.economies.length!==217)fail('Incomplete country file')
  const seen=new Set()
  for(const row of d.economies){
    if(!row||!row.name||!row.region||!/^[A-Z0-9]{3}$/.test(row.id)||seen.has(row.id))fail('Duplicate or missing metadata')
    seen.add(row.id)
    if(!Array.isArray(row.counts)||row.counts.length!==31)fail('Incomplete history')
    for(const c of row.counts){
      if(!Array.isArray(c)||c.length!==4||!c.every(x=>Number.isSafeInteger(x)&&x>0))fail('Invalid population count')
      if(Math.abs(c[0]+c[1]+c[2]-c[3])>10)fail('Counts disagree')
    }
  }
  return d.economies
}
export function annual(row,year,raw=false){
  if(!Number.isInteger(year)||year<first||year>last)fail('Year outside the snapshot')
  const [child,working,older,population]=row.counts[year-first]
  const factor=raw?1:100/working
  return {year,child:child*factor,older:older*factor,both:(child+older)*factor,working,population}
}
export function profile(row,from,to,raw=false){
  if(from>=to)fail('End year must follow start year')
  const a=annual(row,from,raw),b=annual(row,to,raw)
  const child=b.child-a.child
  const older=b.older-a.older
  const both=b.both-a.both
  const offset=child*older<0?Math.min(Math.abs(child),Math.abs(older)):0
  const aging=child<0&&older>0
  const reversal=Math.sign(a.child-a.older)*Math.sign(b.child-b.older)<0
  return {row,a,b,child,older,both,offset,aging,reversal}
}
export function sequence(row,from,to,raw=false){
  if(from>=to)fail('Choose at least two years')
  return Array.from({length:to-from+1},(_,i)=>annual(row,from+i,raw))
}
export function compare(rows,from,to,tolerance=2,minimum=1e6,threshold=5){
  if(![minimum,tolerance,threshold].every(n=>Number.isFinite(n)&&n>=0))fail('Invalid comparison threshold')
  const eligible=rows.map(row=>profile(row,from,to)).filter(r=>Math.min(r.a.population,r.b.population)>=minimum)
  const close=eligible.filter(r=>Math.abs(r.both)<=tolerance)
  close.sort((a,b)=>b.offset-a.offset||a.row.id.localeCompare(b.row.id))
  const shifts=close.filter(r=>r.aging&&r.offset>=threshold)
  return {eligible,close,shifts}
}
export function profileData(row,from,to){
  const head=['economy_code','year','people_0_14','people_15_64','people_65_plus','total_population','age_0_14_per_100_15_64','age_65_plus_per_100_15_64','combined_per_100_15_64','projection_period']
  const years=sequence(row,from,to)
  return [head,...years.map(p=>[row.id,p.year,...row.counts[p.year-first],p.child,p.older,p.both,p.year>=2024?'yes':'no'])]
}
export function rankingData(screen,tol,min){
  const head=['economy_code','from','to','population_floor','total_tolerance','age_0_14_change','age_65_plus_change','combined_change','offset','within_tolerance','aging_offset_at_least_5']
  return [head,...screen.eligible.map(p=>[p.row.id,p.a.year,p.b.year,min,tol,p.child,p.older,p.both,p.offset,Number(screen.close.includes(p)),Number(screen.shifts.includes(p))])]
}
