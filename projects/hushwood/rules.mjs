const start=l=>({l,x:[1,3,0][l],v:l===1?-1:1,n:l+3,breach:false})
const step=(s,i)=>{const x=s.x+s.v;return {...s,x,v:x===3?-1:x===0?1:s.v,n:s.n-1,breach:x!==i}}
const won=s=>!s.n&&!s.breach
const lost=s=>s.breach
const labels=()=>['A','B','C','D']
const status=s=>won(s)?'The snow is quiet again.':s.breach?'The prints stop. Something breathes behind you.':s.n+' bells left. Tracks at '+ 'ABCD'[s.x]+' heading '+(s.v>0?'right →':'left ←')+'. Lock the next pane.'

export {start,step,won,lost,status,labels}
