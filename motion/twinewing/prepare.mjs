import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import path from 'node:path'

const here=path.dirname(fileURLToPath(import.meta.url)), out=path.join(here,'assets')
const game=path.join(here,'../../projects/twinewing')
await mkdir(out,{recursive:true})
const text=async f=>(await readFile(path.join(game,f),'utf8')).replace(/^import .*$/gm,'').replace(/^export /gm,'')
const core=await text('flight.mjs')
const paint=(await text('paint.mjs')).replace(/\brad\b/g,'turnRad')
const api='W,H,levels,start,advance,candidate,clasp,targets,position,nectar,score,collected,painter'
await writeFile(path.join(out,'flight.js'),'window.Twine=(()=>{\n'+core+'\n'+paint+'\nreturn {'+api+'}\n})()')
for(const f of ['orchard.png','inter-latin-wght-normal.woff2']){
 await copyFile(path.join(game,'assets',f),path.join(out,f))
}
console.log('Prepared game renderer and original scene')
