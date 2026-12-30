const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const dot=(x,y,r,col,stroke='none',w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const rect=(x,y,w,h,col,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+col+'"/>'
const path=(d,col,stroke='none',w=3)=>'<path d="'+d+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const txt=(s,x,y,n,col)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif" font-weight="900" fill="'+col+'">'+s+'</text>'
const at=(x,y,art,r=0,k=1,more='')=>'<g'+more+' transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+art+'</g>'
const sky=(c,d)=>'<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient></defs>'+rect(0,0,700,520,'url(#sky)')
const stars=(n,col,depth=510)=>repeat(n,i=>dot((i*317.37)%704,(i*i*72.3+44)%depth,.9+i%3,col))
const owl=day=>path('M-22-18L-25-37L-10-28Q0-32 10-28L25-37L22-18Q31 10 13 27Q0 33-13 27Q-31 10-22-18Z','#7b5a3c',day,4)+dot(-10,-12,9,day)+dot(10,-12,9,day)+dot(-9,-12,4,'#2c2e19')+dot(9,-12,4,'#2c2e19')+path('M-4-3L4-3L0 5Z','#ffdf51')+path('M-9 14Q-5 19 0 14Q5 19 9 14','none',day,3)
const snow=path('M-58-16Q-60-72 0-38Q60-72 58-16Q44-34 30-18Q15-34 0-20Q-15-34-30-18Q-44-34-58-16','#e8f6fb')
const guard=day=>'<circle cy="-6" r="76" fill="none" stroke="'+day+'" stroke-width="3" stroke-dasharray="3 11" stroke-linecap="round"/>'

// fresh marks the render right after a tap, so the page can animate what flipped; dawn is the finale sky.
function scene(s,fresh=false,dawn=false){
 const bg='#163f2d',day='#fdf3cf',o=s.o??-1,f=s.f||'',m=fresh&&s.m||{hit:[],kept:-1,from:-1}
 const spot=i=>[350+211*Math.sin(i*Math.PI/3),264-171*Math.cos(i*Math.PI/3)]
 const [ox,oy]=spot(Math.max(o,0)),[px,py]=spot(m.from<0?Math.max(o,0):m.from)
 return (dawn?sky('#f0a55c','#2c5a3c')+dot(350,264,150,'#ffdf5144'):sky('#386543',bg))+repeat(52,i=>at((126.3*i)%700,(i*i*57)%510,path('M0 0 Q-6 -39 38-40Q55 -10 0 0','#85ab5433'),i*113))+dot(350,264,181,'none','#aaca7d',4)+repeat(6,i=>{
  const [x,y]=spot(i),v=s.a[i],cold=f.includes('ABCDEF'[i])
  return at(x,y,'<g'+(m.hit.includes(i)?' class="hit"':i===m.kept?' class="kept"':'')+'>'+path('M0 -38Q-60 -73 -59-4Q-53 62 -7 51L6 51Q57 62 59-4Q60-72 0-38',v?'#ee5739':'#51735b',cold?'#bfe9f7':day,4)+(cold?snow:'')+path('M0-37Q-15-59 4-73','none',day,5)+path('M-2-51Q17-83 42-65Q34-43-2-51','#a7d464')+txt('ABCDEF'[i],0,23,54,day)+(v?txt('★',46,-30,48,'#ffdf51'):'')+(i===o?guard(day):'')+'</g>',0,1,cold?'':' data-t="'+i+'"')
 })+(o<0?'':at(ox-46,oy-46,'<g'+(m.from<0?'':' class="owl" style="--dx:'+(px-ox).toFixed(1)+'px;--dy:'+(py-oy).toFixed(1)+'px"')+'>'+owl(day)+'</g>',0,1,f.includes('ABCDEF'[o])?'':' data-t="'+o+'"'))+txt(s.a.filter(Boolean).length+' / 6',350,265,50,day)+txt('AWAKE',350,303,22,day)
}

export {scene}
