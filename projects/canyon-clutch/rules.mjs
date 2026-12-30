const roads=['Open','Switchback','Bend','Jump','Sprint']
const safe=[[1,3],[1,1],[1,2],[2,3],[3,3]]
const start=l=>({g:1,km:0,m:[5,7,8][l],q:[[3,2,1],[2,1,3,2],[2,4,3,1,2]][l],off:false})
function step(s,i){
 const g=s.g+i-1,[a,b]=safe[s.q[0]]
 return {...s,g,km:s.km+g,q:s.q.slice(1),off:g<a||g>b}
}
const labels=s=>[s.g>1?'Down':'','Coast',s.g<3?'Up':'']
const won=s=>!s.off&&!s.q.length&&s.km>=s.m
const lost=s=>s.off||!s.q.length&&!won(s)
const status=s=>won(s)?s.km+' miles on the clock.':lost(s)?s.off?'Off the road! Check the gear sign.':'Too slow. Shift higher on the straights.':'Gear '+s.g+' · '+s.km+'/'+s.m+' miles · '+roads[s.q[0]]+' needs gear '+safe[s.q[0]].join('–')+'.'

export {start,step,won,lost,status,labels}
