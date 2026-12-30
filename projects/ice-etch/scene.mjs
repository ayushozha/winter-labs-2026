const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const dot=(x,y,r,col,stroke='none',w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const rect=(x,y,w,h,col,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+col+'"/>'
const path=(d,col,stroke='none',w=3)=>'<path d="'+d+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const txt=(s,x,y,n,col)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif" font-weight="900" fill="'+col+'">'+s+'</text>'
const at=(x,y,art,r=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+art+'</g>'
const sky=(c,d)=>'<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient></defs>'+rect(0,0,700,520,'url(#sky)')
const stars=(n,col,depth=510)=>repeat(n,i=>dot((i*317.37)%704,(i*i*72.3+44)%depth,.9+i%3,col))

const snow='#fffbd9',dark='#0c2646',gold='#eb851c',water='#1b4a72',glow='#ffd76a'
const px=k=>185+k%4*110,py=k=>95+110*(k>>2)
const star=col=>txt('★',0,27,83,col)
const skater=dot(0,0,41,dark)+dot(0,3,35,snow)+rect(-40,-41,80,34,'#bd332e',14)+dot(0,-43,12,snow)+dot(-15,5,5,dark)+dot(15,5,5,dark)+path('M0 15l22 6-22 5Z','#e98224')
const ripple=y=>path('M-30 '+y+'q7.5-9 15 0t15 0t15 0t15 0','none','#b3e4ed',5)
// What sits on one tile besides a star, in the order it is stacked.
const cracked=rect(-50,-50,100,100,'#7fbfd4',25)+path('M-48-10L-20-4-27 21-3 12 11 34 8 48M-20-4L-8-27 16-22 30-47M-3 12L27 5 48 14','none',dark,5)
const hole=rect(-45,-45,90,90,water,32)+ripple(-12)+ripple(18)
const mound=rect(-44,26,88,14,'#7fbfd4',7)+path('M-44 34C-40 12-26-2-10-10C0-30 26-30 32-8C42 0 46 16 44 34Z',snow,dark,5)+path('M-24 20C-14 8-2 4 10 6M8-10c8-6 15-3 18 4','none','#b9cfd6',5)+dot(-30,-30,4,'#e3fcff')+dot(38,-34,3,'#e3fcff')
// The pond with whatever cell(k) puts on tile k.
const pond=cell=>sky('#2b385a','#568493')+repeat(22,i=>at(i%2?39:659,i*23,path('M-85 54L0-122 82 54Z',i%3?dark:'#1f5254')+path('M-35-45L0-122 39-45 5-60Z',snow)))+stars(130,'#ffffffaa')+rect(109,18,482,482,snow,74)+rect(120,29,460,460,'#8dd2dc',68)+repeat(16,i=>at(px(i),py(i),rect(-50,-50,100,100,'#b3e4ed',25)+path('M-31 3L-2-26M-11 5L7-13','none','#e3fcff',6)+cell(i)))

// fx is optional and only adds short-lived motion: {from:{x,y},lit:[cells]} for the slide that just ended.
function scene(s,fx){
 const here=s.x+4*s.y,{drifts=[],thin=[],open=[]}=s
 const tiles=pond(i=>(open.includes(i)?hole:thin.includes(i)?cracked:'')+(drifts.includes(i)?mound:'')+(s.stars.includes(i)?star(gold):''))
 if(s.fell)return tiles+at(px(here),py(here),at(0,2,skater,-8,.72)+rect(-37,17,74,25,water,12)+ripple(18)+dot(-41,-30,6,'#e3fcff')+dot(43,-24,5,'#e3fcff')+dot(30,-41,4,'#e3fcff'))
 const body=at(px(here),py(here),skater)
 if(!fx)return tiles+body
 const from=fx.from.x+4*fx.from.y
 return tiles+'<path class="fx trail" d="M'+px(from)+' '+py(from)+'L'+px(here)+' '+py(here)+'"/>'+fx.lit.map(k=>'<g class="fx pop">'+at(px(k),py(k),star(gold))+'</g>').join('')+'<g class="glide" style="--dx:'+(px(from)-px(here))+'px;--dy:'+(py(from)-py(here))+'px">'+body+'</g>'
}

// End screen: one etched star per stage (large for the fewest slides, small for a clear) and lanterns in the trees.
function finale(marks){
 const ring=[1,2,7,11,14,13,8,4],lamp=(x,y)=>dot(x,y,22,glow+'44')+dot(x,y,13,glow+'77')+dot(x,y,7,glow)
 return pond(i=>{const m=marks[ring.indexOf(i)];return m?at(0,0,star(gold),0,m>1?1:.5):''})+repeat(10,i=>lamp(i%2?622:78,62+(i>>1)*98+i%2*26))+at(350,260,skater,0,1.3)
}

export {scene,finale}
