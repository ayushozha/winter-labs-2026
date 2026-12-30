const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const dot=(x,y,r,col,stroke='none',w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const rect=(x,y,w,h,col,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+col+'"/>'
const path=(d,col,stroke='none',w=3)=>'<path d="'+d+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const txt=(s,x,y,n,col)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif" font-weight="900" fill="'+col+'">'+s+'</text>'
const at=(x,y,art,r=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+art+'</g>'
const sky=(c,d)=>'<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient></defs>'+rect(0,0,700,520,'url(#sky)')
const stars=(n,col,depth=510)=>repeat(n,i=>dot((i*317.37)%704,(i*i*72.3+44)%depth,.9+i%3,col))


function scene(s){
 const night='#182737',sand='#fff0cc',red='#cf371b',gold='#ffbb32'
 const kind=s.q[0]||0
 const offset=[0,-115,88,-24,0][kind]
 const center=350+offset
 const car=at(350+(s.off?196:0),394,rect(-114,6,228,59,'#241e2d66',27)+rect(-99,-13,43,64,night,10)+rect(56,-13,43,64,night,10)+path('M-100 25V-25L-70-89H70L100-25V25Z',red,night,6)+path('M-72-34L-55-77H55L72-34Z',night)+rect(-52,-73,40,35,'#4a7082',5)+rect(-97,17,194,14,night,5)+rect(-16,-14,32,25,sand,5)+txt(s.g,0,6,24,night)+repeat(2,i=>rect(-85+132*i,-16,38,19,gold,4)),s.off?16:offset/20)
 const horizon=path('M0 271V90H94L135 201L191 214L230 272H450L482 214L561 173L599 79H700V301Z','#ad4835')+path('M0 267V121H58L86 212L129 236L168 275H548L592 221L647 99H700V284Z','#7d3b3b')
 return sky('#50adb2','#ffda7a')+dot(457,152,74,'#ffdf84')+horizon+rect(0,269,700,270,'#da8246')+path('M'+(center-37)+' 269L22 520H678L'+(center+37)+' 269Z',night,sand,9)+repeat(6,i=>{
 const k=(i+(s.km%3)*.2)/6
 return rect(center-offset*k,273+k*214,5+k*8,7+k*22,sand,2)
 })+car+rect(24,21,652,53,night,14)+txt(s.q.length?s.q.map(i=>['1–3','1','1–2','2–3','3'][i]).join('   →   '):'FINISH',350,57,29,sand)+at(112,166,rect(-5,23,10,102,night)+rect(-85,-56,170,91,gold,9)+txt(['OPEN','SLOW','BEND','JUMP','SPRINT'][kind],0,-20,25,night)+txt(['1–3','1','1–2','2–3','3'][kind],0,17,34,night))+txt(s.km+' / '+s.m+' MI',350,502,32,sand)
}

export {scene}
