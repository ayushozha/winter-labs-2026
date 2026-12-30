"""Run against a DiCo-NLI English participant CSV, ignoring all label fields."""
import csv,json,sys,subprocess,pathlib
with open(sys.argv[1],encoding='utf-8-sig',newline='') as f:
    rows=list(csv.DictReader(f))
pairs=[[r['text1'],r['text2']] for r in rows]
code="""import {infer} from './model.mjs'
import fs from 'node:fs'
console.log(JSON.stringify(JSON.parse(fs.readFileSync(0,'utf8')).map(([a,b])=>infer(a,b))))"""
labels=json.loads(subprocess.check_output(['node','--input-type=module','-e',code],input=json.dumps(pairs).encode(),cwd=pathlib.Path(__file__).parent))
assert len(labels)==len(rows)
with open(sys.argv[2],'x',encoding='utf-8',newline='') as f:
    writer=csv.writer(f)
    writer.writerow(['instance_id','label'])
    writer.writerows((r['instance_id'],label) for r,label in zip(rows,labels))
