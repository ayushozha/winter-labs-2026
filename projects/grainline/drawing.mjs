import {letters,evaluate,mm} from './planner.mjs'
export const palette=['#ffd234','#76c5d1','#fffaf0','#ffa782','#cfc2eb','#add8a4']
const ink='#101d31',ox=79,oy=75
const text=(s,x,y,size,weight=560,anchor='start',fill=ink)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="'+weight+'" text-anchor="'+anchor+'" fill="'+fill+'">'+s+'</text>'
const rect=(x,y,w,h,fill,stroke='none',sw=1,rest='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+sw+'" '+rest+'/>'
const line=(x,y,x2,y2,w=2,c=ink)=>'<path d="M'+x+' '+y+'L'+x2+' '+y2+'" stroke-width="'+w+'" stroke="'+c+'" fill="none"/>'
const group=(x,y,content)=>'<g transform="translate('+x+' '+y+')">'+content+'</g>'
const label=p=>letters[p.part]+p.serial
function veneer(w,h){
 const lines=[]
 for(let i=-1;i<h/13+2;i++){
  const y=i*13+Math.sin(i*6.77)*3
  let path=''
  for(let x=0;x<=w;x+=5){
   const ripple=4*Math.sin(x/79+i*.18)+2*Math.sin(x/33+i*.27)
   const lift=32*Math.exp(-Math.pow((x-w*.67)/121,2))*Math.sin((y-h*.21)/58)
   const dip=15*Math.exp(-Math.pow((x-190)/130,2))*Math.cos((y-h*.57)/47)
   path+=(x?'L':'M')+x+' '+(y+ripple+lift+dip).toFixed(1)
  }
  lines.push('<path d="'+path+'" fill="none" stroke="#784822" stroke-width="1.15" opacity="'+(.17+.059*Math.sin(i)).toFixed(3)+'"/>')
 }
 return '<g clip-path="url(#stock)">'+lines.join('')+'</g>'
}
function rulers(w,h){
 let content=line(0,-19,w,-19)+line(-17,0,-17,h)
 for(let k=0;k<=w;k+=10){
  const major=k%100===0
  content+=line(k,-19,k,major?-42:k%50?-27:-33,major?2:1.1)
  if(major)content+=text(k,k,-49,19,640,'middle')
 }
 for(let k=0;k<=h;k+=10){
  const major=k%100===0
  content+=line(-17,k,major?-38:k%50?-25:-30,k,major?2:1.1)
  if(major)content+=text(k,-42,k+7,19,640,'end')
 }
 return content+text('mm',-51,h+31,17,590,'middle')
}
function grainArrow(x,y,vertical){
 return '<g transform="translate('+x+' '+y+') rotate('+(vertical?90:0)+')"><path d="M0 0h64m-15 -9 15 9 -15 9" fill="none" stroke="'+ink+'" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>'
}
function annotation(piece,p){
 const {x,y,w,h}=piece
 const broad=w>=2,tall=h>=2,turned=w!==p.wide
 const id=label(piece)
 let caption=text(id,19,tall?58:47,tall?48:35,825)
 if(broad){
  caption+=text(w*mm+' × '+h*mm,20,tall?99:80,23,625)
  if(tall){
   caption+=text(turned?'90°':'0°',20,154,22,575)
   caption+=grainArrow(turned?102:74,turned?117:147,turned)
  }
 }else if(tall)caption+=grainArrow(50,92,true)
 return group(x*mm,y*mm,caption)
}
export function board(plan,placements,mode='view',cursor=0){
 const {columns,rows,blocked,parts}=plan
 const w=columns*mm,h=rows*mm
 if(placements.length)evaluate(plan,placements)
 let inner=rect(0,0,w,h,'#efd2aa')
 const defs='<defs><clipPath id="stock">'+rect(0,0,w,h,'white')+'</clipPath>'+
 '<pattern id="defect" patternUnits="userSpaceOnUse" width="14" height="14"><rect width="14" height="14" fill="#c3ac94"/><path d="M-1 1L1 -1M0 14L14 0M13 15L15 13" stroke="#554131" stroke-width="2.3"/></pattern></defs>'
 for(const p of placements)inner+=rect(p.x*mm,p.y*mm,p.w*mm,p.h*mm,palette[p.part])
 inner+=veneer(w,h)
 for(const n of blocked){
  const x=n%columns*mm,y=Math.floor(n/columns)*mm
  inner+=rect(x,y,mm,mm,'url(#defect)','#594432',1.5)
  if(mode==='edit')inner+=group(x,y,'<circle cx="50" cy="50" r="23" fill="#fffaf0"/><path d="M40 40l20 20m0-20 -20 20" stroke="'+ink+'" stroke-width="4"/>')
 }
 for(let i=1;i<columns;i++)inner+=line(i*mm,0,i*mm,h,1.2,'#51453673')
 for(let i=1;i<rows;i++)inner+=line(0,i*mm,w,i*mm,1.2,'#51453673')
 for(const p of placements){
  inner+=rect(p.x*mm,p.y*mm,p.w*mm,p.h*mm,'none',ink,3)
  inner+='<g data-piece="'+label(p)+'">'+annotation(p,parts[p.part])+'</g>'
 }
 inner+=rect(0,0,w,h,'none',ink,3.2)
 if(mode==='edit')for(let k=0;k<columns*rows;k++){
  const x=k%columns*mm,y=Math.floor(k/columns)*mm
  const access='data-tile="'+k+'" role="button" tabindex="'+(cursor===k?0:-1)+'" aria-label="Block cell at '+x+', '+y+' mm" aria-pressed="'+blocked.includes(k)+'"'
  inner+=rect(x+1.4,y+1.4,97.2,97.2,'transparent','none',0,access)
 }
 const size='viewBox="0 0 '+(w+120)+' '+(h+113)+'"'
 const description=mode==='edit'?'aria-label="Mark blocked cells. Use arrows, then Space." role="group"':'role="img" aria-label="'+columns+' by '+rows+' cells, '+blocked.length+' blocked and '+placements.length+' pieces placed."'
 return '<svg xmlns="http://www.w3.org/2000/svg" '+size+' '+description+' font-family="Inter, Arial, sans-serif">'+defs+group(ox,oy,rulers(w,h)+inner)+'</svg>'
}
export function drawing(plan,answer,status){
 const {placed}=answer
 const verified=evaluate(plan,placed)
 const content=board(plan,placed)
 const width=Math.max(840,plan.columns*mm+120),height=plan.rows*mm+113
 const full=height+307+placed.length*37
 const subtitle=verified.fitted+' of '+verified.requested+' parts fitted. '+verified.remaining*mm*mm+' mm² clear area left.'
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+full+'" viewBox="0 0 '+width+' '+full+'" font-family="Arial,sans-serif">'
 svg+=rect(0,0,width,full,'#fffaf0')+text('Grainline',36,52,36,740)+text(status,width-36,50,22,640,'end')
 svg+=text(subtitle,36,91,23)
 svg+=content.replace('<svg ','<svg x="'+(width-(plan.columns*mm+120))/2+'" y="112" width="'+(plan.columns*mm+120)+'" height="'+height+'" ')
 const y0=height+156
 for(const [i,s] of ['Part','X (mm)','Y (mm)','Width (mm)','Height (mm)','Turn'].entries())svg+=text(s,34+i*(width-57)/6,y0,17,700)
 svg+=line(34,y0+16,width-34,y0+16)
 for(const [j,p] of placed.entries()){
  const row=[label(p),p.x*mm,p.y*mm,p.w*mm,p.h*mm,p.w!==plan.parts[p.part].wide?'90°':'0°']
  for(const [i,v] of row.entries())svg+=text(v,34+i*(width-57)/6,y0+48+j*37,20)
 }
 svg+=text('Upper-left origin. X moves right. Y moves down. Dimensions are in millimeters.',34,full-69,18)
 svg+=text('Planning guide only. Verify stock, grain, cutting margins and tool access separately.',34,full-35,17)
 return svg+'</svg>'
}
