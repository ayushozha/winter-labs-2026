const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const dot=(x,y,r,col,stroke='none',w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const rect=(x,y,w,h,col,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+col+'"/>'
const path=(d,col,stroke='none',w=3)=>'<path d="'+d+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const txt=(s,x,y,n,col)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif" font-weight="900" fill="'+col+'">'+s+'</text>'
const at=(x,y,art,r=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+art+'</g>'
const sky=(c,d)=>'<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient></defs>'+rect(0,0,700,520,'url(#sky)')
const stars=(n,col,depth=510)=>repeat(n,i=>dot((i*317.37)%704,(i*i*72.3+44)%depth,.9+i%3,col))


function scene(s){
 const bone='#ffebcc',wood='#351e26',dark='#100f1b',scarlet='#dd4746',snow='#dad8de'
 const open=!s.n&&!s.breach
 const tree=path('M0-155L-42-76H-26L-66-16H66L26-76H42Z','#113438')+repeat(7,i=>dot((i%2?1:-1)*(12+i*3),-115+i*14,5,i%2?scarlet:bone))
 return sky(open?'#cf8351':'#151127',open?'#ffe3ba':'#7d6478')+dot(527,84,52,bone)+repeat(6,i=>at(31+136*i,370,tree,0,1.35))+path('M0 350Q220 302 700 355V520H0',snow)+stars(105,bone,359)+at(92,358,tree)+at(621,348,tree)+at(110+s.x*160,362,repeat(6,i=>at((i%2?1:-1)*12-i*s.v*6,i*14,rect(-6,0,12,14,dark,6),18*s.v)))+(!open?at(110+s.x*160,334,path('M-47 0Q-22-176 0-125Q38-149 50 0Z',dark)+dot(-13,-92,5,scarlet)+dot(13,-92,5,scarlet),0,s.breach?1.85:1):'')+repeat(5,i=>rect(20+i*160,0,18,465,wood))+rect(0,170,700,14,wood)+rect(0,448,700,90,wood)+rect(0,0,700,20,wood)+repeat(4,i=>at(110+160*i,22,path('M-80 0Q0 65 80 0','none',dark,7)+repeat(5,j=>dot(j*30-60,39-5*(j-2)**2,8,j%2?scarlet:bone))+txt('ABCD'[i],0,474,36,bone)))+(s.breach?path('M0 0H700V520H0','#a51f333d')+txt('INSIDE',350,284,64,bone):'')
}

export {scene}
