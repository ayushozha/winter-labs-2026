export const seed={Delivery:['track parcel delivery','late courier tracking','parcel delivery tracking'],Billing:['invoice price receipt','invoice payment charge','payment receipt charge'],Account:['access profile login','password login access','password reset profile']}
export const words=s=>s.toLowerCase().match(/[a-z]+/g)||[]
export function classify(data,message){
 const classes=Object.entries(data).map(([key,rows])=>[key,words(rows.join(' '))])
 const vocab=new Set(classes.flatMap(([,tokens])=>tokens))
 const known=words(message).filter(token=>vocab.has(token))
 const values=classes.map(([key,tokens])=>[key,known.reduce((score,w)=>score+Math.log((1+tokens.filter(t=>t===w).length)/(tokens.length+vocab.size)),0)])
 const max=Math.max(...values.map(([,s])=>s))
 const weights=values.map(([key,s])=>[key,Math.exp(s-max)])
 const total=weights.reduce((sum,[,s])=>sum+s,0)
 const rankings=weights.map(([k,s])=>[k,s/total]).sort((a,b)=>b[1]-a[1])
 return {tokens:[...new Set(known)],rankings,label:rankings[0][1]===rankings[1][1]?'Uncertain':rankings[0][0]}
}
