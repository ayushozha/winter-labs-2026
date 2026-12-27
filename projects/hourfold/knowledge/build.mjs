import {spawnSync} from 'node:child_process'
import fs from 'node:fs'
import {basename,join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {Client} from '@modelcontextprotocol/sdk/client/index.js'
import {StdioClientTransport} from '@modelcontextprotocol/sdk/client/stdio.js'
import {tmpdir} from 'node:os'
const dir=dirname(fileURLToPath(import.meta.url))
const docs=JSON.parse(fs.readFileSync(join(dir,'guide.json'),'utf8'))
const output=join(dir,'bundle')
if(fs.existsSync(output))throw Error('Build in a clean copy without the bundle directory.')
const here=fs.mkdtempSync(join(tmpdir(),'hourfold-'))
const target=join(here,'export'),receiver=join(here,'receiver'),skills=join(here,'skills')
const config=join(here,'box.config.json'),mount=join(receiver,'knolo-mcp.json')
const audit=join(receiver,'audit')
for(const d of [skills,target,join(here,'managed'),audit])fs.mkdirSync(d,{recursive:true})
const paths={cli:'cli/bin/knolo.mjs',box:'box/bin/knolo-box.mjs',mcp:'mcp/bin/knolo-mcp.mjs'}
const tools=name=>join(dir,'node_modules','@knolo',paths[name])
function env(home){
 return {...Object.fromEntries(['SystemRoot','WINDIR','Path','PATH','TEMP','TMP','LANG'].filter(k=>process.env[k]).map(k=>[k,process.env[k]])),
  USERPROFILE:home,HOME:home,APPDATA:join(home,'appdata'),LOCALAPPDATA:join(home,'local'),XDG_CONFIG_HOME:join(home,'.config')}
}
function run(home,name,...args){
 const result=spawnSync(process.execPath,[tools(name),...args],{cwd:home,env:env(home),encoding:'utf8'})
 assert.equal(result.status,0,(result.stderr+result.stdout).slice(-620))
 return result.stdout.trim()
}
const cli=(...args)=>run(receiver,'cli',...args)
const box=(...args)=>run(here,'box',...args)
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'))
try{
for(const [id,query,title,rule,example,caution,url] of docs){
 const dest=join(skills,id)
 assert.match(id,/^[a-z-]+$/)
 fs.mkdirSync(dest)
 const text=['# '+title,rule,example,caution,'Reference '+url,'Hourfold • IANA 2026f • Apache-2.0'].join('\n\n')+'\n'
 fs.writeFileSync(join(dest,'SKILL.md'),text)
}
box('init','--config',config,'--skills',skills,'--managed-skills',join(here,'managed'),'--agent','publisher')
box('build','--config',config)
const pin=read(join(here,'.knolo','box','pins.json')).scopes.skills
const {sha256,stateRoot}=pin
box('export','--config',config,'--out',target,'--license','Apache-2.0')
const pack=join(target,'skills.v5'),policy=join(here,'.knolo','box','policy.json')
cli('verify',pack)
cli('mount','add','sha256:'+sha256,'--path',pack,'--policy',policy,'--config',mount,'--id','skills','--agent','receiver','--audit-dir',audit)
const client=new Client({name:'hourfold',version:'1.0.0'})
const transport=new StdioClientTransport({command:process.execPath,args:[tools('mcp'),'--config',mount],cwd:receiver,env:env(receiver)})
await client.connect(transport)
const results=[]
try{
 for(const [id,query] of docs){
  const r=await client.callTool({name:'knolo_search',arguments:{query:'"'+query+'"',imageIds:['skills'],limit:5}})
  assert(!r.isError,r.content[0].text.slice(0,300))
  const data=JSON.parse(r.content[0].text)
  const hits=data.hits
  assert(hits.length>=1,'No results for '+query)
  assert(hits[0].excerpt.includes('skills/'+id+'/SKILL.md'),'Unexpected first match for '+query)
  results.push({guide:id,query,hits:hits.length,objectId:hits[0].objectId})
  console.log(query,hits.length)
  if(results.length!==1) continue
  const file=fs.readdirSync(audit).find(f=>/^qr_\w+\.json$/.test(f))
  const receiptId=file.split('.')[0],proof=join(target,'receipt.json')
  cli('receipt','export',receiptId,'--config',mount,'--out',proof)
  const verify=JSON.parse(cli('receipt','verify',proof,'--pack',pack))
  const cite=JSON.parse(cli('receipt','cite',proof,'--pack',pack))
  assert.equal(verify.ok,true)
  assert.equal(verify.integrity,'record-and-replay')
  assert.equal(verify.decision,'allow')
  assert.equal(verify.byteSha256,sha256)
  assert.equal(verify.stateRoot,stateRoot)
  assert.equal(cite.pack.byteSha256,sha256)
  assert.equal(cite.pack.stateRoot,stateRoot)
  assert.equal(verify.receiptId,receiptId)
  for(const [name,value] of Object.entries({verify,cite,pin:{sha256,stateRoot}})){
   fs.writeFileSync(join(target,name+'.json'),JSON.stringify(value,null,2)+'\n')
  }
 }
}finally{await client.close()}
fs.writeFileSync(join(target,'queries.json'),JSON.stringify(results,null,2)+'\n')
const approved=['skills.v5','pin.json','verify.json','cite.json','receipt.json','queries.json']
for(const name of approved){
 const body=fs.readFileSync(join(target,name)).toString()
 assert(!body.includes(here)&&!/[A-Z]:[\\]+Users[\\]+|\/Users\/|\/home\/|userprofile|\\AppData\\/i.test(body),'Private path in '+name)
}
fs.mkdirSync(output)
for(const name of approved)fs.copyFileSync(join(target,name),join(output,name))
fs.copyFileSync(policy,join(output,'policy.json'))
console.log('Pass',results.length,sha256,stateRoot)
}finally{
 if(dirname(here)===tmpdir()&&/^hourfold-[a-zA-Z0-9]{6}$/.test(basename(here))&&!fs.lstatSync(here).isSymbolicLink()){
  fs.rmSync(here,{recursive:true})
 }
}
