// Observer only. No mutation of transports, scorer, saves, or controls.
const shadow9=(()=>{
 let session=null
 function stopClock(){
  session?.stopClock?.()
 }
 function stopPolling(){
  if(session?.timer!=null)clearInterval(session.timer)
 }
 const data=R9_DATA
 const params=['vol','trim','filter','fx','bass','mid','high']
 const freq=new Float32Array([80,1200,6500]),mag=new Float32Array(3),phase9=new Float32Array(3)
 function guarded(fn){
  try{fn()}catch(err){stopClock();stopPolling();session=null;parent.r9Error=String(err);console.warn('Shadow stopped',err)}
 }
 function begin(){
  stopPolling()
  stopClock()
  session=null
  delete parent.r9ClockReport
  delete parent.r9Error;delete parent.r9Report;delete parent.r9Read;delete parent.r9Trace
  if(free18||!performance18||parent.location.search.includes('scoring=v1'))return
  const spec={kind,expanded:expanded18,pool:[...new Set([...pool,...pair18])],plan:plan18.map(x=>({...x})),duration:until18,difficulty:config.difficulty,controller:driving?'cpu':'human',start:state18.start*1000,runId:crypto.randomUUID()}
  const ledger=new R9Ledger(spec)
  const filters=decks[0].nodes.map(n=>{const f=ctx.createBiquadFilter();f.type=n.type;f.Q.value=n.Q.value;f.frequency.value=n.frequency.value;return f})
  const s=session={filters,ledger,spec,old:[{},{}],meterAt:-Infinity,mask:-1,last:0,latency:0,prev:null,perf:new Float32Array(65536),n:0,engine:makeR9?.(data,spec)}
  if(parent.r9Capture===true&&parent.r9ClockWindow&&live){
   try{s.stopClock=clockWindow9(spec,parent.r9ClockWindow)}
   catch{parent.r9ClockReport={runId:spec.runId,status:'UNVERIFIED',reason:'setup'}}
  }
  if(parent.r9Capture)parent.r9Read=()=>({spec,events:ledger.dump(),overflow:ledger.overflow})
  controls()
  for(let i=0;i<2;i++)transport(i,'seek',decks[i].beat(),false,ctx.currentTime,1,decks[i].original)
  latency()
  poll()
  s.timer=setInterval(()=>guarded(poll),data.cfg.meterRefreshMs)
 }
 // One observation covers both post-fader channels, including wet returns.
 // Timer and paint share the main thread. A stall in both expires in the reducer.
 function poll(){
  const s=session
  if(!s||!sameRun19()){stopClock();stopPolling();return}
  if(ctx.state!=='running')return
  const ms=ctx.currentTime*1000
  const mask=Number(signal18(decks[0]))+2*Number(signal18(decks[1]))
  if(mask===s.mask&&ms-s.meterAt<data.cfg.meterRefreshMs)return
  s.ledger.add(ms,0,'meterPair',s.mask,mask,0,ms,NaN,-1)
  s.mask=mask;s.meterAt=ms
 }
 function latency(){
  const s=session;if(!s)return
  const ts=ctx.getOutputTimestamp?.(),now=performance.now()
  let ms=1000*((ctx.outputLatency||0)+(ctx.baseLatency||0))
  if(ts&&ts.performanceTime>0&&ts.performanceTime<=now+128000/ctx.sampleRate&&ts.contextTime<=ctx.currentTime+128/ctx.sampleRate&&(!s.prev||ts.contextTime>s.prev.contextTime&&ts.performanceTime>s.prev.performanceTime)){
   const v=1000*(ctx.currentTime-ts.contextTime)-(now-ts.performanceTime)
   if(v>=-128000/ctx.sampleRate&&v<1000){ms=Math.max(0,v);s.prev=ts}
  }
  s.latency=ms
 }
 function push(i,k,v,gen=decks[i].generation,when=ctx.currentTime,force=false){
  const s=session,old=s.old[i],prev=old[k]
  if(!force&&v===prev)return
  old[k]=v
  s.ledger.add(ctx.currentTime*1000,i,k,prev,v,gen,when*1000,window.event?.timeStamp??NaN,old.load)
 }
 function controls(){
  if(!session)return
  push(0,'fader',+document.getElementById("xf").value)
  for(let i=0;i<2;i++){
   const o=session.old[i]
   let changed=false
   for(let j=0;j<7;j++){
    if(j>=2&&j!==3&&o[params[j]]!==values[i][j])changed=true
    push(i,params[j],values[i][j])
   }
   if(changed){
    let low=1,mid=1,high=1
    for(let j=0;j<4;j++){
     const node=session.filters[j]
     if(j===3)node.frequency.value=filterHz(values[i][2]);else node.gain.value=(values[i][4+j]-50)*.3
     node.getFrequencyResponse(freq,mag,phase9)
     low*=mag[0];mid*=mag[1];high*=mag[2]
    }
    push(i,'lowResponse',low);push(i,'response',Math.sqrt((low*low+mid*mid+high*high)/3))
   }
  }
 }
 function transport(i,k,pos,run,time,nudge,track){
  if(!session)return
  const id=data.tracks.findIndex(m=>m.trackId===track.id)
  push(i,'load',id);push(i,'tempo',decks[i].bpm);push(i,'nudge',nudge)
  if(k==='seek'){
   push(i,'seek',pos,undefined,time,true)
   push(i,run?'transportStart':'transportStop',+run,undefined,time,true)
  }
 }
 function shadowTick(){
  const s=session;if(!s||ctx.state!=='running')return
  const t=performance.now()
  poll()
  if(t-s.last>500){latency();s.last=t}
  s.engine?.advance(s.ledger,Math.min(s.spec.duration*1000,ctx.currentTime*1000-s.spec.start))
  if(s.n<s.perf.length)s.perf[s.n++]=performance.now()-t
 }
 function finish(){
  const s=session;if(!s)return
  stopPolling()
  stopClock()
  const p=s.perf.subarray(0,s.n).sort()
  if(parent.r9Capture)parent.r9Trace=parent.r9Read();delete parent.r9Read
  const shadow=s.engine?.finish(s.ledger,s.latency)
  parent.r9Report={v1:{...state18.result},shadow,runId:s.spec.runId,contract:s.engine?.contract,defects:driving?shadow?.core?.filter(x=>x.qBp<9500).map(x=>x.objId):[],frames:p.length,p95:p[Math.floor(p.length*.95)],bytes:s.ledger.bytes}
  session=null
 }
 function route(){if(session){session.prev=null;latency();push(0,'routeChange',session.latency,undefined,undefined,true)}}
 ctx.addEventListener('statechange',()=>guarded(()=>{if(session){push(0,ctx.state==='running'?'resume':'suspend',+ (ctx.state==='running'),undefined,undefined,true);route()}}))
 ctx.addEventListener('sinkchange',()=>guarded(route))
 return {begin:()=>guarded(begin),frame:()=>guarded(shadowTick),finish:()=>guarded(finish),controls:()=>{if(session)guarded(controls)},transport:(...args)=>{if(session)guarded(()=>transport(...args))},sync:i=>{if(session)guarded(()=>push(i,'sync',1))}}
})()
