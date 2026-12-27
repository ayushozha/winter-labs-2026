import {mkdir,copyFile} from 'node:fs/promises'
const directory=new URL('./',import.meta.url)
await mkdir(new URL('assets/',directory),{recursive:true})
for(const js of ['scene.js','tilt.js']) {
  await copyFile(new URL('../../projects/tinsel-tilt/'+js,directory),new URL('assets/'+js,directory))
}
