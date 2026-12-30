const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const dot=(x,y,r,col,stroke='none',w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const rect=(x,y,w,h,col,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+col+'"/>'
const path=(d,col,stroke='none',w=3)=>'<path d="'+d+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const txt=(s,x,y,n,col)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif" font-weight="900" fill="'+col+'">'+s+'</text>'
const at=(x,y,art,r=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+art+'</g>'
const sky=(c,d)=>'<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient></defs>'+rect(0,0,700,520,'url(#sky)')
const stars=(n,col,depth=510)=>repeat(n,i=>dot((i*317.37)%704,(i*i*72.3+44)%depth,.9+i%3,col))


function scene(s){
 const bg='#163f2d',day='#fdf3cf'
 return sky('#386543',bg)+repeat(52,i=>at((126.3*i)%700,(i*i*57)%510,path('M0 0 Q-6 -39 38-40Q55 -10 0 0','#85ab5433'),i*113))+dot(350,264,181,'none','#aaca7d',4)+repeat(6,i=>{
  const r=i*Math.PI/3,v=s.a[i]
  return at(350+211*Math.sin(r),264-171*Math.cos(r),path('M0 -38Q-60 -73 -59-4Q-53 62 -7 51L6 51Q57 62 59-4Q60-72 0-38',v?'#ee5739':'#51735b',day,4)+path('M0-37Q-15-59 4-73','none',day,5)+path('M-2-51Q17-83 42-65Q34-43-2-51','#a7d464')+txt('ABCDEF'[i],0,23,54,day)+(v?txt('★',46,-30,48,'#ffdf51'):''))
 })+txt(s.a.filter(Boolean).length+' / 6',350,265,50,day)+txt('AWAKE',350,303,22,day)
}

export {scene}
