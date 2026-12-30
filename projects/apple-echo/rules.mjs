const change=(a,i)=>a.map((v,j)=>[0,1,5].includes((i-j+6)%6)?!v:v)
const start=l=>({l,a:[[0,3],[1,4,2],[0,2,3,4]][l].reduce(change,Array(6).fill(true)),n:l+2})
const step=(s,i)=>({...s,a:change(s.a,i),n:s.n-1})
const labels=s=>[...'ABCDEF']
const won=s=>s.a.every(Boolean)
const lost=s=>!s.n&&!won(s)
const status=s=>won(s)?'The orchard is awake.':lost(s)?'No taps left. Try another pattern.':s.n+' taps left · Lit trees '+(s.a.map((v,i)=>v?'ABCDEF'[i]:'').join(' ') .trim()||'none')

export {start,step,won,lost,status,labels}
