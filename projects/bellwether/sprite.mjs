import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
import {normalize,plan} from './engine.mjs'
const [, ,repo,minutes='60']=process.argv
const limit=Number(minutes)
if(!/^[\w-]+\/[\w-][\w.-]*$/.test(repo||'')||![30,60,90,120].includes(limit))throw Error('Expected owner/repo and 30, 60, 90 or 120')
const found=JSON.parse(execFileSync('sprite-env',['connectors','find','github'],{encoding:'utf8'}))
if(found.match!=='connected')throw Error('Connect GitHub in Sprite settings first')
const base=found.connector.gateway_base_url.replace(/\/$/,'')+'/repos/'+repo
async function api(path){
 const r=await fetch(base+path,{redirect:'error',signal:AbortSignal.timeout(15000)})
 if(!r.ok)throw Error('Gateway returned '+r.status)
 return r.json()
}
if((await api('')).visibility!=='public')throw Error('Choose a public repository')
const raw=await api('/issues?state=open&sort=updated&per_page=100')
const issues=raw.filter(x=>!x.pull_request).map(({number,title,state,labels,created_at,comments})=>({number,title,state,labels:labels.map(l=>l.name),created_at,comments}))
const agenda=plan(normalize(issues),limit)
writeFileSync('bellwether-input.json',JSON.stringify({limit,issues,agenda},null,2),{flag:'wx',mode:0o600})
console.log(agenda.tasks.length+' issues scheduled across '+agenda.used+' minutes')
