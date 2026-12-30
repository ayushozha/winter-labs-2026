const TAPS=10,NAMES=['Red','Blue','Gold','Pearl']
// Shells: 0 red, 1 blue, 2 gold, 3 pearl (fits any color). q is the line of crabs; from stage 4 a second line r joins it.
const STAGES=[
 {q:[0,1,1,0,1]},
 {q:[1,0,2,1,0,2,2]},
 {q:[0,2,1,0,1,2,1,0,2,2]},
 {q:[0,1,0,1,0],r:[0,2,0,2,0]},
 {q:[0,0,2,2,0,1],r:[1,1,2,2,0,1]},
 {q:[1,2,2,0,2,0,1],r:[0,1,0,1,2,1]},
 {q:[3,1,2,1,2,1],r:[0,0,2,0,2,3]},
 {q:[0,1,1,2,2,3,3,0],r:[2,0,1,1,2,0,1,3]}
]
const COUNT=STAGES.length
const start=l=>{const {q,r}=STAGES[l];return {l,q:[...q],...(r&&{r:[...r]}),rescued:0,taps:0,miss:false}}
const left=s=>s.q.length+(s.r?s.r.length:0)
const fits=(shell,a)=>shell===a||shell===3
// One tap saves the nearest crab of every line whose shell fits, so matching lines give two for one.
function step(s,a){
 const [q,r]=[s.q,s.r].map(x=>x&&x.length&&fits(x[0],a)?x.slice(1):x)
 const gain=left(s)-left({q,r})
 return gain?{...s,q,...(r&&{r}),rescued:s.rescued+gain,taps:s.taps+1,gain}:{...s,miss:true,bad:a}
}
const labels=s=>NAMES.slice(0,s.l?3:2)
const won=s=>!left(s)
const lost=s=>!!(s.miss||s.timeout||(s.taps>=TAPS&&!won(s)))
const pair=s=>!!s.r&&s.q.length>0&&s.r.length>0&&(s.q[0]===s.r[0]||s.q[0]===3||s.r[0]===3)
// Fewest taps that still clear the beach from s. What is left of a stage is fixed by the line lengths, hence the memo key.
function need(s,memo={}){
 const k=s.q.length+'/'+left(s)
 if(!(k in memo))memo[k]=won(s)?0:1+Math.min(...labels(s).map((_,a)=>{const n=step(s,a);return left(n)<left(s)?need(n,memo):99}))
 return memo[k]
}
const par=l=>need(start(l))
const total=l=>left(start(l))
// The first n taps of one shortest clear: the hints are read from it.
function opening(l,n){
 const taps=[]
 for(let s=start(l);taps.length<n&&!won(s);s=step(s,taps.at(-1)))taps.push(labels(s).findIndex((_,a)=>{const z=step(s,a);return left(z)<left(s)&&need(z)<need(s)}))
 return taps
}
function status(s){
 const near=[s.q,s.r||[]].filter(x=>x.length).map(x=>NAMES[x[0]]),out=left(s)+(left(s)===1?' crab':' crabs')+' still out'
 if(s.timeout)return 'The sea came in with '+out+'. Try again!'
 if(s.miss)return 'Wrong shell! You tapped '+NAMES[s.bad]+', but the nearest '+(near.length>1?'crabs are ':'crab is ')+near.join(' and ')+'.'
 if(won(s))return s.rescued+' safely ashore!'
 if(s.taps>=TAPS)return 'Ten taps spent with '+out+'. Match the nearest crabs so one tap saves two.'
 if(!s.r)return s.rescued+' safe · Next up '+near[0]+' · '+s.q.length+' left'
 if(s.taps+need(s)>TAPS)return 'Not enough taps for '+left(s)+' crabs now. Undo or restart!'
 return 'Next up '+near.join(' + ')+(pair(s)?' ×2':'')+' · '+left(s)+' left'
}

export {start,step,won,lost,status,labels,need,par,total,pair,opening,TAPS,COUNT}
