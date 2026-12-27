import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const root=dirname(fileURLToPath(import.meta.url))
const bin=join(root,'node_modules','@knolo','cli','bin','knolo.mjs')
const bundle=join(root,'bundle')
const file=n=>join(bundle,n)
const read=n=>JSON.parse(fs.readFileSync(file(n+'.json'),'utf8'))
function exec(...args){return execFileSync(process.execPath,[bin,...args],{encoding:'utf8'}).trim()}
exec('verify',file('skills.v5'))
for(const op of ['verify','cite']){
 const result=JSON.parse(exec('receipt',op,file('receipt.json'),'--pack',file('skills.v5')))
 assert.deepEqual(result,read(op))
 console.log(op,JSON.stringify(result,null,2))
}
const receipt=read('receipt').receipt
assert.equal(receipt.query,'"repeated time"')
assert.equal(receipt.hitCount,1)
assert.equal(read('verify').byteSha256,read('pin').sha256)
assert.equal(read('cite').pack.stateRoot,read('pin').stateRoot)
assert.equal(read('verify').receiptId,receipt.receiptId)
assert.equal(read('queries')[0].objectId,receipt.queryResult.hits[0].objectId)
console.log('All checks passed.')
