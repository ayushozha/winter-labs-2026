import {readFile,writeFile} from 'node:fs/promises'
import {initial,report} from '../../projects/merry-pantry/plan.mjs'
import {reply} from '../../projects/merry-pantry/merry.mjs'
const where=new URL('./assets/',import.meta.url)
const shots=JSON.parse(await readFile(new URL('shots.json',where),'utf8'))
const conversation=['Christmas for 6 at 7pm','I have 1 kg potatoes, 4 apples and oil','Actually, make it 8 at 6:30pm','Swap main']
const plans=[]
let state=initial()
for(const line of conversation){
  state=reply(state,line).state
  plans.push(report(state))
}
const buy=plans.map(p=>p.split('\n').find(l=>l.includes('[ ] Potatoes')).split(' · ')[1])
const first=plans[3].split('PREP TIMELINE\n')[1].split(' · ')[0]
const headlines=plans[3].split('\n').slice(1,3)
const menu=plans[3].split('MENU\n')[1].split('\nTO BUY')[0].trim().split('\n\n').map(s=>s.split('\n')[0])
await writeFile(new URL('demo.js',where),'window.MerryDemo='+JSON.stringify({shots,buy,first,headlines,menu})+'\n')
