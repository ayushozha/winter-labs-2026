import {mkdir,copyFile} from 'node:fs/promises'
const root=new URL('./',import.meta.url)
await mkdir(new URL('assets/',root),{recursive:true})
for(const f of ['pinball.js','cabinet.js']){
  await copyFile(new URL('../../projects/pond-pop/'+f,root),new URL('assets/'+f,root))
}
