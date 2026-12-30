// Nights 1-3 are pure prediction: lock the pane the visitor steps to next.
// Frost nights (4+) add two things. Every window has `lit` lights: a lock that keeps the visitor
// out costs that window one, and a dark window cannot be locked. `h` hushes (action 4) spend a
// bell holding your breath: it stays where it is and turns back (at a wall it can only wait).
// `say` opens the night; `hint` replaces it once the player has slipped a few times.
const NIGHTS=[
 {x:1,v:1,n:3},{x:3,v:-1,n:4},{x:0,v:1,n:5},
 {x:0,v:1,n:5,lit:[2,2,2,0],h:1,say:'Window D is already dark.',hint:'Hint: hush at C.'},
 {x:3,v:-1,n:6,lit:[1,1,2,1],h:1,say:'It has been counting.',hint:'Hint: hush at C, then lock D.'},
 {x:0,v:1,n:9,lit:[1,2,2,2],h:2,say:'More bells than lights tonight.',hint:'Hint: hush at B first, at C last.'},
 {x:2,v:-1,n:11,lit:[2,2,2,2],h:3,say:'The last night.',hint:'Hint: hush at C twice, then at B.'}]
const nights=NIGHTS.length,HUSH=4,P='ABCD'
const start=l=>{const {x,v,n,lit,h}=NIGHTS[l];return {l,x,v,n,breach:false,...(lit&&{lit:[...lit],h})}}
const step=(s,i)=>{
 const n=s.n-1
 if(s.lit&&i===HUSH)return s.h?{...s,v:s.x%3?-s.v:s.v,n,h:s.h-1,pick:i}:s
 const x=s.x+s.v,v=x===3?-1:x===0?1:s.v,held=x===i&&(!s.lit||s.lit[x]>0)
 return {...s,x,v,n,pick:i,breach:!held,...(s.lit&&held&&{lit:s.lit.map((k,j)=>j===x?k-1:k)})}
}
const won=s=>!s.n&&!s.breach
const lost=s=>s.breach
const labels=s=>s.lit?[...P].map((c,i)=>s.lit[i]?c:'').concat(s.h?'Hush ×'+s.h:''):[...P]
const rule=l=>NIGHTS[l].lit?'It has started taking the lights. Every window that keeps it out loses one, and a dark window cannot be locked. Hush holds your breath for a bell: it stops, listens and turns back.':''
const status=(s,help)=>{
 if(won(s))return 'The snow is quiet again.'
 if(s.breach)return (s.lit&&!s.lit[s.x]?'No light left at '+P[s.x]+' to hold it.':'You locked '+P[s.pick]+', but it went to '+P[s.x]+'.')+' Something breathes behind you.'
 const now=s.n+(s.n===1?' bell':' bells')+' left. Tracks at '+P[s.x]+' heading '+(s.v>0?'right →':'left ←')+'.'
 if(!s.lit)return now+' Lock the next pane.'
 return (s.pick==null?NIGHTS[s.l][help?'hint':'say']:s.pick===HUSH?'Hush. It '+(s.x%3?'listens and turns back.':'waits at the wall.'):'It takes a light from '+P[s.x]+'.')+' '+now
}
// Saved results, read defensively: per night the fewest slips on a kept run, or null (never kept / bad data).
const bests=raw=>{let b;try{b=JSON.parse(raw).best}catch{}return NIGHTS.map((_,i)=>Number.isInteger(b?.[i])&&b[i]>=0?b[i]:null)}

export {start,step,won,lost,status,labels,nights,rule,HUSH,bests}
