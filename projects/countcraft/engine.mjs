export function pitches(){
 return Array.from({length:71},(_,i)=>({x:(59*i+31)%337+40,y:(103*i+73)%339+28,strikes:i%3,swing:i%7<3||i%3===2&&i%4===1}))
}
export function outside(p){return p.x<126||p.x>294||p.y<92||p.y>312}
export function rate(items){
 const away=items.filter(outside),swings=away.filter(p=>p.swing).length
 return {swings,total:away.length,rate:away.length?swings/away.length:null}
}
