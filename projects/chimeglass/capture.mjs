// The audio output is deliberately left silent. Blocks are transferred and reused
// only for as long as the page keeps its explicit microphone session open.
class Tap extends AudioWorkletProcessor {
  constructor(){super(); this.data=new Float32Array(2048); this.pos=0}
  process(inputs){
    const mono=inputs[0]?.[0]
    if(!mono) return true
    for(const value of mono){
      this.data[this.pos++]=value
      if(this.pos===this.data.length) {
        this.port.postMessage(this.data,[this.data.buffer])
        this.data=new Float32Array(2048); this.pos=0
      }
    }
    return true
  }
}
registerProcessor('visual-tap',Tap)
