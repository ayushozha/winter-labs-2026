export function recover(values,pct){
 if(values.length!==21||!values.every(x=>Number.isFinite(x)&&x>=0)||pct<1||pct>100)throw Error('Expected frames -5 to 15')
 const speed=(values[0]+values[1]+values[2])/3,goal=pct*speed/100
 if(!speed)throw Error('No approach speed')
 for(let i=6;i<20;i++)if(values[i]>=goal&&values[i+1]>=goal)return {goal,time:(i-5)/10}
 return {goal,time:1.5,censored:true}
}
