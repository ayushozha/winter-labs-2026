import {readFileSync} from 'node:fs'
import {optimize} from './engine.mjs'
const cases=JSON.parse(readFileSync(0,'utf8'))
process.stdout.write(JSON.stringify(cases.map(optimize)))
