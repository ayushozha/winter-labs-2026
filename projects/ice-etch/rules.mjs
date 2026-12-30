const start=l=>({x:[1,0,2][l],y:[0,0,3][l],stars:[[2,7,14],[8,14,7,2],[6,1,8,13,7]][l],n:l+3})
const labels=s=>[s.y?'W ↑':'',s.x<3?'D →':'',s.y<3?'S ↓':'',s.x?'A ←':'']
const step=(s,i)=>{
 const x=i===1?3:i===3?0:s.x,y=i===0?0:i===2?3:s.y
 return {x,y,n:s.n-1,stars:s.stars.filter(k=>{let a=k%4,b=k>>2;return !(a>=Math.min(s.x,x)&&a<=Math.max(s.x,x)&&b>=Math.min(s.y,y)&&b<=Math.max(s.y,y))})}
}
const won=s=>!s.stars.length
const lost=s=>!s.n&&!won(s)
const status=s=>won(s)?'The village lights are on.':lost(s)?'Out of slides. Try another bank.':s.stars.length+' stars left · '+s.n+' slides · '+String.fromCharCode(65+s.x)+(s.y+1)

export {start,step,won,lost,status,labels}
