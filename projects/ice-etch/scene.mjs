const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const dot=(x,y,r,col,stroke='none',w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const rect=(x,y,w,h,col,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+col+'"/>'
const path=(d,col,stroke='none',w=3)=>'<path d="'+d+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const txt=(s,x,y,n,col)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif" font-weight="900" fill="'+col+'">'+s+'</text>'
const at=(x,y,art,r=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+art+'</g>'
const sky=(c,d)=>'<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient></defs>'+rect(0,0,700,520,'url(#sky)')
const stars=(n,col,depth=510)=>repeat(n,i=>dot((i*317.37)%704,(i*i*72.3+44)%depth,.9+i%3,col))


function scene(s){
 const snow='#fffbd9',dark='#0c2646'
 return sky('#2b385a','#568493')+repeat(22,i=>at(i%2?39:659,i*23,path('M-85 54L0-122 82 54Z',i%3?dark:'#1f5254')+path('M-35-45L0-122 39-45 5-60Z',snow)))+stars(130,'#ffffffaa')+rect(109,18,482,482,snow,74)+rect(120,29,460,460,'#8dd2dc',68)+repeat(16,i=>at(185+i%4*110,95+110*(i>>2),rect(-50,-50,100,100,'#b3e4ed',25)+path('M-31 3L-2-26M-11 5L7-13','none','#e3fcff',6)+(s.stars.includes(i)?txt('★',0,27,83,'#eb851c'):'')))+at(185+s.x*110,95+s.y*110,dot(0,0,41,dark)+dot(0,3,35,snow)+rect(-40,-41,80,34,'#bd332e',14)+dot(0,-43,12,snow)+dot(-15,5,5,dark)+dot(15,5,5,dark)+path('M0 15l22 6-22 5Z','#e98224'))
}

export {scene}
