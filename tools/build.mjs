import { execFileSync } from 'node:child_process'
import { readdir, readFile, mkdir, writeFile, copyFile, rm } from 'node:fs/promises'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const root=fileURLToPath(new URL('../',import.meta.url))
const out=path.join(root,'dist')
const html=t=>String(t).replace(/[<>"&']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const gh='https://github.com/ayushozha/winter-labs-2026/tree/main/projects/'
async function copyWeb(from,to){
  await mkdir(to,{recursive:true})
  for(const f of await readdir(from,{withFileTypes:true})){
    if(f.name.startsWith('.')||f.isSymbolicLink())continue
    const src=path.join(from,f.name),dest=path.join(to,f.name)
    if(f.isDirectory() && ['assets','public','data'].includes(f.name))await copyWeb(src,dest)
    if(f.isFile() && /^OFL-[a-z0-9-]+\.txt$/.test(f.name))await copyFile(src,dest)
    if(f.isFile() && /\.(?:html|m?js|css|webmanifest|json|wasm|svg|webp|png|jpe?g|woff2|vtt|csv|pdf)$/i.test(f.name) &&
       !/\.test\.|\.local\.|^project\.json|^package/.test(f.name))await copyFile(src,dest)
  }
}
const frame=(title,body)=>'<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+html(title)+'</title><style>body{background:#121415;color:#f9f7f4;max-width:1080px;margin:auto;padding:5vw 6vw;font:18px/1.55 system-ui}h1{font:normal clamp(44px,6.3vw,78px)/1.04 Georgia,serif;letter-spacing:-.04em;margin:28px 0}p{max-width:40em;color:#cfcdcc}a{color:inherit;text-underline-offset:.25em}a:hover,a:focus{color:#ffb981}video{display:block;max-width:100%;width:100%;aspect-ratio:16/9;background:#000}header,small{font:600 .78rem/1.4 system-ui;text-transform:uppercase;letter-spacing:.16em;color:#ffb981}article{border-top:1px solid #414344;padding:24px 0}h2{font-weight:500;letter-spacing:-.03em;margin:0}nav{display:flex;gap:28px;flex-wrap:wrap;margin-top:22px}section{margin:55px 0}</style><main>'+body+'</main></html>'
assert.equal(path.dirname(out),path.resolve(root))
await rm(out,{recursive:true,force:true})
await mkdir(out)
await copyWeb(path.join(root,'lib'),path.join(out,'lib'))
const catalog=[]
const dirs=await readdir(path.join(root,'projects'),{withFileTypes:true})
for(const dir of dirs.filter(x=>x.isDirectory()&&!x.name.startsWith('.')).sort((a,b)=>a.name.localeCompare(b.name))){
  const slug=dir.name
  assert.match(slug,/^[a-z][a-z0-9-]+$/)
  const src=path.join(root,'projects',slug),dest=path.join(out,slug)
  const meta=JSON.parse(await readFile(path.join(src,'project.json'),'utf8'))
  assert.ok(meta.name && meta.pitch && meta.event && meta.eventUrl.startsWith('https://'))
  if (meta.draft)continue
  await readFile(path.join(src,'index.html'))
  await copyWeb(src,dest)
  if(slug==='hourfold'){
    const python=process.platform==='win32'?'py':'python3'
    const options=process.platform==='win32'?['-3','-I']:['-I']
    execFileSync(python,[...options,path.join(src,'tools-local','package_guide.py'),'--dist'],{cwd:root})
  }
  const {name,pitch,event}=meta
  const film=meta.film===true
  catalog.push({slug,name,pitch,event,film})
  if(film){
    const track=meta.captions?'<track default kind="captions" srclang="en" label="English" src="./captions.vtt">':''
    await writeFile(path.join(dest,'watch.html'),frame(name+' | Demo','<header>'+html(event)+'</header><h1>'+html(name)+'</h1><video controls playsinline preload="metadata" poster="poster.jpg" src="/films/'+slug+'.mp4">'+track+'</video><p>'+html(pitch)+'</p><nav><a href="./">Try the project</a><a href="'+gh+slug+'">View the source</a><a href="/films/'+slug+'.mp4">MP4</a></nav>'))
  }
}
await writeFile(path.join(out,'catalog.json'),JSON.stringify(catalog,null,2))
await writeFile(path.join(out,'index.html'),frame('Winter Labs','<header>December 2026 · Field notes</header><h1>Winter Labs</h1><p>Small working prototypes by Ayush Ojha with AI assistance. Each project includes its own demo, source and notes on limitations.</p><section>'+catalog.map(({slug,name,pitch,event,film})=>'<article><small>'+html(event)+'</small><h2><a href="./'+slug+'/">'+html(name)+'</a></h2><p>'+html(pitch)+'</p><nav>'+(film?'<a href="./'+slug+'/watch.html">Watch demo</a>':'')+'<a href="'+gh+slug+'">Source and notes</a></nav></article>').join('')+'</section>'))
console.log('Built '+catalog.length+' independent projects')
