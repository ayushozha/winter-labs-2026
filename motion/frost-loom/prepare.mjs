import {copyFile,mkdir} from 'node:fs/promises'
const root=new URL('./',import.meta.url)
await mkdir(new URL('assets/',root),{recursive:true})
for (const name of ['ice.js','paint.js']) {
  await copyFile(new URL('../../projects/frost-loom/'+name,root),new URL('assets/'+name,root))
}
