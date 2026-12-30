// The pond is a 4×4 grid: cell k is column k%4, row k>>2. n is the allotted slides, par the fewest
// that can light every star (rules.test.mjs proves both by search). From stage 4 a snowdrift stops
// a slide short; from stage 6 cracked ice holds until you slide off it, then it is open water.
const stages=[
 {x:1,y:0,stars:[2,7,14],n:3,par:3},
 {x:0,y:0,stars:[8,14,7,2],n:4,par:4},
 {x:2,y:3,stars:[6,1,8,13,7],n:5,par:5},
 {x:0,y:0,stars:[5,7,11],n:6,par:4,drifts:[12],hint:'New: a snowdrift stops your slide short.'},
 {x:1,y:0,stars:[2,7,10,14],n:8,par:6,drifts:[6,12],hint:'Two snowdrifts. Plan where you stop.'},
 {x:0,y:1,stars:[5,12,15],n:7,par:5,drifts:[11],thin:[6],hint:'New: cracked ice breaks behind you.'},
 {x:3,y:2,stars:[5,6,9,10],n:9,par:7,drifts:[8],thin:[5,10],hint:'A star on cracked ice can only be lit once.'},
 {x:0,y:2,stars:[2,4,9,10,11],n:11,par:9,drifts:[0,15],thin:[7,9,10],hint:'The last pond. The easy sweep is a trap.'}
]
const DX=[0,1,0,-1],DY=[-1,0,1,0],WAY=['up','right','down','left']
const many=(n,word)=>n+' '+word+(n===1?'':'s')
const cell=s=>String.fromCharCode(65+s.x)+(s.y+1)
const inside=(x,y)=>x>=0&&x<4&&y>=0&&y<4
const drift=(s,x,y)=>inside(x,y)&&s.drifts.includes(x+4*y)
const free=(s,x,y)=>inside(x,y)&&!drift(s,x,y)
const start=l=>{const {x,y,stars,n,drifts=[],thin=[]}=stages[l];return {x,y,stars:[...stars],n,drifts:[...drifts],thin:[...thin],open:[],fell:false}}
const labels=s=>['W ↑','D →','S ↓','A ←'].map((name,i)=>free(s,s.x+DX[i],s.y+DY[i])?name:'')
const won=s=>!s.fell&&!s.stars.length
const lost=s=>s.fell||!s.n&&!won(s)
// One slide: glide until a bank or snowdrift, lighting stars on the way. Returns a new state.
const step=(s,i)=>{
 if(won(s)||lost(s)||!labels(s)[i])return s
 let {x,y,stars,thin,open}=s,fell=false
 while(!fell&&free(s,x+DX[i],y+DY[i])){
  const left=x+4*y
  if(thin.includes(left)){thin=thin.filter(k=>k!==left);open=[...open,left]}
  x+=DX[i];y+=DY[i]
  fell=open.includes(x+4*y)
  if(!fell)stars=stars.filter(k=>k!==x+4*y)
 }
 return {...s,x,y,n:s.n-1,stars,thin,open,fell}
}
const status=s=>won(s)?'The village lights are on.':s.fell?'Splash! The ice at '+cell(s)+' was already broken. Undo the slide or try again.':lost(s)?'Out of slides with '+many(s.stars.length,'star')+' unlit. Undo a slide or try again.':many(s.stars.length,'star')+' left · '+many(s.n,'slide')+' · '+cell(s)
// What the slide from a to b (direction i) just did, short enough for one caption line.
const tell=(a,b,i)=>b.fell?'':'Slid '+WAY[i]+(drift(a,b.x+DX[i],b.y+DY[i])?' to a snowdrift':'')+(b.open.length>a.open.length?', ice broke behind you':a.stars.length>b.stars.length?', lit '+many(a.stars.length-b.stars.length,'star'):'')+'.'

export {start,step,won,lost,status,labels,stages,tell,many}
