export const ids=[42,81,34,65,0,66]
export function rank(scores){
 if(scores.length!==6||!scores.every(Number.isFinite))throw Error('Expected six finite scores')
 return ids.map((id,i)=>({id,score:scores[i]})).sort((a,b)=>b.score-a.score)
}
export function profile(x,noise){
 return ids.map((_,i)=>Math.max(.02,Math.exp(-.45*(x-i)**2)+noise*Math.sin(2.7*i+1)*.68))
}
