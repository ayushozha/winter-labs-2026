const start=l=>({t:[[2,2,2],[2,3,3],[4,3,3]][l],b:l+3,held:null})
const step=(s,i)=>({t:s.t.map((x,j)=>x-Number(i!==j)),b:s.b-1,held:i})
const labels=()=>['Hold A','Hold B','Hold C']
const won=s=>s.t.every(x=>!x)
const lost=s=>s.t.some(x=>x<0)||!s.b&&!won(s)
const status=s=>won(s)?'Three rockets in orbit!':lost(s)?'Launch scrubbed. Try a different hold.':s.b+' beats left · '+s.t.map((x,i)=>'ABC'[i]+' '+x).join(' / ')

export {start,step,won,lost,status,labels}
