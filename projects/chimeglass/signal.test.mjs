import assert from 'node:assert/strict'
import test from 'node:test'
import {RATE,LENGTH,builtins,sample,practice,envelope,resample,describe,similarity,identify,Segmenter,labelError} from './signal.mjs'
const bank=builtins()
test('practice pair is held out from defaults and learns from one example',()=>{
  const query=describe(practice(true))
  assert.equal(identify(query,bank).why,'unknown')
  assert.equal(identify(query,[...bank,{name:'Washer',profile:describe(practice())}]).name,'Washer')
})
const tone=(freq=3000,rate=RATE)=>Float32Array.from({length:2*rate},(_,i)=>.14*Math.sin(2*Math.PI*freq*i/rate))
test('synthetic fixtures stay within the PCM range and last two seconds',()=>{
  for(const item of bank){
    const data=sample(item.name)
    assert.equal(data.length,24000)
    assert.ok(data.every(x=>Math.abs(x)<.5))
    assert.equal(envelope(data).length,125)
    assert.equal(Math.max(...envelope(data)),1)
    assert.deepEqual(data,sample(item.name))
  }
  assert.throws(()=>sample('Noise'))
})
test('built-ins remain distinguishable after delay, gain change and a weak background',()=>{
  for(const item of bank){
    const pcm=sample(item.name)
    const variant=pcm.map((_,i)=>(pcm[i-1370]||0)*.52+.0009*Math.sin(i*.326))
    assert.equal(identify(describe(variant),bank).name,item.name)
    for(const other of bank) if(item!==other)assert.ok(similarity(item.profile,other.profile)<.6)
  }
})
test('silent audio and non-finite windows cannot yield a match',()=>{
  assert.equal(describe(new Float32Array(LENGTH)),null)
  assert.equal(describe(new Float32Array([NaN])),null)
  assert.equal(identify(null,bank).why,'quiet')
  assert.equal(identify(describe(tone()),[]).why,'unknown')
})
test('personal tone is unknown before teaching, recognized later, and refused on ambiguity',()=>{
  const profile=describe(tone())
  assert.equal(identify(profile,bank).why,'unknown')
  const taught=[...bank,{name:'Washer',profile}]
  assert.equal(identify(describe(tone().map(x=>x*.41)),taught).name,'Washer')
  assert.equal(identify(profile,[...taught,{name:'Dryer',profile}]).why,'ambiguous')
  assert.deepEqual(Object.keys(profile),['spectrum','rhythm','bars'])
  assert.equal(profile.spectrum.length+profile.rhythm.length+profile.bars.length,207)
})
test('resampling preserves a taught frequency over 8, 44.1 and 48 kHz devices',()=>{
  const reference=describe(tone(1110))
  for (const rate of [8000,44100,48000]){
    const converted=resample(tone(1110,rate),rate)
    assert.equal(converted.length,LENGTH)
    assert.ok(similarity(reference,describe(converted))>.99)
  }
  assert.throws(()=>resample(tone(),0))
})
test('trigger ignores quiet, assembles uneven blocks and waits for a quiet interval to rearm',()=>{
  const read=new Segmenter(44100), clips=[]
  const feed=pcm=>{ for(let i=0;i<pcm.length;i+=2048)read.push(pcm.subarray(i,i+2048),data=>clips.push(data)) }
  feed(new Float32Array(44100))
  assert.equal(clips.length,0)
  feed(tone(900,44100));feed(tone(900,44100))
  assert.equal(clips.length,1)
  assert.equal(clips[0].length,LENGTH)
  assert.equal(read.window.every(x=>x===0),true)
  feed(new Float32Array(44100*.25))
  feed(tone(1280,44100))
  assert.equal(clips.length,2)
})
test('a two-second manual recording can end quietly, unlike the live detector',()=>{
  const manual=new Segmenter(48000,true)
  let n=0
  manual.push(new Float32Array(95999),()=>n++)
  assert.equal(n,0)
  manual.push(new Float32Array(1),clip=>{n++;assert.equal(describe(clip),null)})
  assert.equal(n,1)
})
test('duplicate labels, blank names, direction overrides and excess examples are rejected',()=>{
  for(const bad of ['','   ','tIMer ','Bell\u202efdd','X'.repeat(25)])assert.ok(labelError(bad,bank))
  assert.equal(labelError('  Washer  ',bank),'')
  assert.ok(labelError('Oven',new Array(15).fill(bank[0])))
})
