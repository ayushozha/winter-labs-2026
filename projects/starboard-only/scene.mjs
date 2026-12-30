import {cause} from './rules.mjs'
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const dot=(x,y,r,col,stroke='none',w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const rect=(x,y,w,h,col,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+col+'"/>'
const path=(d,col,stroke='none',w=3)=>'<path d="'+d+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const txt=(s,x,y,n,col)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif" font-weight="900" fill="'+col+'">'+s+'</text>'
const at=(x,y,art,r=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+art+'</g>'
const sky=(c,d)=>'<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient></defs>'+rect(0,0,700,520,'url(#sky)')
const stars=(n,col,depth=510)=>repeat(n,i=>dot((i*317.37)%704,(i*i*72.3+44)%depth,.9+i%3,col))

const sea='#075670',sand='#fff2d7',red='#da4127',foam='#9af5e7'
// Pixel centre of a chart square (column 0 to 4, row 0 to 3).
const spot=(x,y)=>[116+119*x,97+110*y]
// A current square: brighter water and two chevrons pointing the way the sea runs (0 north, clockwise).
const stream=d=>rect(-56,-51,112,102,'#86e8ef33',12)+at(0,0,'<g class="flow">'+path('M-22-2L0-24L22-2M-22 24L0 2L22 24','none',foam,7)+'</g>',90*d)
const drum=path('M-17-30Q0-38 17-30V8Q0 16-17 8Z','#ffcb46',sand,4)+path('M-17-17Q0-9 17-17M-17-5Q0 3 17-5','none',red,4)+txt('+3',0,43,22,sand)
// Dotted foam along the squares the last current carried the boat across.
function wake(s){
 if(!s.wake.length)return ''
 const [dx,dy]=[[0,-1],[1,0],[0,1],[-1,0]][s.r],first=s.wake[0]
 const line=[[first%5-dx,Math.floor(first/5)-dy],...s.wake.map(i=>[i%5,Math.floor(i/5)]),[s.x,s.y]].map(([x,y])=>spot(x,y).join(' ')).join('L')
 return '<path d="M'+line+'" fill="none" stroke="'+sand+'" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 15" opacity=".85"/>'
}
// Drawn over the scene after a loss: a ring on the boat, or a cross on the edge it sailed over, and the
// reason beside the fuel reading.
function mark(s){
 const why=cause(s)
 if(!why)return ''
 const cx=Math.min(4,Math.max(0,s.x)),cy=Math.min(3,Math.max(0,s.y)),[x,y]=spot(cx,cy),ex=x+34*(s.x-cx),ey=y+30*(s.y-cy)
 const label={reef:'AGROUND',chart:'OFF THE CHART',fuel:'OUT OF FUEL'}[why],w=14*label.length+30
 return (why==='chart'?dot(ex,ey,26,sea,sand,5)+path('M'+(ex-11)+' '+(ey-11)+'l22 22m0-22l-22 22','none',sand,6):dot(x,y,47,'none',sand,5))+rect(660-w,480,w,34,red,17)+txt(label,660-w/2,504,20,sand)
}

function scene(s){
 const cell=(x,y,shape,r=0)=>at(...spot(x,y),shape,r)
 const tower=path('M-28 33L-14-35H14L28 33Z',sand)+path('M-21 0H21L25 19H-26Z',red)+rect(-20,-43,40,21,'#ffcb46')+path('M-29-43L0-61L29-43Z',red)+rect(-7,18,14,15,sea)
 return sky('#083c59','#069189')+repeat(64,i=>at(i*37%710,i*i*19%520,path('M-10 0Q-5 8 0 0Q6 8 12 0','none','#9af5e766',3)))+repeat(20,i=>cell(i%5,Math.floor(i/5),rect(-56,-51,112,102,'#86e8ef22',12)+(s.rocks.includes(i)?path('M-45 25L-16-30 6-10 15-27 42 25Z','#12334b',sand,4):'')+('^>v<'.includes(s.flow[i])?stream('^>v<'.indexOf(s.flow[i])):'')+(s.cans.includes(i)?drum:'')))+repeat(5,i=>txt('ABCDE'[i],116+119*i,34,26,sand))+repeat(4,i=>txt(i+1,27,101+110*i,26,sand))+cell(s.tx,s.ty,tower)+wake(s)+cell(s.x,s.y,path('M-23 35Q-31-11 0-41Q31-11 23 35Z',red,sand,6)+rect(-14,-4,28,22,sand,5)+path('M-22 47L-31 56M22 47L31 56','none',sand,5),90*s.r)+txt('FUEL   '+s.n,347,505,24,sand)
}

export {scene,mark,spot}
