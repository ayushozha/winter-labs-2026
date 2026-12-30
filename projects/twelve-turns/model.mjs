export const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
export const seed=()=>[
 {title:'Read twelve novels',why:'Trade stories with my sister.',log:{0:['Done','Finished the first book.'],1:['On track','Halfway through.']}},
 {title:'Take a Sunday walk',why:'Make space for a slower morning.',log:{0:['On track','Walked to the park.'],1:['Off track','Try earlier next month.']}},
 {title:'Draw a street each week',why:'See the details in my neighborhood.',log:{0:['Done','Four sketches.']}}
]
export function progress(rows){
 const checks=rows.flatMap(row=>Object.values(row.log))
 const positive=checks.filter(([s])=>s==='On track'||s==='Done').length
 return {checked:checks.length,score:checks.length?Math.round(positive/checks.length*100):0}
}
