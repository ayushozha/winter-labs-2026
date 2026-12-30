const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const dot=(x,y,r,col,stroke='none',w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const rect=(x,y,w,h,col,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+col+'"/>'
const path=(d,col,stroke='none',w=3)=>'<path d="'+d+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const txt=(s,x,y,n,col)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif" font-weight="900" fill="'+col+'">'+s+'</text>'
const at=(x,y,art,r=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+art+'</g>'
const sky=(c,d)=>'<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient></defs>'+rect(0,0,700,520,'url(#sky)')
const stars=(n,col,depth=510)=>repeat(n,i=>dot((i*317.37)%704,(i*i*72.3+44)%depth,.9+i%3,col))


function scene(s){
 const dark='#0e1a38',gold='#ffc650',cream='#f8efd7'
 const up=s.t.every(x=>x===0)
 const hull=(i,col)=>at(146+204*i,up?245+20*Math.sin(i*3):371,(up?path('M-26-3L-10 175 1 145 21 187 27-3',gold)+path('M-13-3L0 106 13-3','#fff8dd'):'')+path('M-37-79L-64-30V0L-27-25H27L64 0V-30L37-79Z',col)+rect(-28,-29,56,26,dark)+path('M-38-22V-139Q-36-198 0-222Q36-198 38-139V-22Z',cream)+path('M-34-165Q-24-202 0-222Q26-200 34-165Z',col)+dot(0,-123,26,dark,col,6)+txt('ABC'[i],0,-114,28,cream)+rect(-38,-62,76,26,col)+(!up?rect(-52,8,104,18,dark):''))
 return sky('#0c1b3f','#25719c')+stars(127,'#fffcce',395)+repeat(27,i=>dot((i*169)%706,466+i*117%62,65,'#b9e7ee'))+repeat(3,i=>hull(i,['#f25c3e','#00bfa4','#8254da'][i]))+repeat(3,i=>at(147+204*i,71,rect(-62,-36,124,69,dark,19)+txt(s.t[i],0,20,54,s.held===i?gold:cream)))+txt(up?'LIFT OFF':'T  −  '+s.b,350,490,35,dark)
}

export {scene}
