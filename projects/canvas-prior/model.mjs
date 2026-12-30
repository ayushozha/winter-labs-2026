export function solve(...v){
if(v.length!==3||v.some(x=>!String(x).trim()||!Number.isFinite(+x)||+x<0||+x>100))throw Error('Enter three percentages from 0 to 100.')
const [a,b,c]=v.map(Number),d=Math.min(98,Math.max(2,c+.4*(b-a)))
return {title:d.toFixed(1)+'% predicted positive',bars:[['Source average',a],['This painting',b],['Target average',c],['Prediction',d]],p:d/100}
}
