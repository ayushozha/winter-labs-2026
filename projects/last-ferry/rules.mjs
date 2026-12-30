// One entry per stage: party sizes g, ferry seats cap, boarding calls t and par, the
// fewest calls that can fill the boat (rules.test.mjs proves each par by search).
// From stage 4 a party can drift while it waits: d is +1 for a crowd that gains one
// person after every boarding call (shown as ▲) and -1 for one that loses one (▼).
const stages=[
 {g:[2,4,5,8,3],cap:10,t:3,par:2},
 {g:[3,4,6,10,7],cap:17,t:3,par:2},
 {g:[5,2,7,8,6],cap:23,t:4,par:4},
 {g:[8,4,3,6],d:[0,1,0,0],cap:13,t:3,par:2,note:'Late guests keep arriving. A party marked ▲ gains one person after every boarding call. Board it early, or let it swell until it fits.'},
 {g:[9,6,4,3],d:[-1,0,0,0],cap:14,t:3,par:2,note:'The cold is thinning the queue. A party marked ▼ loses one person after every boarding call. Sometimes the right move is to make it wait.'},
 {g:[8,5,6,7,2],d:[0,1,0,-1,0],cap:18,t:4,par:3,note:'Both at once: ▲ parties grow and ▼ parties shrink by one after every boarding call. Work out what each will be when its turn comes.'},
 {g:[3,2,8,4,6],d:[1,0,-1,1,0],cap:24,t:4,par:4,note:'The last sailing of the year, and all 24 seats must be taken. No four parties add up to 24 as they stand, so let the timing make up the difference.'}
]
const start=l=>{const {g,d,cap,t}=stages[l];return {l,g:[...g],d:d?[...d]:g.map(()=>0),cap,p:[],t}}
// Head count of party i if it boards on call k (default: the next call). A crowd that thins to nothing has gone home.
const size=(s,i,k=s.p.length)=>Math.max(0,s.g[i]+s.d[i]*k)
// Sizes of the boarded parties in boarding order; each is fixed the moment it boards.
const boarded=s=>s.p.map((i,k)=>size(s,i,k))
const used=s=>boarded(s).reduce((a,b)=>a+b,0)
const step=(s,i)=>({...s,p:[...s.p,i],t:s.t-1})
const labels=s=>s.g.map((_,i)=>s.p.includes(i)||!size(s,i)?'':'+'+size(s,i)+[' ▼','',' ▲'][s.d[i]+1])
const won=s=>used(s)===s.cap
const lost=s=>!won(s)&&(used(s)>s.cap||!s.t||!labels(s).some(Boolean))
const count=(n,word)=>n+' '+word+(n===1?'':'s')
function status(s){
 const n=used(s),gap=s.cap-n
 if(!gap)return 'Full boat. Happy New Year!'
 if(gap<0)return 'Too many aboard: '+n+' people for '+s.cap+' seats, '+(-gap)+' over. Undo and swap a party.'
 if(!s.t)return 'The bell rang with '+count(gap,'seat')+' empty and no boarding calls left. Undo and try another party.'
 if(!labels(s).some(Boolean))return 'Nobody is left on the quay and '+count(gap,'seat')+' still empty. Undo and try another order.'
 return count(gap,'seat')+' left · '+count(s.t,'boarding call')+' until midnight.'
}

export {start,step,won,lost,status,labels,stages,size,boarded,used}
