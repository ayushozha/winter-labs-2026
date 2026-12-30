const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const dot=(x,y,r,col,stroke='none',w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const rect=(x,y,w,h,col,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+col+'"/>'
const path=(d,col,stroke='none',w=3)=>'<path d="'+d+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const txt=(s,x,y,n,col)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif" font-weight="900" fill="'+col+'">'+s+'</text>'
const at=(x,y,art,r=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+art+'</g>'
const sky=(c,d)=>'<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient></defs>'+rect(0,0,700,520,'url(#sky)')
const stars=(n,col,depth=510)=>repeat(n,i=>dot((i*317.37)%704,(i*i*72.3+44)%depth,.9+i%3,col))


function scene(s){
 const ice='#d9f9fd',ink='#102451',fire='#ff9f43'
 function giant(){
  return dot(0,12,95,ice)+dot(-5,-88,72,ice)+rect(-77,-47,147,24,'#8e3c78',9)+dot(-32,-92,8,ink)+dot(16,-92,8,ink)+path('M-12-81L-71-74L-10-63Z',fire)+path('M-48-115L-25-106M9-106L35-119','none',ink,10)+repeat(3,k=>dot(-20,6+k*27,7,ink))
 }
 return sky('#142344','#8289c6')+dot(158,132,76,'#ffe9ae')+stars(106,ice)+repeat(10,i=>at(i*80,413,path('M-105 0L0-260 105 0Z',i%2?ink:'#345777'),0,.5+i%4*.18))+path('M0 389Q215 335 700 361V520H0',ice)+at(540,271,s.hp?giant():rect(-83,70,171,21,'#589fce',11))+at(141,349,path('M-58 10L-38-79Q0-132 39-79L61 10Z','#b53954',ink,7)+dot(0,-91,42,'#ba394f')+rect(-21,-100,54,24,ink,11)+dot(11,-89,4,ice)+dot(22,-89,4,ice)+rect(53,-83,49,56,fire,7)+dot(77,-56,12+s.c*5,'#ffee95'))+(s.q[0]==='X'?dot(341,230,42,ice)+dot(331,217,18,'#fff'):'')+txt('♥'.repeat(Math.max(0,s.h)),129,450,42,'#b53954')+txt(s.hp+' HP',557,450,36,ink)+repeat(s.q.length,i=>at(292+i*44,60,dot(0,0,17,i?ice:fire)+txt(s.q[i]==='X'?'!':'–',0,9,28,ink)))
}

export {scene}
