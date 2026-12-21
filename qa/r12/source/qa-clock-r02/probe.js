// QA-only, one passive input after outputGate. No connection to the judge.
// One message per 16 quanta. Never send PCM. No outputs are written.
class ClockProbe extends AudioWorkletProcessor {
 constructor(){
  super()
  this.done=false
  this.port.onmessage=e=>{if(e.data==='stop')this.done=true}
  this.block=new Float64Array(48)
  this.index=0
 }
 process(inputs,outputs){
  if(this.done)return false
  const x=inputs[0], n=outputs[0][0].length
  let sum=0
  for(let c=0;c<x.length;c++){
   const ch=x[c]
   if(ch.length!==n)sum=NaN
   for(let i=0;i<n;i++)sum+=ch[i]*ch[i]
  }
  const a=this.block
  a[this.index++]=currentFrame
  a[this.index++]=n
  a[this.index++]=x.length?sum/(x.length*n):NaN
  if(this.index===a.length){
   this.port.postMessage(a)
   this.index=0
  }
  return true
 }
}
if(!globalThis.juClockR02){
 registerProcessor('ju-clock-r02',ClockProbe)
 globalThis.juClockR02=true
}
