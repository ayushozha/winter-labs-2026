// Five lanes, numbered 0 to 4. A stage lists the lantern to light on each return; -1 is a free ball.
// Stages 1 to 3 are plain rallies. From stage 4 the comet keeps spin, and stages 7 and 8 add free balls.
const rallies=[[1,1,2],[4,3,3,4],[2,1,3,4,3],[1,3,3,1,0],[3,3,1,1,4],[0,1,1,0,1,4],[3,2,-1,1,4],[-1,4,2,-1,3,0,2]]
const stages=rallies.length
const tilts=[-1,1,0,2,-2]
const names=['Left','Right','Straight','Bank +2','Bank −2']
const side=n=>n>0?'right':'left'
const start=l=>({x:2,t:rallies[l].slice(),last:null,miss:false,lights:[],...(l>2&&{spin:0})})
const labels=()=>names.slice()
const step=(s,i)=>{
 const spin=s.spin||0
 const aim=s.x+tilts[i]+spin
 const x=aim<0?-aim:aim>4?8-aim:aim
 const miss=s.t[0]>=0&&x!==s.t[0]
 // A miss keeps its target on show, so the scene and the status can say what went wrong.
 const next={x,t:miss?s.t:s.t.slice(1),miss,last:[s.x,aim,i,spin],lights:miss?s.lights:s.lights.concat(x)}
 // Only a bank leaves spin: it follows the comet's last direction, so a wall bounce flips it.
 if('spin' in s)next.spin=Math.abs(tilts[i])<2?0:Math.sign(tilts[i])*(x===aim?1:-1)
 return next
}
const won=s=>!s.t.length&&!s.miss
const lost=s=>s.miss
const status=s=>{
 if(won(s))return 'Rally complete. Every lantern is lit.'
 if(s.miss){
  const [,aim,i,spin]=s.last
  const how=[spin&&'curved '+side(spin)+' on the spin',(aim<0||aim>4)&&'bounced off the wall'].filter(Boolean).join(', ')
  return 'Missed. '+names[i]+' '+(how&&how+' and ')+'landed on lane '+(s.x+1)+', but the target was lane '+(s.t[0]+1)+'.'
 }
 return 'Lane '+(s.x+1)+' → '+(s.t[0]<0?'Free ball ★':'Target '+(s.t[0]+1))+(s.spin?' · spin '+side(s.spin):'')+' · '+s.t.length+(s.t.length===1?' return':' returns')+' left'
}
// The rule text shown beside the court once a stage adds something new.
const intro=l=>l>5?'Free ball ★: no lantern is called, so land on any lane. Use it to line up the lane and the spin that the next shots need.':l>2?'Spin is on. A Bank shot leaves the comet spinning the way it was travelling when it landed, so a wall bounce flips it. The next return curves one extra lane that way. Other shots leave no spin.':''

export {start,step,won,lost,status,labels,stages,intro}
