export const maxBytes=256*1024
const choices=[',',';','\t','|']
function split(text,sep){
 let rows=[],row=[],field='',quotes=false,closed=false
 function next(){
  if(field.length>300)throw Error('Keep each cell under 301 characters.')
  row.push(field.trim());field='';closed=false
  if(row.length>12)throw Error('Use at most 12 columns.')
 }
 function line(){
   next()
   if(row.length>1||row[0])rows.push(row)
   if(rows.length>2001)throw Error('Use up to 2,000 records per batch.')
   row=[]
 }
 for(let i=0;i<text.length;i++){
  const c=text[i]
  if(quotes){
   if(c==='"'){
    if(text[i+1]==='"'){field+='"';i++}
    else {quotes=false;closed=true}
   }else field+=c
  }else if(c===sep)next()
  else if(c==='\n')line()
  else if(c==='"'&&!closed&&!field.trim()){quotes=true;field=''}
  else if(c==='"'||(closed&&c!==' '))throw Error('A quote is out of place. Double inner quotes and wrap the full field.')
  else field+=c
 }
 if(quotes)throw Error('Close the last quoted field.')
 if(field||row.length||closed)line()
 return rows
}
export function parse(input){
 if(new TextEncoder().encode(input).length>maxBytes)throw Error('The CSV limit is 256 KiB.')
 const text=input.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').trim()
 if(!text||text.includes('\u0000')||text.includes('\uFFFD'))throw Error('Choose a UTF-8 CSV with a header row.')
 let quote=false,counts=choices.map(()=>0)
 for(let i=0;i<text.length;i++){
  const c=text[i]
  if(c==='"')quote=!quote
  if(!quote&&c==='\n')break
  if(!quote&&choices.includes(c))counts[choices.indexOf(c)]++
 }
 const best=Math.max(...counts)
 if(best<3||counts.filter(n=>n===best).length!==1)throw Error('Provide a clear separator and at least four columns for SKU, item, quantity and bin.')
 const sep=choices[counts.indexOf(best)]
 const [headers,...rows]=split(text,sep)
 if(headers.length<4||!rows.length)throw Error('Add a header and at least one inventory row.')
 if(headers.some(h=>!h||h.length>64)||new Set(headers.map(h=>h.toLowerCase())).size!==headers.length)throw Error('Use short, distinct names for every column.')
 const bad=rows.findIndex(r=>r.length!==headers.length)
 if(bad!==-1)throw Error('Record '+(bad+1)+' has '+rows[bad].length+' cells. Expected '+headers.length+'.')
 return {sep,headers,rows}
}
export function csv(rows){
 return rows.map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\r\n')
}
