// Rebuild the diagrams and source audio for this film from the app itself.
import {writeFile,mkdir} from 'node:fs/promises'
import {sample,builtins,practice,describe,similarity,RATE} from '../../projects/chimeglass/signal.mjs'
const assets=new URL('./assets/',import.meta.url),audio=new URL('./audio/',import.meta.url)
for(const dir of [assets,audio])await mkdir(dir,{recursive:true})
const fixtures={Doorbell:sample('Doorbell'),Knock:sample('Knock'),Timer:sample('Timer'),Washer:practice(),Check:practice(true)}
const profiles=Object.fromEntries(Object.entries(fixtures).map(([name,data])=>[name,describe(data)]))
const bank=[...builtins(),{name:'Washer',profile:profiles.Washer}]
const ranking=bank.map(({name,profile})=>[name,similarity(profiles.Check,profile)]).sort((a,b)=>b[1]-a[1])
const curves=Object.fromEntries(Object.entries(profiles).map(([name,p])=>[name,[...p.bars]]))
const payload={curves,ranking,spectrum:[...profiles.Washer.spectrum],rhythm:[...profiles.Washer.rhythm]}
await writeFile(new URL('measures.js',assets),'window.MEASURES='+JSON.stringify(payload,(_,v)=>typeof v==='number'?+v.toFixed(5):v)+'\n')
const sr=48000,len=128*sr
const buffer=Buffer.alloc(44+2*len)
buffer.write('RIFF',0);buffer.writeUInt32LE(buffer.length-8,4)
buffer.write('WAVEfmt ',8);buffer.writeUInt32LE(16,16)
buffer.writeUInt16LE(1,20);buffer.writeUInt16LE(1,22)
buffer.writeUInt32LE(sr,24);buffer.writeUInt32LE(2*sr,28)
buffer.writeUInt16LE(2,32);buffer.writeUInt16LE(16,34)
buffer.write('data',36);buffer.writeUInt32LE(len*2,40)
for(const [when,name,level] of [[.36,'Knock',.82],[3.08,'Doorbell',.76],[13,'Doorbell',.56],[15.53,'Knock',.74],[18.44,'Timer',.52],[29.31,'Check',.72],[42.41,'Washer',.58],[53.08,'Washer',.53],[62.38,'Washer',.57],[66,'Check',.57],[85.13,'Check',.7],[124.25,'Doorbell',.62]]){
  const clip=fixtures[name]
  for(let i=0;i<2*sr;i++){
    const x=i*RATE/sr,j=Math.floor(x),p=x-j
    const y=(1-p)*clip[j]+p*(clip[j+1]||0)
    buffer.writeInt16LE(Math.round(32767*y*level),44+2*(Math.round(when*sr)+i))
  }
}
await writeFile(new URL('sound-cues.wav',audio),buffer)
console.log('Similarity results',ranking)
