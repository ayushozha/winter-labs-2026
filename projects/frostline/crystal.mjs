// One arm in a 1000 × 1000 design square. Up is zero degrees.
export const palette=['#a9eaff','#d4b0ff','#ffaba4','#adffd3','#fff1c8']
export const initial={form:0,branches:6,span:88,lace:76,ink:0,seed:0xA7F9C2,strokes:[]}
export const rnd=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
export function vary(s){
  const r=rnd(s.seed)
  return {...s,seed:Math.floor(r()*16777216),branches:3+Math.floor(r()*7),span:37+Math.floor(r()*64),lace:15+Math.floor(r()*86)}
}
const pt=(x,y)=>Number(x.toFixed(2))+','+Number(y.toFixed(2))
const ray=(a,b)=>'M'+pt(...a)+'L'+pt(...b)
const route=(a,closed=true)=>'M'+a.map(x=>pt(...x)).join('L')+(closed?'Z':'')
function plate(x,y,r){
  return route(Array.from({length:6},(_,i)=>[x+r*Math.sin(i*Math.PI/3),y+r*Math.cos(i*Math.PI/3)]))
}
export function arm(s){
  const {branches:n,span,lace,form,seed}=s,r=rnd(seed),size=span/100,depth=lace/100
  let ice=route([[0,0],[-3,-382],[0,-478],[3,-382]]), threads='', marks=''
  const layers=Math.ceil(5*depth)
  for(let i=0;i<=layers;i++){
    const h=20+15*i
    threads+=ray([0,-h],[.8660254*h,-h/2])
  }
  for(let i=0;i<n;i++){
    const t=i/(n-1),h=108+320*t,len=(72+126*Math.sin(.28+3.15*t))*(.85+.25*r())*size
    if(form===1||i===1||i===n-2){
      const radius=(form===1?Math.min(38,151/n):13)*(.5+size)
      ice+=plate(0,-h,radius)
      if(depth>.5)threads+=plate(0,-h,radius*.68)
    }
    for(const side of [-1,1]){
      const b=(p,q=0)=>[side*(.8660254*p+q*.5),-h-p*.5+.8660254*q]
      const off=(len/6)*(1-.5*t)
      if(form===2){
        ice+=route([b(0),b(.53*len,-off),b(len),b(.53*len,off)])
        for(let j=0;j<layers;j++)threads+=route([b(0),b(.53*len,-off*j/6),b(len),b(.53*len,off*j/6)])
        continue
      }
      const thick=1+3*size*(1-.6*t)
      ice+=route([b(0,-thick),b(len*.75,-thick*.5),b(len),b(len*.75,thick*.5),b(0,thick)])
      if(form===1){
        ice+=plate(...b(len),len*.19)
        for(let k=1;k<=layers;k++)threads+=plate(...b(len),len*(.19-.03*k))
      }else{
        let needles=Math.floor(len*depth/11)
        for(let j=1;j<=needles;j++){
          const frac=j/(needles+1),u=len*frac
          const l=Math.min(len*.39,260/n)*(1-.82*frac)*(.7+.4*r())
          for(const sign of [-1,1]){
            const tip=b(u+l*.5,sign*l*.866)
            threads+=route([b(u-1.1),tip,b(u+1.1)])
            if(l>21&&depth>.65)threads+=ray(b(u+l*.28,sign*l*.49),b(u+l*.56,sign*l*.49))
          }
        }
      }
    }
  }
  for(const path of s.strokes)if(path.length>1)marks+=route(path,false)
  return {ice,threads,marks}
}
export function six(s){
  const a=arm(s)
  const content='<path stroke-width="2.2" d="'+a.ice+'"/><path stroke-width="1.1" d="'+a.threads+'"/>'+
    (a.marks?'<path stroke-width="3.4" d="'+a.marks+'"/>':'')
  return Array.from({length:6},(_,i)=>'<g transform="rotate('+i*60+')">'+content+'</g>').join('')
}
export function svg(s){
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000" width="1200" height="1200"><title>Frostline crystal</title>'+
    '<g stroke="'+palette[s.ink]+'" stroke-linecap="round" stroke-linejoin="round" fill="none">'+six(s)+'</g></svg>'
}
export function radial(x,y){
  const factor=480/Math.max(480,Math.hypot(x,y))
  return [x*factor,y*factor]
}
export function valid(s){
  const int=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
  return !!s&&int(s.form,0,2)&&int(s.branches,2,9)&&int(s.span,20,100)&&int(s.lace,0,100)&&
    int(s.ink,0,palette.length-1)&&int(s.seed,0,0xffffff)&&Array.isArray(s.strokes)&&s.strokes.length<=50&&
    s.strokes.every(a=>Array.isArray(a)&&a.length<=540&&a.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.hypot(...p)<481))
}
