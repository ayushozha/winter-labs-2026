(()=>{
/** Frost Loom. A radius-three axial lattice and an exact, state-based hint search. */
const cells = []
for(let r=-3;r<=3;r++) for(let q=-3;q<=3;q++) if(Math.abs(q+r)<=3)
  cells.push({q,r,x:q+r/2,y:r*Math.sqrt(3)/2,key:String.fromCharCode(68+r)+(1+cells.filter(c=>c.r===r).length)})
const directions=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]]
const id=(q,r)=>cells.findIndex(p=>p.q===q && p.r===r)
const named=key=>cells.findIndex(p=>p.key===key)
const center=id(0,0)
const tip=(p,d,n=1)=>id(cells[p].q+directions[d][0]*n,cells[p].r+directions[d][1]*n)
const bit=n=>1n<<BigInt(n)
const mask=nodes=>nodes.reduce((m,n)=>m|bit(n),0n)
const bits=cells.map((_,i)=>bit(i))
const has=(m,i)=>(m&bits[i])!==0n
const count=m=>{let n=0;while(m){n++;m&=m-1n}return n}
const rays=cells.map((_,from)=>directions.flatMap((_,d)=>{
  const nodes=[]
  const row=[]
  for(let span=1;span<=3;span++){
    const to=tip(from,d,span)
    if(to<0)break
    nodes.push(to)
    row.push({from,to,span,d,nodes:[...nodes],mask:mask(nodes)})
  }
  return row
}))
const dist=cells.map(p=>cells.map(c=>Math.max(Math.abs(p.q-c.q),Math.abs(p.r-c.r),Math.abs(p.q+p.r-c.q-c.r))))
const make=(title,seed,stock,stars)=>({title,seed,stock,stars:stars.split(' ').map(named)})
const panes=[
  make('First light',[[4,2],[0,1],[2,2]],[2,2,1],'A1 A4 C5 B5 G1 G3'),
  make('North wind',[[1,1],[3,2],[5,1]],[2,1,2],'C2 B2 F3 B5 G2'),
  make('Split pine',[[0,2],[2,1],[4,1]],[1,3,1],'E4 F4 A3 F2 C1'),
  make('Quiet shore',[[5,2],[2,2],[3,1]],[2,2,2],'B5 G1 G4 D1 D7 A1'),
  make('The narrows',[[0,1],[1,1],[4,2]],[1,3,2],'B3 E1 C2 B4 D6 G3'),
  make('Long night',[[1,2],[3,2],[5,2]],[3,1,2],'C6 E5 F2 E2 F3 C5 E3 B1'),
  make('Cold front',[[5,1],[0,2],[3,1]],[2,3,2],'F4 E5 D1 D2 G4 C2 D7 B2 A4'),
  make('Last lantern',[[0,1],[2,1],[4,1]],[2,2,3],'C6 C4 F4 F3 D3 G3 D1 A1')
]
function start(pane){
  const arms=pane.seed.map(([d,n])=>rays[center].find(r=>r.d===d&&r.span===n))
  const ice=arms.reduce((m,a)=>m|a.mask,bits[center])
  return {arms,tips:arms.map(a=>a.to),ice,stock:[...pane.stock],amber:mask(pane.stars)&~ice}
}
function moves(s,length=0,anchor=-1){
  if(!s.amber)return []
  const choices=[]
  for(const from of s.tips){
    if(anchor!==-1 && from!==anchor)continue
    for(const ray of rays[from]){
      if((!length||length===ray.span)&&s.stock[ray.span-1]&&!(s.ice&ray.mask))
        choices.push(ray)
    }
  }
  return choices
}
const missing=s=>count(s.amber)
function choose(s,length,anchor=-1){
  const choices=new Map()
  for(const ray of moves(s,length,anchor)){
    const saved=choices.get(ray.to)
    if(!saved||count(ray.mask&s.amber)>count(saved.mask&s.amber))choices.set(ray.to,ray)
  }
  return choices
}
function advance(s,ray){
  const stock=[...s.stock]
  stock[ray.span-1]--
  return {arms:[...s.arms,ray],tips:s.tips.map(i=>i===ray.from?ray.to:i),ice:s.ice|ray.mask,stock,amber:s.amber&~ray.mask}
}
function place(s,from,to){
  const ray=moves(s,0,from).find(r=>r.to===to)
  return ray?advance(s,ray):s
}
const cache=new Map()
const stateKey=s=>s.amber.toString(36)+'|'+s.ice.toString(36)+'|'+s.tips.slice().sort((a,b)=>a-b).join('.')+'|'+s.stock.join('.')
/** BFS distances on unoccupied points give a lower bound on ice needed.
 * Count only paths from an active tip. Cells are never visited twice.
 * Return a legal continuation, or null when the present shape is trapped.
 */
function impossible(s,total){
  if(total<count(s.amber))return true
  let reach=mask(s.tips)
  let frontier=[...s.tips]
  for(let n=0;n<total&&frontier.length;n++){
    const next=[]
    for(const from of frontier)for(const ray of rays[from]){
      if(ray.span!==1||has(s.ice|reach,ray.to))continue
      reach|=ray.mask
      next.push(ray.to)
    }
    if((reach&s.amber)===s.amber)return false
    frontier=next
  }
  return true
}
function solve(s){
  if(!s.amber)return []
  const key=stateKey(s)
  if(cache.has(key))return cache.get(key)
  const remaining=s.stock[0]+2*s.stock[1]+3*s.stock[2]
  if(impossible(s,remaining))return null
  const left=cells.map((_,n)=>n).filter(n=>has(s.amber,n))
  const ranked=moves(s).map(r=>[r,count(s.amber&r.mask)*12-Math.min(...left.map(n=>dist[r.to][n]))-r.span*.15])
  ranked.sort((a,b)=>b[1]-a[1])
  let result=null
  for(const [ray] of ranked){
    const continuation=solve(advance(s,ray))
    if(!continuation)continue
    result=[ray,...continuation]
    break
  }
  if(cache.size>32000)cache.clear()
  cache.set(key,result)
  return result
}

globalThis.Loom={cells,directions,id,named,center,tip,has,panes,start,moves,missing,choose,place,stateKey,solve}
})()
