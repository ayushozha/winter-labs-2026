// Each chart is a 5 by 4 text map: . water, # reef, B boat, L lighthouse, ^ > v < current, + fuel drum.
// fuel is the starting tank, best is the fewest moves that reach port (rules.test.mjs proves it by search).
const charts=[
 {name:'Open Water',fuel:5,best:5,map:['....#','...L#','..#..','.B.#.']},
 {name:'Three Rights',fuel:8,best:8,map:['.....','.L#.#','....#','..#B.']},
 {name:'Reef Row',fuel:11,best:11,map:['...L.','.#.#.','#....','B..#.']},
 {name:'Rip Current',fuel:8,best:6,map:['..L.#','.#...','.<<<.','...B.'],tip:'New on this chart: currents. Sail onto an arrow and the sea carries you along it for free, heading unchanged. You still have no left rudder.'},
 {name:'Undertow',fuel:9,best:7,face:1,map:['B....','#<<..','.#.<<','L<<<#'],tip:'A current runs to its very end, whether that is open water, a reef or the edge of the chart. Trace every arrow before you ride it.'},
 {name:'Spare Drum',fuel:7,best:10,map:['..+..','.....','B###L','.#.#.'],tip:'New on this chart: a fuel drum. Stop on it to take 3 fuel aboard. Count the squares first, because the short way round runs dry.'},
 {name:'Last Light',fuel:10,best:12,map:['+<<#.','...<<','..v..','.LvB#'],tip:'The last harbor lies two squares to port, across a tide that runs off the chart. Currents, one drum and still no left rudder.'}
]
const D=[[0,-1],[1,0],[0,1],[-1,0]],DRUM=3
const off=(x,y)=>x<0||x>4||y<0||y>3
const square=(x,y)=>'ABCDE'[x]+(y+1)
function start(l){
 const c=charts[l],cells=c.map.join(''),all=ch=>[...cells].flatMap((v,i)=>v===ch?[i]:[]),[b]=all('B'),[t]=all('L')
 return {l,x:b%5,y:(b-b%5)/5,tx:t%5,ty:(t-t%5)/5,r:c.face||0,n:c.fuel,rocks:all('#'),flow:cells.replace(/[^\^>v<]/g,'.'),cans:all('+'),wake:[],got:0}
}
// Every action costs one fuel. A turn is always clockwise. Sailing forward onto a current carries the boat
// along the arrows, heading unchanged, until it leaves them: wake lists the current squares it crossed.
function step(s,i){
 if(i)return {...s,r:(s.r+1)%4,n:s.n-1,wake:[],got:0}
 let x=s.x+D[s.r][0],y=s.y+D[s.r][1]
 const wake=[]
 for(let d;wake.length<20&&!off(x,y)&&(d='^>v<'.indexOf(s.flow[5*y+x]))>=0;x+=D[d][0],y+=D[d][1])wake.push(5*y+x)
 const got=!off(x,y)&&s.cans.includes(5*y+x)?DRUM:0
 return {...s,x,y,n:s.n-1+got,cans:got?s.cans.filter(c=>c!==5*y+x):s.cans,wake,got}
}
const labels=()=>['Forward','Turn ↻']
const won=s=>s.x===s.tx&&s.y===s.ty
const cause=s=>won(s)?'':off(s.x,s.y)?'chart':s.rocks.includes(5*s.y+s.x)?'reef':s.n<1?'fuel':''
const lost=s=>!!cause(s)
function status(s){
 const why=cause(s),rode=s.wake.length,here=off(s.x,s.y)?'':square(s.x,s.y),port=square(s.tx,s.ty)
 if(won(s))return (rode?'The current carried you in. ':'')+'Safe in port.'
 if(why==='chart')return (rode?'The current swept you':'You sailed')+' off the '+(s.y<0?'north':s.x>4?'east':s.y>3?'south':'west')+' edge of the chart. Undo to return to safe waters.'
 if(why==='reef')return (rode?'The current drove you onto the reef at ':'Aground on the reef at ')+here+'. Undo to return to safe waters.'
 if(why)return 'Out of fuel at '+here+', short of port '+port+'. Undo to return to safe waters.'
 return (rode?'The current carried you to '+here+'. ':'')+(s.got?'Fuel drum aboard, +'+s.got+'. ':'')+s.n+' fuel · Facing '+['north','east','south','west'][s.r]+' · Port '+port
}

export {start,step,won,lost,status,labels,cause,charts}
