export const papers={A4:[210,297],Letter:[215.9,279.4],A3:[297,420],A5:[148,210]}
export const defaults={width:172,depth:104,height:32,paper:'A4'}
export function validate(s){
 return Object.hasOwn(papers,s.paper)&&[[s.width,20,500],[s.depth,20,500],[s.height,6,90]].every(([v,a,b])=>Number.isInteger(v)&&a<=v&&v<=b)
}
export function layout(s){
 if(!validate(s))throw new RangeError('Use whole millimetres in the displayed range')
 const {width:w,depth:d,height:h}=s
 const a=w+2*h,b=d+2*h
 const [short,long]=papers[s.paper],landscape=a>=b
 const [sw,sh]=landscape?[long,short]:[short,long]
 const factor=Math.min((sw-16)/a,(sh-31)/b)
 // The short side has extra room for the scale check in the footer.
 const alternate=Math.min((sh-16)/a,(sw-31)/b)
 const rotate=alternate>factor
 const scale=Math.max(factor,alternate)
 return {a,b,sw:rotate?sh:sw,sh:rotate?sw:sh,fits:scale>=1,scale}
}
export function shrink(s){
 const info=layout(s)
 if(info.fits)return s
 const fit=f=>({...s,width:Math.max(20,Math.floor(s.width*f)),depth:Math.max(20,Math.floor(s.depth*f)),height:Math.max(6,Math.floor(s.height*f))})
 let lo=0,hi=1
 for(let i=0;i<21;i++){
   const middle=(hi+lo)/2
   if(layout(fit(middle)).fits)lo=middle
   else hi=middle
 }
 return fit(lo)
}
export function tongue(s){
 return Math.min(18,s.height*.6,(s.depth-4)/2)
}
export function faces(s,progress){
 const w=s.width/2,d=s.depth/2,h=s.height,t=tongue(s),k=Math.min(4,h*.16,t*.4)
 const ramp=(a,b)=>Math.PI/2*Math.max(0,Math.min(1,(progress-a)/(b-a)))
 const first=ramp(0,.64),tab=ramp(.42,.8),end=ramp(.65,1)
 const C=Math.cos,S=Math.sin
 const rect=[[0,0],[1,0],[1,1],[0,1]]
 const result=[{kind:'floor',p:[[-w,-d,0],[w,-d,0],[w,d,0],[-w,d,0]]}]
 for(const sy of [-1,1]){
   const side=(x,v)=>[x,sy*(d+v*C(first)),v*S(first)]
   result.push({kind:'long',sign:sy,p:rect.map(([i,j])=>side(w*(2*i-1),h*j))})
   for(const sx of [-1,1]){
     const flap=(u,v)=>[sx*(w+u*C(tab)),sy*(d+v*C(first)-u*S(tab)*S(first)),v*S(first)+u*S(tab)*C(first)]
     result.push({kind:'tab',sign:sx,p:[[0,0],[t,k],[t,h-k],[0,h]].map(([u,v])=>flap(u,v))})
   }
 }
 for(const sx of [-1,1])result.push({kind:'end',sign:sx,p:rect.map(([i,j])=>[sx*(w+h*j*C(end)),d*(2*i-1),h*j*S(end)])})
 return result
}
export function pattern(s){
 const a=faces(s,0),cut=[],fold=[]
 const segment=(pt,other)=>'M'+pt.slice(0,2).map(n=>+n.toFixed(4)).join(' ')+'L'+other.slice(0,2).map(n=>+n.toFixed(4)).join(' ')
 const add=(output,v,i,j)=>output.push(segment(v[i],v[j]))
 const base=a[0].p
 for(let i=0;i<4;i++)add(fold,base,i,(i+1)%4)
 for(const {p,kind} of a.slice(1)){
   if(kind==='long')add(cut,p,2,3)
   if(kind==='end')for(let i=1;i<4;i++)add(cut,p,i,(i+1)%4)
   if(kind==='tab'){
     for(let i=0;i<3;i++)add(cut,p,i,i+1)
     add(fold,p,3,0)
   }
 }
 return {cut:cut.join(''),fold:fold.join('')}
}
export function sheet(s,mini=false){
 const {sw,sh,a,b,fits}=layout(s),{cut,fold}=pattern(s)
 const x=mini?a+8:sw,y=mini?b+8:sh
 if(!fits&&!mini)throw RangeError('Oversize layout')
 const box='viewBox="0 0 '+x+' '+y+'"'
 const base='<svg xmlns="http://www.w3.org/2000/svg" '+box+(mini?'':' width="'+x+'mm" height="'+y+'mm"')+'>'
 const legend='<g font-family="Arial,sans-serif" font-size="3" fill="#162d23">'+
   '<text x="9" y="'+(y-14)+'" font-weight="bold">Foldbench · '+s.width+' × '+s.depth+' × '+s.height+' mm</text>'+
   '<text x="9" y="'+(y-9)+'">Solid cut · Dashed fold</text>'+
   '<text x="'+(x-34)+'" y="'+(y-14)+'" text-anchor="middle">50 mm at 100%</text></g>'+
   '<path d="M'+(x-59)+' '+(y-11)+'v3m0 -1.5h50m0 -1.5v3" fill="none" stroke="#162d23" stroke-width=".25"/>'
 return base+'<title>Tray cut pattern</title><g fill="none" stroke="#162d23" stroke-width="'+(mini?.75:.26)+'" transform="translate('+x/2+' '+(y-(mini?0:15))/2+')">'+
  '<path d="'+cut+'"/><path stroke-dasharray="'+(mini?'4 3':'2.4 1.8')+'" d="'+fold+'"/></g>'+(mini?'':legend)+'</svg>'
}
