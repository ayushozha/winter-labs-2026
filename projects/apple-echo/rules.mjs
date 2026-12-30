const names='ABCDEF'
const ring=i=>[(i+5)%6,i,(i+1)%6]
// dark = trees that start unlit, n = taps allowed, best = fewest taps that can win (proved by search in rules.test.mjs).
// Stages 1-3 are the original ring. o = tree the owl starts on (stage 4 on), f = frosted trees (stage 7 on).
const stages=[
 {dark:'ABCDEF',n:2,best:2,tip:'All six apples are dark and you have two taps.'},
 {dark:'AEF',n:3,best:1,tip:'Three apples in a row are still dark.'},
 {dark:'AD',n:4,best:2,tip:'Two dark apples sit on opposite sides of the ring.'},
 {dark:'D',o:0,n:2,best:2,tip:'One dark apple, two taps, and an owl watching from A.'},
 {dark:'C',o:3,n:3,best:3,tip:'This time the owl sits right beside the dark apple.'},
 {dark:'DE',o:0,n:4,best:4,tip:'Two dark apples side by side. Where do you want the owl?'},
 {dark:'BD',o:4,f:'C',n:3,best:3,tip:'C is frosted and cannot be tapped. Go the long way round.'},
 {dark:'BF',o:0,f:'ACD',n:5,best:5,tip:'Deep winter: only B, E and F can be tapped.'}
]
const start=l=>{const g=stages[l];return{l,a:[...names].map(c=>!g.dark.includes(c)),n:g.n,o:g.o??-1,f:g.f||''}}
const labels=s=>[...names].map(c=>s.f.includes(c)?'':c)
// A tap flips the tapped apple and both neighbors, except the apple under the owl. The owl then flies to the tapped tree.
// m records the tap for the interface: which apples flipped, which one the owl kept, and where the owl came from.
const step=(s,i)=>{
 if(!labels(s)[i])return s
 const hit=ring(i).filter(j=>j!==s.o)
 return{...s,a:s.a.map((v,j)=>hit.includes(j)?!v:v),n:s.n-1,o:s.o<0?-1:i,m:{i,hit,kept:hit.length<3?s.o:-1,from:s.o}}
}
const won=s=>s.a.every(Boolean)
const lost=s=>!s.n&&!won(s)
const list=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a.at(-1):a.join('')
const pick=(s,lit)=>[...names].filter((c,i)=>s.a[i]===lit)
const status=s=>won(s)?'The orchard is awake.':lost(s)?'No taps left: '+list(pick(s,false))+' still dark. Undo or try again.':s.n+(s.n===1?' tap':' taps')+' left · Lit trees '+(pick(s,true).join(' ')||'none')+(s.o<0?'':' · Owl on '+names[s.o])
const rule=l=>'Light every apple. '+(stages[l].o==null?'Tapping a tree toggles its apple and the two neighboring apples on the ring. A star marks an apple that is already lit.':stages[l].f?'The apple under the owl never changes, and the owl flies to each tree you tap. Frosted trees cannot be tapped, but their apples still toggle.':'A tap still toggles three apples in a row, but the apple under the owl never changes. After each tap the owl flies to the tree you tapped, so order matters.')
const describe=s=>s.m?'Tap '+names[s.m.i]+' flipped '+list(s.m.hit.map(j=>names[j]))+(s.m.kept<0?'.':'; the owl kept '+names[s.m.kept]+' unchanged.'):stages[s.l].tip

export {start,step,won,lost,status,labels,stages,rule,describe}
