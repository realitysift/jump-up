// QA opt-in only. A post-gate window cannot replace the paired deck ledger.
function clockWindow9(spec,range){
 const rate=ctx.sampleRate
 const report=parent.r9ClockReport={runId:spec.runId,rate,status:'UNVERIFIED',reason:'pending'}
 const {fromMs,toMs}=range
 if(!Number.isSafeInteger(fromMs)||!Number.isSafeInteger(toMs)||fromMs<0||
    toMs<=fromMs||toMs>spec.duration*1000||toMs-fromMs>180000){
  report.reason='range'
  return ()=>{}
 }
 const start=Math.round((spec.start+fromMs)*rate/1000)
 const end=Math.round((spec.start+toMs)*rate/1000)
 Object.assign(report,{start,end,fromMs,toMs})
 const blocks=[]
 let node,closed=false
 function finish(result){
  if(closed)return
  closed=true
  if(node){
   node.port.onmessage=null
   node.onprocessorerror=null
   try{outputGate.disconnect(node)}catch{}
   try{node.disconnect()}catch{}
   try{node.port.postMessage('stop')}catch{}
   try{node.port.close()}catch{}
  }
  blocks.length=0
  delete report.reason
  Object.assign(report,result)
 }
 const fail=reason=>finish({status:'UNVERIFIED',reason})
 async function listen(){
  if(!ctx.audioWorklet)return fail('unavailable')
  const url=URL.createObjectURL(new Blob([probeSource9],{type:'text/javascript'}))
  try{await ctx.audioWorklet.addModule(url)}finally{URL.revokeObjectURL(url)}
  if(closed)return
  node=new AudioWorkletNode(ctx,'ju-clock-r02',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1]})
  node.onprocessorerror=()=>fail('processor')
  node.port.onmessage=({data})=>{
   if(closed)return
   try{
    if(!(data instanceof Float64Array)||data.length!==48)return fail('packet')
    const last=data[45]+data[46]
    if(last<=start)return
    if(blocks.length>=10000)return fail('overflow')
    blocks.push(data)
    if(last>=end)finish(coverage(blocks,rate,start,end))
   }catch{fail('packet')}
  }
  outputGate.connect(node)
  node.connect(ctx.destination)
 }
 listen().catch(()=>fail('setup'))
 return ()=>fail('incomplete')
}
