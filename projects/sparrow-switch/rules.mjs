// Each stage lists its gold seeds, thorny branches, jump allowance, weathervanes and a briefing for the page.
const stages=[
 [[1,4,6],[2,5,7],4],
 [[2,3,6],[1,4,8],4],
 [[3,5,6],[2,4,7],4],
 [[1,7],[4,5,6],5,[3],'New: a weathervane. Land on it to switch the wind. A tailwind carries every jump one branch further, the only way over three thorns in a row.'],
 [[7,8],[4,5],6,[2,6],'A second weathervane calms the wind again. Seeds that sit side by side need a one-branch hop, so reach them in calm air.'],
 [[2,8],[6,7],6,[3,4,5],'Every weathervane you land on flips the wind. Pick the ones that leave you calm for the last seed and the nest.'],
 [[1],[6,7,8],6,[2,3,4,5],'A wall of thorns guards the nest, so only a tailwind soar will clear it. Count your switches.'],
 [[4,5],[6,8],7,[1,2,3,7],'Last flight. Every first landing switches the wind, and the seeds sit side by side. Plan each switch before you leave branch 0.']
]
const count=stages.length
const tip=l=>stages[l][4]||''
const start=l=>{const[food,bad,n,vane=[]]=stages[l];return{l,x:0,food:[...food],bad:[...bad],n,w:0,vane:[...vane]}}
// A tailwind (w=1) adds one branch to every jump. Landing on a weathervane flips it.
const reach=(s,i)=>s.x+i+1+s.w
const step=(s,i)=>{const x=reach(s,i);return{...s,x,n:s.n-1,food:s.food.filter(f=>f!==x),w:s.vane.includes(x)?1-s.w:s.w}}
const labels=s=>['Hop','Skip','Soar'].map((name,i)=>reach(s,i)>9?'':name+' '+(i+1+s.w))
const won=s=>s.x===9&&!s.food.length
// Why a flight failed, or '' while it is still alive.
const why=s=>won(s)?'':s.bad.includes(s.x)?'thorn':s.x===9?'early':s.food.some(f=>f<s.x)?'missed':s.n===0?'tired':labels(s).some(Boolean)?'':'stuck'
const lost=s=>!!why(s)
const seeds=(a,one,many)=>'The seed'+(a.length>1?'s at '+a.join(', ')+' '+many:' at '+a[0]+' '+one)
const status=s=>won(s)?'The nest is full.':({
 thorn:'Ouch! A thorn on branch '+s.x+'.',
 early:seeds(s.food,'is','are')+' still out there, and the nest ends the flight.',
 missed:seeds(s.food.filter(f=>f<s.x),'was','were')+' left behind.',
 tired:'Wings tired on branch '+s.x+', before the nest.',
 stuck:'The tailwind overshoots the nest from branch '+s.x+'.'
})[why(s)]||s.n+' jump'+(s.n===1?'':'s')+' left · '+(s.vane.length?(s.w?'Tailwind, jumps +1':'Calm air')+' · ':'')+(s.food.length?'Seeds at '+s.food.join(', '):'Every seed gathered')+' · Thorns at '+(s.bad.join(', ')||'none')+(s.vane.length?' · Weathervanes at '+s.vane.join(', '):'')+'.'
// Fewest jumps that clear a stage, found by breadth-first search (0 if it cannot be cleared).
const par=l=>{
 let tier=[start(l)]
 for(let jumps=1;tier.length;jumps++){
  const next=[]
  for(const s of tier)for(const i of[0,1,2]){
   if(!labels(s)[i])continue
   const z=step(s,i)
   if(won(z))return jumps
   if(!lost(z))next.push(z)
  }
  tier=next
 }
 return 0
}

export {start,step,won,lost,status,labels,why,par,tip,count}
