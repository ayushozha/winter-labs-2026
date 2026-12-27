export const names=['SKU','Item','Quantity','Bin']
const training=[
 ['sku','sku number','part no','stock code','product code','material id','item ref','part id','barcode','prod id','article number','catalog code','item number','item code','ref','style no'],
 ['title','details','description','line text','item','product','item name','item description','product name','part name','description text','article','label','product title','goods','name'],
 ['units','inventory','qty','quantity','stock on hand','count','available','on hand','balance','free units','unit count','pcs','stock qty','remaining','available qty','pieces'],
 ['bin','shelf','bay','slot','storage','storage id','warehouse bin','rack','aisle','location','position','depot','bin number','storage location','zone','shelf id']
]
export const sampleCount=training.flat().length
function tokens(s){
 const words=s.replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
 const features=new Map()
 for(let part of words){
  features.set('word:'+part,2.5)
  part='^'+part+'$'
  for(let i=0;i<part.length-1;i++){
   features.set(part.slice(i,i+2),.7)
   if(i<part.length-2)features.set(part.slice(i,i+3),1)
  }
 }
 return features
}
// Fit an instance-based header classifier with inverse document frequency weights.
export function fit(groups=training){
 const counts=new Map()
 const docs=groups.flatMap((g,y)=>g.map(label=>({y,label,t:tokens(label)})))
 for(const {t} of docs)for(const key of t.keys())counts.set(key,(counts.get(key)||0)+1)
 function vector(t){
  const v=new Map()
  let norm=0
  for(const [k,w] of t){
   const value=w*(1+Math.log((docs.length+1)/((counts.get(k)||0)+1)))
   norm+=value**2;v.set(k,value)
  }
  for(const [k,w] of v)v.set(k,w/Math.sqrt(norm))
  return v
 }
 const corpus=docs.map(d=>({...d,v:vector(d.t)}))
 return header=>{
  const v=vector(tokens(header))
  const ranks=groups.map(()=>({label:'none',sim:0}))
  for(const ex of corpus){
   let sim=0
   for(const [k,x] of ex.v)sim+=x*(v.get(k)||0)
   if(sim>ranks[ex.y].sim)ranks[ex.y]={label:ex.label,sim:Math.min(sim,1)}
  }
  return ranks
 }
}
const infer=fit()
export const tests=[
 x=>/^[a-z0-9][a-z0-9\/._-]{0,47}$/i.test(x),
 x=>Boolean(x)&&x.length<=140&&!/^[=+@\-]/.test(x)&&!/[\u0000-\u001f]/.test(x),
 x=>/^\d{1,7}$/.test(x),
 x=>/^[a-z0-9][a-z0-9 ._\/-]{0,31}$/i.test(x)
]
export function inspect(table){
 const {headers,rows}=table
 const profile=headers.map((header,k)=>{
  const examples=infer(header)
  const col=rows.slice(0,100).map(r=>r[k]).filter(Boolean)
  return tests.map((check,i)=>{
   const n=col.filter(x=>check(x)).length
   const fit=n/Math.max(1,col.length)
   return {...examples[i],fit,score:.72*examples[i].sim+.28*fit}
  })
 })
 // Global assignment keeps two different fields from claiming the same input.
 let best={score:-1},second={score:-1}
 function walk(columns,score){
  if(columns.length===4){
   if(score>best.score){second=best;best={columns,score}}
   else if(score>second.score)second={columns,score}
   return
  }
  for(let i=0;i<headers.length;i++){
   if(columns.includes(i))continue
   walk([...columns,i],score+profile[i][columns.length].score)
  }
 }
 walk([],0)
 const gap=best.score-second.score
 const weak=best.columns.some((k,i)=>profile[k][i].score<.53||profile[k][i].fit<.5)
 return {profile,columns:best.columns,competing:second.columns,gap,reason:gap<.08?'Two mappings fit almost equally well.':weak?'At least one field has weak header or value evidence.':''}
}
