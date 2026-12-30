const flip=(a,i)=>[...a.slice(0,i+2).reverse(),...a.slice(i+2)]
// Fragile cargo: a flip also turns the flipped parcels over (a negative number is upside down). turn(a,-1) tips just the first one.
const turn=(a,i)=>flip(a,i).map((v,j)=>j<i+2?-v:v)
const move=(s,i)=>s.f?turn(s.a,i<3?i:-1):flip(s.a,i)
// mix: switches thrown on a tidy sleigh to scramble it, n: flips allowed, par: fewest flips that fix it (proved by search in rules.test.mjs), f: fragile
const stages=[
 {mix:[2,1,0],n:3,par:3},
 {mix:[1,0,2,1],n:4,par:4},
 {mix:[1,2,0,1,2],n:5,par:4},
 {mix:[1,3],n:4,par:2,f:1},
 {mix:[2,3,2],n:5,par:3,f:1},
 {mix:[0,1,0,2,1],n:7,par:5,f:1},
 {mix:[2,1,2,1,2,1,2,1],n:10,par:8,f:1}
]
const count=stages.length
const par=l=>stages[l].par
const brief=l=>stages[l].f?'Fragile cargo! Each flip now also turns those parcels upside down, and Turn 1 tips just the first one. Line them up 1 to 4 with every parcel the right way up.':'Every switch flips part of the sleigh. Reverse the first two, three or four parcels until they read 1 to 4. Keep an eye on your remaining flips.'
const start=l=>{const {mix,n,f}=stages[l];return mix.reduce((s,i)=>({...s,a:move(s,i)}),f?{a:[1,2,3,4],n,f}:{a:[1,2,3,4],n})}
const labels=s=>s&&s.f?['Flip 2','Flip 3','Flip 4','Turn 1']:['Flip 2','Flip 3','Flip 4']
const step=(s,i)=>labels(s)[i]?{...s,a:move(s,i),n:s.n-1}:s
const won=s=>s.a.join('')==='1234'
const lost=s=>!s.n&&!won(s)
const face=v=>v<0?-v+'↓':''+v
const list=x=>x.length>1?x.slice(0,-1).join(', ')+' and '+x.at(-1):''+x
function why(s){
 const out=s.a.map(Math.abs).filter((v,i)=>v!==i+1).sort(),down=s.a.filter(v=>v<0).map(v=>-v).sort()
 return (out.length?' Parcels '+list(out)+' are out of place.':'')+(down.length?(down.length>1?' Parcels '+list(down)+' are':' Parcel '+down+' is')+' upside down.':'')
}
const status=s=>won(s)?'Ready for the chimney!':lost(s)?'Out of flips!'+why(s)+' Undo a flip or try again.':s.a.map(face).join('  ·  ')+'     /     '+s.n+(s.n===1?' flip left':' flips left')

export {start,step,won,lost,status,labels,count,par,brief,face}
