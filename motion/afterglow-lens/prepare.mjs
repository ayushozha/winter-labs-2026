import {copyFile,mkdir} from 'node:fs/promises'
const root=new URL('./',import.meta.url)
await mkdir(new URL('assets/',root),{recursive:true})
for(const f of ['exposure.js','festival.js'])await copyFile(new URL('../../projects/afterglow-lens/'+f,root),new URL('assets/'+f,root))
