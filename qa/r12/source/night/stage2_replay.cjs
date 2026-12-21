const fs=require("fs"),assert=require("assert/strict");const [Ledger,makeR9]=Function(fs.readFileSync("night/ledger.js","utf8")+ "\n"+fs.readFileSync("night/evaluator.js","utf8")+"\nreturn [R9Ledger,makeR9]")()
const deck=JSON.parse(fs.readFileSync('JumpUp-CPU19.html','utf8').split('const deckHTML=')[1].split(';\n')[0])
const data=JSON.parse(deck.split('const R9_DATA=')[1].split(';\n')[0])
for(const file of process.argv.slice(2)){
 const {report,trace:{spec,events,overflow}}=JSON.parse(fs.readFileSync(file,'utf8').replace(/\bNaN\b/g,'null'))
 const l=new Ledger(spec);l.overflow=overflow
 for(const [t,i,k,a,b,g,w,input,id] of events)l.add(t+spec.start,i,k,a,b,g,w+spec.start,input,id)
 let golden
 for(const hz of [30,60,120,7]){
  const latency={30:0,60:30,120:150,7:200}[hz]
  const e=makeR9(data,{...spec,controller:hz===7?(spec.controller==='cpu'?'human':'cpu'):spec.controller})
  for(let i=1;i/hz<spec.duration;i++)if(hz!==7||i%4!==0)e.advance(l,i*1000/hz)
  const result=e.finish(l,latency)
  assert.equal(result,e.finish(l))
  const {controller,latencyEstMs,...rest}=result
  if(golden)assert.deepEqual(rest,golden);else golden=rest
 }
 if(golden.status==='INVALID_TECH'){console.log(file,golden.status,golden.reason,golden.missing);if(process.env.CHECK)assert.equal(report.shadow.status,golden.status);continue}
 if(process.env.CHECK){
  const r=report.shadow
  assert.equal(r.starsInt,golden.starsInt)
  assert.equal(r.points,golden.points)
  assert.deepEqual(r.exact,golden.exact)
  assert.deepEqual(r.crowd,golden.crowd)
  assert.deepEqual(r.core.map(x=>x.qBp),golden.core.map(x=>x.qBp))
 }
 console.log(file,report.v1.latest,report.v1.score,'=>',golden.starsInt,golden.points,golden.core?.map(x=>[x.qBp,x.technique,Math.round(x.earlyLateMs)]),golden.outages,report.p95)
 if(process.env.OUT)fs.writeFileSync(file+'.shadow',JSON.stringify(golden,null,2))
}
