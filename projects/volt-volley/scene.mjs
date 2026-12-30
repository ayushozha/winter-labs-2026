const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const dot=(x,y,r,col,stroke='none',w=3)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'"/>'
const rect=(x,y,w,h,col,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+col+'"/>'
const path=(d,col,stroke='none',w=3)=>'<path d="'+d+'" fill="'+col+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'
const txt=(s,x,y,n,col)=>'<text x="'+x+'" y="'+y+'" font-size="'+n+'" text-anchor="middle" font-family="Trebuchet MS,Arial,sans-serif" font-weight="900" fill="'+col+'">'+s+'</text>'
const at=(x,y,art,r=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+k+')">'+art+'</g>'
const sky=(c,d)=>'<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="'+c+'"/><stop offset="1" stop-color="'+d+'"/></linearGradient></defs>'+rect(0,0,700,520,'url(#sky)')
const stars=(n,col,depth=510)=>repeat(n,i=>dot((i*317.37)%704,(i*i*72.3+44)%depth,.9+i%3,col))
const dashed=(shape,gaps)=>shape.replace('/>',' stroke-dasharray="'+gaps+'"/>')

// Stages 1 to 3 draw as before. Spin stages light the side walls; free balls, misses and the finale add marks on top.
function scene(s,finale){
 const dark='#180e35',pink='#fa7294',gold='#ffce67',blue='#8cd5ff',glow='#fffbd4'
 const px=x=>102+124*x
 const done=!s.t.length&&!s.miss,free=s.t[0]<0&&!s.miss,walls='spin' in s
 // The comet's line from the paddle to the lantern row, bouncing once when the aim leaves the court.
 const ray=(from,a)=>{
  const land=px(a<0?-a:a>4?8-a:a)
  let turn=''
  if(a<0||a>4){
   const edge=a<0?0:4,bar=a<0?38:662,out=Math.abs(bar-px(from))
   // With the walls lit the line folds against the bar. Earlier stages keep their bounce on the edge lane.
   turn=walls?'L'+bar+' '+Math.round(426-284*out/(out+Math.abs(bar-land))):'L'+px(edge)+' '+(426-284*Math.abs((edge-from)/(a-from)))
  }
  return 'M'+px(from)+' 426'+turn+'L'+land+' 142'
 }
 let track=''
 if(s.last){
  const [from,a,,spin]=s.last
  const line=ray(from,a)+' V426'
  // When spin bent the shot, a dotted line shows where the tilt alone was pointing.
  track=(spin?dashed(path(ray(from,a-spin),'none',blue,4),'2 12'):'')+path(line,'none',gold,4)+'<circle r="14" fill="#fffbd4"><animateMotion dur=".62s" path="'+line+'" fill="freeze"/></circle>'
 }
 const lane=i=>rect(-54,36,108,440,s.t[0]===i?'#fed98033':'#af8cd51c',44)+dot(0,114,44,s.t[0]===i?gold:s.lights.includes(i)?pink:dark,blue,4)+txt(i+1,0,129,42,s.t[0]===i?dark:blue)+(free?dashed(dot(0,114,53,'none',gold,4),'9 10'):'')
 const cross=s.miss?at(px(s.x),114,path('M-19 -19L19 19M19 -19L-19 19','none',glow,9)):''
 const drift=s.spin&&!s.miss?'<g transform="translate('+px(s.x)+' 426) scale('+s.spin+' 1)">'+path('M25 -9l9 9l-9 9M40 -9l9 9l-9 9','none',glow,4)+'</g>'+txt('spin',px(s.x)+38*s.spin,404,22,glow):''
 return sky(dark,'#621d64')+stars(72,'#fcd7ff')+repeat(5,i=>at(px(i),0,lane(i)))+(walls?rect(30,36,8,440,'#8cd5ff77',4)+rect(662,36,8,440,'#8cd5ff77',4):'')+track+cross+drift+(!s.last?dot(px(s.x),418,15,gold):'')+rect(px(s.x)-59,439,118,24,blue,12)+txt('2027',350,310,90,done&&finale?gold:'#ffffff33')+(done?repeat(5,i=>at(px(i),219+i%2*134,repeat(9,j=>at(0,0,rect(0,17,6,39,j%2?blue:pink,3),j*40)))):'')
}

export {scene}
