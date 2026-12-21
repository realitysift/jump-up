const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const coverage=require('./coverage.cjs')
const src=fs.readFileSync(__dirname+'/probe.js','utf8')
function transport(){
 const pending=[],blocks=[]
 let Probe
 const ctx={AudioWorkletProcessor:class{
  constructor(){this.port={postMessage:a=>pending.push(structuredClone(a))}}
 },registerProcessor:(name,klass)=>{assert.equal(name,'ju-clock-r02');Probe=klass}}
 vm.runInNewContext(src,ctx)
 const probe=new Probe()
 function push(frame,channels,n){
  ctx.currentFrame=frame
  const output=new Float32Array(n)
  assert.equal(probe.process([channels],[[output]]),true)
  assert(output.every(v=>v===0))
 }
 function drain(){blocks.push(...pending.splice(0))}
 return {push,drain,blocks}
}
function render({rate=48000,n=128,duration=2020,offset=31,delay=0,tail=0,pause=false,disconnect=false}={}){
 const t=transport(),begin=Math.round(rate*.5)+offset,stop=begin+Math.round(duration*rate/1000)
 const end=rate*4,pcm=new Float32Array(n),silent=new Float32Array(n)
 let blockedUntil=-1,backlog=0
 for(let f=0;f<end+n*16;f+=n){
  // Inject a suspended period by draining without rendering more frames.
  if(pause&&f<=rate&&f+n>rate)for(let i=0;i<20;i++)t.drain()
  for(let j=0;j<n;j++){
   const frame=f+j
   pcm[j]=frame<begin||frame>=stop ? .2:frame<begin+rate*tail/1000 ? .015:0
  }
  t.push(f,disconnect&&f===n?[]:[silent,pcm],n)
  if(blockedUntil<0&&f+n>begin)blockedUntil=f+Math.ceil(rate*delay/1000)
  if(f>=blockedUntil)t.drain()
  else backlog++
 }
 t.drain()
 if(delay)assert(backlog>=Math.floor(rate*delay/1000/n))
 return {blocks:t.blocks,result:coverage(t.blocks,rate,0,end)}
}
let cases=0
for(const rate of [44100,48000])for(const n of [128,256])for(const offset of [0,31,127])
 for(const duration of [1800,1980,1999,2000,2001,2020,2200]){
  const spec={duration,rate,n,offset}
  const {result:r}=render(spec)
  const actual=Math.round(duration*rate/1000)*1000/rate
  assert(r.lowMs<=actual&&r.highMs>=actual,JSON.stringify({spec,r}))
  if(r.status!=='AMBIGUOUS')assert.equal(r.status,actual<2000?'BELOW':'ABOVE_OR_EQUAL')
  if(duration===2000)assert.equal(r.status,'AMBIGUOUS')
  if(duration===1800||duration===2200)assert.notEqual(r.status,'AMBIGUOUS')
  for(const delay of [139,600])assert.deepEqual(render({...spec,delay,pause:true}).result,r)
  cases++
 }
console.log(cases,'grid cases x immediate, 139 and 600 ms queued delivery PASS')
const wet=render({duration:2200,tail:320}).result
assert.equal(wet.status,'BELOW')
console.log('Synthetic 320 ms wet return',wet)
const {blocks}=render()
const invalid=(b,reason)=>{
 const r=coverage(b,48000,0,192000)
 assert.equal(r.reason,reason)
 assert.deepEqual(Object.keys(r),['status','reason','frame'])
}
invalid(blocks.slice(1),'missing-start')
invalid(blocks.slice(0,-2),'missing-end')
invalid(blocks.toSpliced(21,1),'discontinuity')
invalid(blocks.toSpliced(4,0,blocks[4]),'discontinuity')
invalid(blocks.toSpliced(4,2,blocks[5],blocks[4]),'discontinuity')
invalid(blocks.toSpliced(4,1,[]),'packet')
assert.equal(render({disconnect:true}).result.reason,'power')
for(const value of [NaN,Infinity,-1]){
 const b=structuredClone(blocks);b[8][5]=value;invalid(b,'power')
}
const blank=transport()
for(let j=0;j<768;j++)blank.push(128*j,[new Float32Array(128)],128)
blank.drain()
const zero=coverage(blank.blocks,48000,0,98304)
assert(zero.allZero&&zero.status==='ABOVE_OR_EQUAL')
assert.equal(coverage([],48000,0,98304).status,'UNVERIFIED')
console.log('Zero PCM vs absent channels, truncated, duplicate, shuffled, lost, invalid data PASS')
// Optional archived post-gate measurements, never fabricate missing rows.
if(process.argv[2]){
 const {output,trace}=JSON.parse(fs.readFileSync(process.argv[2]))
 const rate=output.rate,packets=[]
 for(let i=0;i+16<=output.quanta.length;i+=16)
  packets.push(Float64Array.from(output.quanta.slice(i,i+16).flatMap(([t,p,n])=>[t,n,p])))
 const expected=[1738.667,1925.333,1965.333,2144]
 const frame=t=>Math.round((trace.spec.start/1000+t)*rate)
 for(const [i,d] of expected.entries()){
  const a=output.actions[2*i+2][1],b=output.actions[2*i+3][1]
  const r=coverage(packets,rate,frame(a-.08),frame(b+.1))
  assert(Math.abs(r.quietMs-d)<.001)
  assert.equal(r.status,i===3?'ABOVE_OR_EQUAL':'BELOW')
  console.log('Archived Cellar command / measured ms',Math.round(1000*(b-a)),r)
 }
}
