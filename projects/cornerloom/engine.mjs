export function arrange(m,rotate=true){
 if(!Number.isInteger(m)||m<1||m>15)throw Error('Use m from 1 to 15')
 const pitch=1.00000001
 const gap=rotate?.707107:1.0000001
 const side=2*(1+(m-1)*pitch)+gap,mid=side/2
 const tiles=[[mid,mid,rotate?Math.PI/4:0]]
 for(const dx of [-1,1])for(const dy of [-1,1])
  for(let i=0;i<m;i++)for(let j=0;j<m;j++)tiles.push([mid+dx*(gap/2+.5+i*pitch),mid+dy*(gap/2+.5+j*pitch),0])
 return {tiles,side}
}
export function csv(){
 const lines=['id,n,square_id,x,y,angle']
 let id=0
 for(let m=1;m<=15;m++){
  const {tiles}=arrange(m)
  tiles.forEach(([x,y,a],i)=>lines.push([id++,tiles.length,i,x.toFixed(10),y.toFixed(10),a.toFixed(15)].join(',')))
 }
 return lines.join('\n')+'\n'
}
