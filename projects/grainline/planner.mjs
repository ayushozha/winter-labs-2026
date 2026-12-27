// The shop grid uses 100 mm cells. A blocked cell is missing or unusable material.
export const mm=100
export const letters='ABCDEF'
const integer=(n,lo,hi)=>Number.isSafeInteger(n)&&n>=lo&&n<=hi
function require(ok,why){if(!ok)throw new Error(why)}
export function cleanPlan(input){
 require(input?.version===1,'Choose a Grainline plan saved by this version.')
 const {columns,rows,blocked,parts}=input
 require(integer(columns,3,12)&&integer(rows,3,8),'Choose 3–12 columns and 3–8 rows.')
 require(Array.isArray(blocked)&&blocked.length<=columns*rows&&blocked.every(p=>integer(p,0,columns*rows-1)),'A blocked cell falls outside this sheet.')
 require(new Set(blocked).size===blocked.length,'Each blocked cell must appear once.')
 require(Array.isArray(parts)&&parts.length>0&&parts.length<=letters.length,'Enter one to six piece types.')
 const cutlist=parts.map(({wide,high,qty,lock},i)=>{
  const label='Piece '+letters[i]
  require(integer(wide,1,12)&&integer(high,1,12),label+' needs dimensions from 100 to 1200 mm in steps of 100 mm.')
  require(integer(qty,1,4),label+' needs a quantity from one to four.')
  require(typeof lock==='boolean',label+' is missing its grain setting.')
  return {wide,high,qty,lock}
 })
 require(cutlist.reduce((total,item)=>total+item.qty,0)<=12,'Keep the total at twelve parts or fewer.')
 return {version:1,columns,rows,blocked:[...blocked].sort((a,b)=>a-b),parts:cutlist}
}
export const sample=()=>cleanPlan({version:1,columns:10,rows:7,blocked:[8,9,27,28],parts:[
 {wide:5,high:3,qty:1,lock:true},
 {wide:5,high:4,qty:1,lock:true},
 {wide:3,high:3,qty:2,lock:true}
]})
export const rail=()=>cleanPlan({version:1,columns:10,rows:7,blocked:[14,34,54],parts:[
 {wide:7,high:2,qty:1,lock:true},
 {wide:3,high:3,qty:2,lock:true},
 {wide:4,high:4,qty:1,lock:true}
]})
export function tileIndices({x,y,w,h},columns){
 const cells=[]
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)cells.push((j+y)*columns+i+x)
 return cells
}
export function evaluate(plan,placed){
 const {columns,rows,blocked,parts}=cleanPlan(plan)
 require(Array.isArray(placed),'Missing placement list.')
 const unavailable=new Set(blocked)
 const used=parts.map(()=>0),seen=new Set()
 let area=0
 for(const {part,serial,x,y,w,h} of placed){
  const type=parts[part]
  require(integer(part,0,parts.length-1)&&integer(serial,1,type.qty)&&!seen.has([part,serial].join('.')),'Unknown part or duplicate label.')
  seen.add([part,serial].join('.'))
  require(type.wide===w&&type.high===h||!type.lock&&type.wide===h&&type.high===w,'Shape or grain mismatch.')
  require(integer(x,0,columns-w)&&integer(y,0,rows-h),'A placement extends off the sheet.')
  for(const n of tileIndices({x,y,w,h},columns)){
   require(!unavailable.has(n),'A piece overlaps another piece or a blocked cell.')
   unavailable.add(n)
  }
  used[part]++
  area+=w*h
 }
 const omitted=parts.flatMap((p,i)=>p.qty===used[i]?[]:[{name:letters[i],count:p.qty-used[i]}])
 const available=columns*rows-blocked.length
 return {area,available,remaining:available-area,percent:available?100*area/available:0,
  fitted:placed.length,requested:parts.reduce((n,p)=>n+p.qty,0),omitted}
}
export function calculate(input,budget=45000){
 require(integer(budget,0,100000),'Invalid search limit.')
 const plan=cleanPlan(input)
 const {columns,rows,blocked,parts}=plan
 const occupied=new Uint8Array(columns*rows)
 for(const q of blocked)occupied[q]=1
 const candidates=[]
 parts.forEach(({wide,high,lock},part)=>{
  const shapes=[[wide,high]]
  if(!lock&&wide!==high)shapes.push([high,wide])
  const options=[]
  for(const [w,h] of shapes)for(let y=0;y<=rows-h;y++)for(let x=0;x<=columns-w;x++){
   const cells=tileIndices({x,y,w,h},columns)
   if(!cells.some(i=>occupied[i]))options.push({part,x,y,w,h,cells})
  }
  candidates.push(options)
 })
 const jobs=parts.flatMap(({qty,wide,high},part)=>Array.from({length:qty},(_,k)=>({part,serial:k+1,area:wide*high})))
 jobs.sort((a,b)=>b.area-a.area||a.part-b.part||a.serial-b.serial)
 const chosen=[]
 const fits=choice=>!choice.cells.some(i=>occupied[i])
 function take({part,x,y,w,h,cells},serial){
  chosen.push({part,x,y,w,h,serial})
  for(const i of cells)occupied[i]=1
 }
 function undo({cells}){
  chosen.pop()
  for(const i of cells)occupied[i]=0
 }
 function result(placed){
  const locations=placed.slice().sort((a,b)=>a.part-b.part||a.serial-b.serial)
  return {placed:locations,...evaluate(plan,locations)}
 }
 for(const task of jobs){
  const first=candidates[task.part].find(fits)
  if(first)take(first,task.serial)
 }
 const firstFit=result(chosen)
 let best=firstFit
 chosen.length=0
 occupied.fill(0)
 for(const q of blocked)occupied[q]=1
 let visited=0,finished=firstFit.fitted===jobs.length,limited=false
 // Standard bounded enumeration. Copies of the same rectangle can trade labels freely,
 // so try their positions in increasing order, then skip any unmatched copies together.
 function search(i,area,start){
  if(finished||limited)return
  if(visited>=budget){limited=true;return}
  visited++
  if(chosen.length>best.fitted||chosen.length===best.fitted&&area>best.area){
   best=result(chosen)
   if(chosen.length===jobs.length){finished=true;return}
  }
  if(i===jobs.length||chosen.length+jobs.length-i<best.fitted)return
  const task=jobs[i],options=candidates[task.part]
  const next=jobs[i+1]?.part===task.part
  for(let k=start;k<options.length&&!limited&&!finished;k++){
   const opt=options[k]
   if(!fits(opt))continue
   take(opt,task.serial)
   search(i+1,area+task.area,next?k+1:0)
   undo(opt)
  }
  let j=i+1
  while(j<jobs.length&&jobs[j].part===task.part)j++
  search(j,area,0)
 }
 search(0,0,0)
 return {plan,best,firstFit,verified:!limited,visited,budget}
}
