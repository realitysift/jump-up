// Exercise emitted v1 implementation with deterministic control, meter and clock traces.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('JumpUp-CPU19.html','utf8')
const code=JSON.parse(html.split('const deckHTML=')[1].split(';\n')[0])
const catalog=JSON.parse(html.split('const crate=')[1].split('\n')[0])
function cut(x,a,b){
 const start=x.indexOf(a),end=x.indexOf(b,start)
 assert.ok(start>=0&&end>start,a)
 return x.slice(start,end)
}
const impl=cut(code,'const timed18=','let drillAt18=')+
 cut(html,'const onBeat19=', 'function results()')
const env={assert,console,performance:{now:()=>0},parent:{meta14:i=>catalog[i]},catalog,
 innerWidth:800,xf:{getBoundingClientRect:()=>({left:0,width:232}),value:0,addEventListener(k,f){this[k]=f}},window:{},ctx:{currentTime:0,state:'running'}}
vm.runInNewContext(`
const kind='live',indices=[4,5],pool=[4,5],config={soft:true},performance18=true
let selected18=true,driving=false,paused=false,frozen=false,done14=false,loading14=false,loadEpoch19=0,remark14='',played16=new Set()
const document={hidden:false},tray={},values=[[80,50,100,0,0],[80,50,100,0,50]],write=()=>{},$=()=>{}
const decks=indices.map((id,i)=>({original:catalog[id],playing:!i,running:!i,volume:{gain:{value:1}},trim:{gain:{value:1}},
 fade:{gain:{value:1-i}},bpm:174,meter:{getFloatTimeDomainData(arr){arr.fill(0.3)}},beat(){return ctx.currentTime*2.9+(i?-128:0)}}))
const [a,b]=decks
`+impl+`
program18()
state18.start=0
resetEvidence18()
const close=(x,y)=>assert.ok(Math.abs(x-y)<.001,[x,y])
for(const hz of [30,60,120]){
 const e={aligned:0,audible:0,bad:0,blend:0}
 const changes=[[0,0],[.07,1],[.313,2],[.52,3],[1.038,4],[2.091,0]]
 const times=new Set(changes.map(x=>x[0]))
 for(let k=1;k<3*hz;k++)if(k/hz<.6||k/hz>1.02)times.add(k/hz)
 for(const t of [...times].sort((a,b)=>a-b)){
  const mode=changes.filter(x=>x[0]<=t).at(-1)[1]
  integrate18(e,t,{mixing:mode>0,incoming:mode!==2,aligned:mode>=3,centre:mode===4,heard:mode>=3,clash:mode===2},.2,2.05)
 }
 close(e.aligned,1.53);close(e.audible,1.53);close(e.blend,1.012);close(e.bad,.113)
 console.log('Hz',hz,'aligned/blend/bad',e.aligned,e.blend,e.bad)
}
assert.equal(crossingTime18([[10,80],[30,100]],89,40),19)
assert.equal(crossingTime18([],89,40),40)
assert.equal(timingLabel19(35),'On the beat')
assert.equal(timingLabel19(-36),'36 ms early')
assert.equal(readTiming({offsetMS:null,misses:1}),'No timed crossing · 1 imperfect change')
assert.equal(readTiming({latest:2}),'Return slot earned')
function tick(t){
 ctx.currentTime=t
 listen18()
 judge18(current18(),.01,true,true,b.running,xf.value)
}
tick(98*sec18)
assert.equal(state18.from,0);assert.equal(state18.lead,0)
assert.equal(state18.errors.length,0)
tick(99*sec18);tick(201*sec18)
assert.equal(state18.turn,1)
assert.equal(current18().at,224)
assert.equal(current18().source,4);assert.equal(current18().track,5)
b.playing=b.running=true
xf.value=50;b.fade.gain.value=.65;a.fade.gain.value=.65
tick(216*sec18)
b.fade.gain.value=.95;a.fade.gain.value=.12
ctx.currentTime=224*sec18;xf.value=89
xf.input({timeStamp:0})
assert.equal(state18.stars.join(','),'0,3')
assert.equal(state18.lead,1);assert.equal(state18.points,300)
assert.equal(state18.errors.length,1)
assert.equal(current18().at,320)
console.log('human untouched miss, recovery',state18.stars)
driving=true
const snapshot=JSON.stringify([plan18,until18])
function fade14(v){xf.value=v}
function knob18(){}
function safe14(){return true}
dj18.hold(1,0,current18(),1,319*sec18)
assert.equal(JSON.stringify([plan18,until18]),snapshot)
tick(322*sec18)
assert.equal(state18.defects.length,1)
assert.equal(state18.errors.length,1)
assert.equal(state18.stars.join(','),'0,3,0')
assert.equal(state18.lead,1)
console.log('CPU deadline and no extension OK')
// A newly started transport must survive deferred CPU housekeeping.
let cueCount=0
function hit14(){cueCount++}
function sameRun19(){return true}
a.generation=11
state18.cleanup={side:0,generation:10}
dj18.turn=-1;dj18.update()
assert.equal(cueCount,0)
console.log('stale cleanup after re-arm OK')
driving=false
for(const hz of [30,60,120]){
 plan18=[];program18()
 Object.assign(state18,{turn:0,from:0,lead:0,stars:[],errors:[],points:0,misses:0,credited:new Set(),settling:null})
 resetEvidence18()
 b.beat=()=>ctx.currentTime/sec18-64
 xf.value=50;a.fade.gain.value=.65;b.fade.gain.value=.65
 const target=96*sec18
 for(let k=0;k<2*hz;k++)tick(target-2+k/hz)
 // Actual fader path 80→98 spans the target. The input callback runs 7 ms later.
 ctx.currentTime=target+.007
 performance.now=()=>1007
 xf.pointerdown({timeStamp:980,clientX:156})
 xf.pointermove({buttons:1,getCoalescedEvents:()=>[{timeStamp:995,clientX:176},{timeStamp:1005,clientX:212}]})
 xf.value=98
 xf.input({timeStamp:1007})
 assert.equal(state18.errors[0],0)
 assert.equal(state18.stars[0],3)
 a.fade.gain.value=.01;b.fade.gain.value=.99
 tick(target+.04)
 assert.equal(state18.from,1)
 assert.equal(current18().source,5)
 console.log('coalesced event and settled lead',hz,state18.errors[0],'ms')
}
`,env)
