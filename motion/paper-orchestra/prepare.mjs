import {readFile,writeFile} from 'node:fs/promises'
const root=new URL('./',import.meta.url)
const source=await readFile(new URL('../../projects/paper-orchestra/press.mjs',root),'utf8')
const exposed=['defaults','inks','rgb','work','sheet','firstAngle','buildLut','expose','thresholds','separate']
const wrap='(()=>{\n'+source.replace(/^export /gm,'')+'\nglobalThis.Press={'+exposed.join(',')+'}\n})()\n'
await writeFile(new URL('assets/press-engine.js',root),wrap)
const captures=JSON.parse(await readFile(new URL('assets/shots.json',root),'utf8'))
await writeFile(new URL('assets/mark.js',root),'window.Mark='+JSON.stringify(captures)+'\n')
