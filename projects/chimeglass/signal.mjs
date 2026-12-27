// Two-second household sound signatures. No models, storage or service calls.
export const RATE = 12000, LENGTH = RATE * 2
const TAU = Math.PI * 2

// Original synthetic examples. Volume is deliberately modest on first playback.
export function sample(kind) {
  const wave = new Float32Array(LENGTH)
  let seed = 91
  function ping(start, fn) {
    for (let i = Math.round(start * RATE); i < wave.length; i++) {
      const t = i / RATE - start
      wave[i] += fn(t)
    }
  }
  const sin = (f,t) => Math.sin(TAU * f * t)
  if (kind === 'Doorbell') {
    for (const [start,f] of [[.016,780],[1.016,620]]) {
      ping(start,t => .19 * Math.min(1,t / .049) * Math.exp(-5.55*t)
        * (sin(f,t) + .29*sin(2.008*f,t) + .12*sin(3.97*f,t)))
    }
  } else if (kind === 'Knock') {
    for (const start of [.034,.331,.692]) {
      ping(start,t => {
        seed = Math.imul(seed,1664525) + 1013904223 >>> 0
        const dust = ((seed / 4294967296) * 2 - 1) * Math.exp(-66*t)
        return .19 * Math.min(1,t/.004) * (dust + Math.exp(-27*t) * (sin(170,t) + .4*sin(385,t)))
      })
    }
  } else if (kind === 'Timer') {
    for (const start of [.04,.36,1.04,1.36]) {
      ping(start,t => .126 * Math.max(0,Math.min(1,t*220,(.15-t)*80)) * (sin(1660,t) + .34*sin(2475,t)))
    }
  } else throw new Error('Unknown example')
  return wave
}

// A distinct, appliance-like practice clip. The test version is quieter and later.
export function practice(test=false){
  const wave=new Float32Array(LENGTH)
  for(const at of [.045,.215,.83,1]){
    for(let i=0;i<LENGTH;i++){
      const u=i/RATE-at-(test ? .11 : 0)
      if(u>0&&u<.52)wave[i]+=(test ? .1 : .29)*Math.sin(TAU*1190*u)*Math.min(1,u*150)*Math.exp(-12*u)
    }
  }
  return wave
}

export function envelope(pcm, bars=125) {
  const peaks = new Float32Array(bars)
  for (let i=0;i<bars;i++) {
    let energy = 0
    const a = Math.floor(i*pcm.length/bars), b = Math.floor((i+1)*pcm.length/bars)
    for (let j=a;j<b;j++) energy += pcm[j]**2
    peaks[i] = Math.sqrt(energy/Math.max(1,b-a))
  }
  const scale = Math.max(.003,...peaks)
  return peaks.map(t => t / scale)
}

// Integrate input samples over each output interval, preserving wall-clock time.
export function resample(pcm, inputRate) {
  if (!Number.isFinite(inputRate) || inputRate <= 0) throw new Error('Invalid sample rate')
  if (inputRate === RATE) return pcm.slice(0,LENGTH)
  const step = inputRate / RATE
  const out = new Float32Array(Math.min(LENGTH,Math.floor(pcm.length/step)))
  for(let i=0;i<out.length;i++) {
    const a=i*step,b=(i+1)*step
    let sum=0
    for(let j=Math.floor(a);j<b && j<pcm.length;j++) sum+=pcm[j]*(Math.min(b,j+1)-Math.max(j,a))
    out[i]=sum/step
  }
  return out
}

