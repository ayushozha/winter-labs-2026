import {inspect,tests,names} from './model.mjs'
import {csv} from './parse.mjs'
export function proposal(quantity){
 const match=/^(\d{1,5})\s*(doz|dozen)$/i.exec(quantity)
 return match?String(Number(match[1])*12):null
}
export function issues(values){
 return ['Use a short SKU without spaces','Enter a plain item name','Use a whole count from 0 to 9999999','Enter the shelf or bin'].map((msg,i)=>tests[i](values[i])?'':msg).filter(Boolean)
}
export class Intake {
 constructor(input,book=new Map()){
  this.input=input
  this.book=book
  this.fields=null
  this.state='new'
  this.round=0
  this.items=[]
  this.events=[]
  this.key=JSON.stringify(input.headers)
 }
 log(action,note){
   this.events.push({step:this.events.length+1,action,note})
 }
 run(){
   if(this.state!=='new')return
   const {headers,rows}=this.input
   this.log('Profile source',rows.length+' rows. '+headers.length+' columns.')
   this.plan=inspect(this.input)
   this.log('Compare headers','Best assignment margin '+this.plan.gap.toFixed(3))
   const saved=this.book.get(this.key)
   if(saved){
     const fits=saved.every((k,i)=>this.plan.profile[k][i].fit>=.5)
     if(fits){this.align(saved,'Use confirmed mapping');return}
     this.plan.reason='Values differ from the saved mapping. Check the fields again.'
   }
   if(this.plan.reason){
    this.state='map'
    this.log('Ask for mapping',this.plan.reason)
   }else this.align(this.plan.columns,'Apply proposed mapping')
 }
 align(cols,action='Confirm mapping'){
   if(this.items.length&&this.events.some(x=>x.action==='Edit row'||x.action==='Omit row'))throw Error('Open the source again to discard edits and reassign fields.')
   if(cols.length!==4||new Set(cols).size!==4||cols.some(k=>!Number.isInteger(k)||k<0||k>=this.input.headers.length))throw Error('Choose four different input columns.')
   this.fields=cols.slice()
   if(action==='Confirm mapping')this.book.set(this.key,cols.slice())
   this.log(action,names.map((name,i)=>this.input.headers[cols[i]]+' → '+name).join(', '))
   this.items=this.input.rows.map((row,i)=>({id:i+1,values:cols.map(c=>row[c]),omit:false,errors:[]}))
   this.check()
 }
 check(){
   const groups=new Map()
   for(const r of this.items){
     r.errors=r.omit?[]:issues(r.values)
     if(r.omit||r.errors.length)continue
     const k=JSON.stringify([r.values[0].toUpperCase(),r.values[3].toUpperCase()])
     if(!groups.has(k))groups.set(k,[])
     groups.get(k).push(r)
   }
   for(const group of groups.values()){
    if(group.length<2)continue
    if(group.every(r=>r.values[1]===group[0].values[1]&&Number(r.values[2])===Number(group[0].values[2]))){
     for(const r of group.slice(1))r.errors.push('Repeat of row '+group[0].id)
    }else{
     const refs=group.slice(0,5).map(x=>x.id).join(', ')+(group.length>5?'…':'')
     for(const r of group)r.errors.push('Conflict in rows '+refs)
    }
   }
   this.round++
   this.state=this.hold.length?'review':this.good.length?'done':'empty'
   this.log('Check rows',this.good.length+' ready. '+this.hold.length+' held. '+this.dropped+' omitted.')
 }
 get hold(){return this.items.filter(r=>!r.omit&&r.errors.length)}
 get good(){return this.items.filter(r=>!r.omit&&!r.errors.length)}
 get dropped(){return this.items.filter(r=>r.omit).length}
 change(id,values){
   const r=this.items.find(x=>x.id===id)
   if(!r)throw Error('Row not found.')
   if(values!==null){
    if(!Array.isArray(values)||values.length!==4||values.some(x=>typeof x!=='string'))throw Error('Supply all four cells.')
    values=values.map(x=>x.trim())
    const problems=issues(values)
    if(problems.length)throw Error(problems.join('. ')+'.')
    this.log('Edit row',{id,before:r.values.slice(),after:values.slice()})
    r.values=values;r.omit=false
   }else{
    this.log('Omit row',{id,values:r.values.slice()});r.omit=true
   }
   this.check()
 }
 output(){
  if(this.state!=='done')throw Error('Resolve or omit all held rows before export.')
  const rows=this.good.map(r=>[r.values[0],r.values[1],String(Number(r.values[2])),r.values[3]])
  return csv([names,...rows])
 }
 audit(){
  return JSON.stringify({headers:this.input.headers,selected:this.fields,model:this.plan,events:this.events,records:this.items},null,2)
 }
}
