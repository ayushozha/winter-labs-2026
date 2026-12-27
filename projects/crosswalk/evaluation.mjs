import {inspect} from './model.mjs'
const fixture=[
 ['sku id','desc','unit qty','shelf no'],
 ['stock keeping unit','merchandise name','onhand','warehouse location'],
 ['itemRef','lineText','available units','rack id'],
 ['ProductCode','full product name','stock quantity','storage bin'],
 ['vendor sku','material description','units in stock','pick location'],
 ['PartNo','part description','qty left','bin no'],
 ['article no','product details','unit balance','bay number'],
 ['material code','catalog title','remaining units','shelf number'],
 ['identity','goods description','in hand','depot location'],
 ['prod sku','line item name','total quantity','storage slot'],
 ['item id','full description','available stock','warehouse shelf'],
 ['reference no','item title','available count','position id']
]
function permutations(xs){
 if(xs.length<2)return [xs]
 return xs.flatMap(x=>permutations(xs.filter(y=>y!==x)).map(a=>[x,...a]))
}
export function evaluate(){
 const result={schemas:fixture.length,cases:0,accepted:0,held:0,mistaken:0}
 for(const schema of fixture)for(const p of permutations([0,1,2,3])){
  const headers=p.map(i=>schema[i])
  const rows=[['RP-01','Letter paper','22','F-01'],['RP-02','Card stock','61','F-02']].map(r=>p.map(i=>r[i]))
  const v=inspect({headers,rows})
  result.cases++
  if(v.reason)result.held++
  else if(v.columns.every((k,i)=>p[k]===i))result.accepted++
  else result.mistaken++
 }
 return result
}
