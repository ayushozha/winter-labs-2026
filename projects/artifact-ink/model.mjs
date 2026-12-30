export const glossary={'Programming Language':['Python','C++','JavaScript','Rust','Java','Julia','R'],Software:['PyTorch','NumPy','TensorFlow','scikit-learn','Jupyter'],Dataset:['MNIST','CIFAR-10','ImageNet','SQuAD'],License:['MIT License','Apache License 2.0','GPLv3'],Conference:['ACL','EMNLP','NeurIPS','ICML'],Workshop:['NSLP-SDP','SemEval'],'Evaluation Metric':['accuracy','precision','recall','F1','BLEU'],Project:['Project Gutenberg','Hugging Face'],Ontology:['WordNet','DBpedia'],Publication:['Nature','Science','JMLR']}
export function annotate(text,lex=glossary){
 const found=[]
 for(const [type,names] of Object.entries(lex))for(const name of new Set(names)){
   if(!name.trim())continue
   const literal=name.replace(/[.*+?^$()|[\]\\]/g,'\\$&')
   const exp=new RegExp('(?<![\\p{L}\\p{N}_])'+literal+'(?![\\p{L}\\p{N}_])',name.length<=3?'gu':'giu')
   for(const m of text.matchAll(exp)){
    const start=Array.from(text.slice(0,m.index)).length
    found.push({type,start,end:start+Array.from(m[0]).length,text:m[0]})
   }
 }
 const out=[]
 for(const f of found.sort((a,b)=>a.start-b.start||b.end-a.end))
   if(!out.length||out.at(-1).end<=f.start)out.push(f)
 return out
}
