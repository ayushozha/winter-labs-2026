const aliases=new Map([['automobile','car'],['bike','bicycle'],['little','small'],['large','big'],['kids','children'],['purchase','buy']])
function words(s){return(s.toLowerCase().match(/[a-z0-9']+/g)||[]).filter(w=>!['a','an','the'].includes(w)).map(w=>aliases.get(w)||w)}
function narrower(a,b){
 if(!b.length||a.length<=b.length||a.at(-1)!==b.at(-1))return false
 if(a.some(w=>['no','not','never','none','unless','without','fake','former','or','neither','alleged'].includes(w)))return false
 let i=0
 for(const w of a)if(w===b[i])i++
 return i===b.length
}
export function infer(left,right){
 const a=words(left),b=words(right)
 if(a.length&&a.join(' ')===b.join(' '))return 'EQUIVALENCE'
 if(narrower(a,b))return 'FORWARD_ENTAILMENT'
 if(narrower(b,a))return 'BACKWARD_ENTAILMENT'
 return 'NEGATIVE_OTHER'
}
