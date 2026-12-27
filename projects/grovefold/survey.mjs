export const names=['Sample only','Pooled','Site forest','Spatial forest']
export const labels={avg:'Mean error in percentage points',first:'Estimated pair match in % · draw 1',truth:'Inventory pair match in %'}
export const scale=mode=>mode==='avg'?[2,4,6,10]:[5,10,15,25]
export const pp=value=>(value*100).toFixed(2)
export const pct=value=>(value*100).toFixed(1)+'%'
export const value=(r,b,s,mode)=>mode==='truth'?r.truth:r.runs[b][mode][s]
export const bin=(v,mode)=>scale(mode).filter(t=>v>=t/100).length
export const id=c=>String(c.x).padStart(2,'0')+'·'+String(c.y).padStart(2,'0')
export function neighbor(grid,selected,dx,dy){
  const current=grid[selected]
  let best=selected,distance=Infinity
  for(let j=0;j<grid.length;j++){
    const c=grid[j],x=c.x-current.x,y=c.y-current.y
    const along=dx*x+dy*y,side=dy*x-dx*y
    if(along<=0)continue
    const metric=along*along+side*side*3
    if(metric<distance){distance=metric;best=j}
  }
  return best
}
export function worst(cells,b,s){
  return cells.reduce((p,c,i)=>c.runs[b].avg[s]>cells[p].runs[b].avg[s]?i:p,0)
}
export function csv(cells,b,s){
  const headers='grid_x,grid_y,longitude_center,latitude_center,band,records,curbside,genera,budget,estimator,pair_match_inventory_pct,pair_match_draw1_pct,mean_abs_error_pp,prediction_sd_pp'
  const rows=cells.map(c=>{
    const r=c.runs[b]
    return [c.x,c.y,...c.center,c.fold,c.n,c.curb,c.genera,b,names[s],pp(c.truth),pp(r.first[s]),pp(r.avg[s]),pp(r.spread[s])].join(',')
  })
  return [headers,...rows].join('\r\n')+'\r\n'
}
