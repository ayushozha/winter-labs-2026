const start=l=>({q:['X.X.','XX..X','.XX.X.'][l],hp:5+l,h:2,c:0})
const labels=s=>['Block','Strike',s.c>=2?'Flare':'']
const step=(s,i)=>({q:s.q.slice(1),hp:Math.max(0,s.hp-[0,1,4][i]),h:s.h-Number(i!==0&&s.q[0]==='X'),c:s.c+(i===0&&s.q[0]==='X'?1:i===2?-2:0)})
const won=s=>s.hp===0&&s.h>0
const lost=s=>!won(s)&&(s.h<=0||!s.q.length)
const status=s=>won(s)?'The giant melts.':lost(s)?'Snowed under. Try blocking earlier.':(s.q[0]==='X'?'Snowball! ':'Giant rests. ')+s.h+' hearts · '+s.c+' sparks · '+s.hp+' damage to go'

export {start,step,won,lost,status,labels}
