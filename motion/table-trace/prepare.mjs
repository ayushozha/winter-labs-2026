import {readFile,writeFile} from 'node:fs/promises'
import {analyze} from '../../projects/table-trace/engine.mjs'

const assets=new URL('./assets/',import.meta.url)
const read=path=>readFile(new URL(path,import.meta.url),'utf8')
const snapshots=await Promise.all(['december','january'].map(n=>read('../../projects/table-trace/samples/'+n+'.csv')))
const manifest=JSON.parse(analyze(...snapshots))
const shots=JSON.parse(await read('assets/shots.json'))
await writeFile(new URL('story.js',assets),'window.Demo='+JSON.stringify({shots,manifest})+'\n')
