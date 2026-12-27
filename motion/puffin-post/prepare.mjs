import {copyFile,mkdir} from 'node:fs/promises'
const folder=new URL('./',import.meta.url)
await mkdir(new URL('assets/',folder),{recursive:true})
for(const filename of ['flight.js','valley.js']) {
  await copyFile(new URL('../../projects/puffin-post/'+filename,folder),new URL('assets/'+filename,folder))
}
