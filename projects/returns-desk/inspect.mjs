import { readFileSync } from 'node:fs'
import { read,inspect } from './engine.mjs'
const runs=read(readFileSync(process.argv[2],'utf8'))
const baseline=runs.get(process.argv[3])??runs.values().next().value
for(const [id,steps] of runs)console.log(JSON.stringify({id,...inspect(steps,baseline)}))
