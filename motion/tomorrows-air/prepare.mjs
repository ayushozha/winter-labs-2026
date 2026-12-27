import {copyFile,mkdir} from 'node:fs/promises'
const root=new URL('./',import.meta.url)
await mkdir(new URL('assets/',root),{recursive:true})
for(const f of ['current.js','ocean.js'])await copyFile(new URL('../../projects/tomorrows-air/'+f,root),new URL('assets/'+f,root))