const N=512, BANDS=32, HOP=480
const hann=Float64Array.from({length:N},(_,i)=>.5-.5*Math.cos(TAU*i/(N-1)))
const bands=Uint8Array.from({length:N/2},(_,i)=>Math.min(BANDS-1,Math.max(0,Math.floor(Math.log2((i*RATE/N)/70)*5))))
const cos=Float64Array.from(hann,(_,i)=>Math.cos(TAU*i/N))
const sin=Float64Array.from(hann,(_,i)=>Math.sin(TAU*i/N))
function spectrum(pcm,offset) {
  const re=new Float64Array(N), im=new Float64Array(N)
  // Iterative radix-two FFT. Reverse the input bit order before the butterflies.
  for(let i=0,j=0;i<N;i++) {
    re[j]=(pcm[offset+i]||0)*hann[i]
    let bit=N>>1
    while (bit && (j & bit)) { j ^= bit; bit >>= 1 }
    j |= bit
  }
  for(let width=2;width<=N;width*=2) {
    const half=width>>1
    for(let k=0;k<N;k+=width) for(let j=0;j<half;j++){
      const l=k+j,r=l+half,p=N*j/width
      const x=re[r]*cos[p]+im[r]*sin[p],y=im[r]*cos[p]-re[r]*sin[p]
      re[r]=re[l]-x; im[r]=im[l]-y; re[l]+=x; im[l]+=y
    }
  }
  const frame = new Float64Array(BANDS)
  for(let i=2;i<N/2;i++) frame[bands[i]]+=re[i]**2+im[i]**2
  return frame.map(Math.sqrt)
}
function unit(v) {
  const norm=Math.hypot(...v)
  return norm>0?v.map(x=>x/norm):v
}
function dot(a,b) {
  let sum=0
  for(let i=0;i<a.length;i++) sum+=a[i]*b[i]
  return sum
}
export function describe(pcm) {
  const energies=[]
  for(let i=0;i<pcm.length;i+=120) {
    let e=0
    for(let j=i;j<i+120 && j<pcm.length;j++) e+=pcm[j]*pcm[j]
    energies.push(Math.sqrt(e/120))
  }
  const peak=Math.max(0,...energies)
  if(!Number.isFinite(peak)||peak<.003) return null
  const onset=Math.max(0,energies.findIndex(x=>x>=peak*.17)-1)*120
  const pooled=new Float64Array(BANDS),rhythm=new Float64Array(LENGTH/HOP)
  for(let t=0;t<rhythm.length;t++){
    const frame=spectrum(pcm,onset+t*HOP)
    const energy=Math.hypot(...frame)
    if(energy < peak*3.5) continue
    for(let k=0;k<BANDS;k++) pooled[k]+=frame[k]
    rhythm[t]=Math.sqrt(energy)
  }
  if(!rhythm.some(x=>x>0)) return null
  // The profile carries coarse measurements only, without PCM or spectral phase.
  return {spectrum:unit(pooled),rhythm:unit(rhythm),bars:envelope(pcm)}
}

export function similarity(a,b){
  let timing=0
  for(let delta=-2;delta<=2;delta++){
    let total=0
    for(let k=0;k<a.rhythm.length;k++) total+=a.rhythm[k]*(b.rhythm[k+delta]||0)
    timing=Math.max(timing,total)
  }
  return Math.min(1,.62*dot(a.spectrum,b.spectrum)+.38*timing)
}
export function identify(profile,library) {
  if(!profile) return {name:null,why:'quiet'}
  const ranked=library.map(item=>({name:item.name,score:similarity(profile,item.profile)}))
    .sort((a,b)=>b.score-a.score)
  if(!ranked.length || ranked[0].score<.77) return {name:null,why:'unknown'}
  if(ranked.length>1 && ranked[0].score-ranked[1].score<.055) return {name:null,why:'ambiguous'}
  return {...ranked[0],why:'match'}
}
export function builtins(){
  return ['Doorbell','Knock','Timer'].map(name=>({name,kind:name,profile:describe(sample(name))}))
}
export function labelError(name,library) {
  const n=name.trim()
  if(!n || n.length>24 || /[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(n)) return 'Use a name from 1 to 24 characters.'
  if(library.some(item=>item.name.toLowerCase()===n.toLowerCase())) return 'That name is already in the library.'
  if(library.length>=15) return 'Remove a taught sound before adding another.'
  return ''
}

// Capture in 10 ms blocks. Event windows start only on a rise above the noise floor.
// Suppress a steady source after its first window until it falls quiet.
export class Segmenter {
  constructor(rate,always=false) {
    this.rate=rate
    this.block=Math.round(rate/100)
    this.window=new Float32Array(rate*2)
    this.tail=new Float32Array(this.block)
    this.used=0
    this.floor=.001
    this.next=always ? 0 : -1
    this.quiet=0
    this.armed=true
  }
  push(samples,complete) {
    for(let j=0;j<samples.length;j++){
      this.tail[this.used++]=samples[j]
      if(this.used<this.block) continue
      this.used=0
      let power=0
      for(const x of this.tail) power+=x*x
      const rms=Math.sqrt(power/this.block)
      const gate=Math.max(.008,this.floor*3.8)
      if(this.next<0){
        if(this.armed && rms>=gate) this.next=0
        else {
          if(rms<gate) this.floor=.96*this.floor+.04*rms
          this.quiet=rms<gate ? this.quiet+1 : 0
          if(this.quiet>=24) this.armed=true
          continue
        }
      }
      const copy=Math.min(this.block,this.window.length-this.next)
      this.window.set(this.tail.subarray(0,copy),this.next)
      this.next+=copy
      if(this.next===this.window.length) {
        const pcm=resample(this.window,this.rate)
        this.clear()
        this.armed=false
        complete(pcm)
      }
    }
  }
  clear(){
    this.window.fill(0); this.tail.fill(0); this.used=0; this.next=-1; this.quiet=0
  }
}
