import {copyFile,mkdir} from 'node:fs/promises'
const root=new URL('./',import.meta.url)
await mkdir(new URL('assets/',root),{recursive:true})
for(const name of ['movement.js','show.js']){
  await copyFile(new URL('../../projects/twelve-bells/'+name,root),new URL('assets/'+name,root))
}
