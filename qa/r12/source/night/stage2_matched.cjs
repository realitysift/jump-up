// Feed the exact same captured performance to the reducer, varying only coverage.
const fs=require('fs'),assert=require('node:assert/strict')
const deck=JSON.parse(fs.readFileSync('JumpUp-CPU19.html','utf8').split('const deckHTML=')[1].split(';\n')[0])
const data=JSON.parse(deck.split('const R9_DATA=')[1].split(';\n')[0])
const [Ledger,make]=Function(deck.slice(deck.indexOf('const r9Keys='),deck.indexOf('const shadow9='))+'\nreturn [R9Ledger,makeR9]')()
const {output,report,trace:{spec,events}}=JSON.parse(fs.readFileSync(process.argv[2]))
assert(!report.shadow.status)
const samples=events.filter(r=>r[2]==='meterPair')
function power(start,end){
 const x=output.pcm.filter(([t])=>t>start&&t<end).map(row=>row[1])
 assert(x.length>=3)
 return x.reduce((s,n)=>s+n,0)/x.length
}
const dry=power(50.09,50.19),wet=power(57.09,57.19)
console.log('Mean post-gate power during corresponding mute windows', {dry,wet})
assert(dry<1e-7&&wet>1e-7)
assert(power(51,52)<1e-7&&power(58,59)<1e-7&&power(53,54)>1e-7)
assert(events.some(r=>r[2]==='suspend')&&events.some(r=>r[2]==='resume'))
for(const start of [50,57]){
 const zero=samples.find(r=>r[0]>=start*1000&&!r[4])
 assert(zero)
 console.log('Meter first fell silent after mute at',start,'s, lag in ms',zero[0]-start*1000)
}
console.log('Original result',report.shadow.starsInt,report.shadow.points,report.shadow.outages)
for(const [start,end,positive] of [[49990,52680,true],[52400,54100,false],[56990,59700,true],[59300,60500,false]]){
 const ledger=new Ledger(spec)
 const last=samples.filter(r=>r[0]<start).at(-1)
 assert.equal(!!last[4],positive)
 for(const [t,i,k,a,b,g,w,diag,id] of events){
  if(k==='meterPair'&&t>=start&&t<end)continue
  ledger.add(t+spec.start,i,k,a,b,g,w+spec.start,diag,id)
 }
 for(const hz of [7,30,60,120]){
  const engine=make(data,spec)
  for(let i=1;i<spec.duration*hz;i++)engine.advance(ledger,i*1000/hz)
  const result=engine.finish(ledger)
  assert.equal(result.status,'INVALID_TECH')
  assert.equal(result.reason,'meter-gap')
  assert.equal(result.missing.expiredAtMs,last[0]+data.cfg.meterValidityMs)
  assert.equal(result.points,undefined);assert.equal(result.starsInt,undefined)
 }
 console.log('Removed only meter observations',start,end,positive?'positive':'negative','PASS')
}
