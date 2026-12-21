// Mock browser boundaries, exercise actual embedded observer and probe code.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const deck=JSON.parse(fs.readFileSync('JumpUp-CPU19.html','utf8').split('const deckHTML=')[1].split(';\n')[0])
const src=deck.slice(deck.indexOf('const R9_DATA='),deck.indexOf('window.r9Watch=shadow9'))
const tick=()=>new Promise(resolve=>setImmediate(resolve))
async function run(kind,mode){
 let node,connections=0,timers=0,loads=0
 const parent={location:{search:mode==='bypass'?'?scoring=v1':''},r9Capture:mode!=='normal',r9ClockWindow:{fromMs:1000,toMs:4000}}
 if(mode==='capture')delete parent.r9ClockWindow
 const ctx={createBiquadFilter:()=>({frequency:{},gain:{},Q:{},getFrequencyResponse:(f,m)=>m.fill(1)}),sampleRate:48000,state:'running',currentTime:0,addEventListener(){},destination:{},
  audioWorklet:mode==='unsupported'?undefined:{async addModule(){loads++;if(mode==='broken')throw Error('unsupported')}}
 }
 class Worklet{
  constructor(){node=this;this.port={postMessage:m=>assert.equal(m,'stop'),close:()=>{this.closed=true}}}
  connect(x){assert.equal(x,ctx.destination)}
  disconnect(){}
 }
 const pool=kind==='live'?[4,5]:[0,1]
 const env={parent,ctx,AudioWorkletNode:Worklet,outputGate:{
  connect(n){assert.equal(n,node);connections++},disconnect(n){assert.equal(n,node);connections--}},
  document:{getElementById:()=>({value:0})},window:{},crypto,performance,console,
  setInterval(){return ++timers},clearInterval(){timers--},values:[[80,50,50,0,50,50,50],[80,50,50,0,50,50,50]],
  filterHz:()=>400,live:true,kind,config:{difficulty:'Expert'},pool,pair18:pool,plan18:[{at:96,track:pool[1],source:pool[0],into:32,out:96}],
  state18:{start:0,result:{latest:3,score:900}},until18:80,free18:false,expanded18:false,performance18:true,
  driving:false,sameRun19:()=>true,signal18:()=>true,Float64Array,Blob,URL,atob,btoa}
 const api=vm.runInNewContext(src+'\nconst decks=pool.map(i=>({nodes:Array.from({length:4},()=>({Q:{},gain:{value:0},frequency:{}})),generation:1,bpm:174,beat:()=>0,original:{id:R9_DATA.tracks[i].trackId}}));shadow9',env)
 api.begin()
 if(mode==='cancel')api.finish()
 await tick()
 assert.equal(parent.r9Error,undefined)
 if(['normal','capture','bypass'].includes(mode)){
  assert.equal(loads,0);assert.equal(parent.r9ClockReport,undefined)
 }else if(mode==='unsupported')assert.equal(parent.r9ClockReport.reason,'unavailable')
 else if(mode==='broken')assert.equal(parent.r9ClockReport.reason,'setup')
 else if(mode==='cancel'){assert.equal(node,undefined);assert.equal(parent.r9ClockReport.reason,'incomplete')}
 else{
  assert.equal(connections,1)
  if(mode==='fault')node.onprocessorerror()
  else if(mode==='bad')node.port.onmessage({data:null})
  else if(mode!=='truncated'){
   for(let t=0;t<192000;t+=2048){
    if(mode==='lost'&&t===65536)continue
    const data=new Float64Array(48)
    for(let i=0;i<16;i++)data.set([t+128*i,128,0],3*i)
    node.port.onmessage({data})
   }
  }
 }
 api.finish()
 assert.equal(parent.r9Error,undefined)
 assert.equal(connections,0);assert.equal(timers,0)
 if(node)assert(node.closed)
 if(mode!=='bypass'){
  assert.deepEqual({...parent.r9Report.v1},{latest:3,score:900})
  assert.equal(parent.r9Report.shadow.reason,'meter-gap')
  assert.equal(parent.r9Report.shadow.starsInt,undefined)
  if(parent.r9ClockReport)assert.equal(parent.r9ClockReport.runId,parent.r9Report.runId)
 }
 if(mode==='zero'){
  assert.equal(parent.r9ClockReport.quietMs,3000)
  assert.equal(parent.r9ClockReport.status,'ABOVE_OR_EQUAL')
 }else if(parent.r9ClockReport)assert.equal(parent.r9ClockReport.status,'UNVERIFIED')
 console.log(kind,mode,parent.r9ClockReport?.reason||parent.r9ClockReport?.status||'off')
}
;(async()=>{
 for(const kind of ['live','duel'])
  for(const mode of ['normal','capture','bypass','zero','lost','bad','truncated','cancel','fault','unsupported','broken'])
   await run(kind,mode)
})().catch(e=>{console.error(e);process.exitCode=1})
