const fs=require('fs'),assert=require('node:assert/strict')
const [Ledger,make]=Function(fs.readFileSync('night/ledger.js','utf8')+'\n'+fs.readFileSync('night/evaluator.js','utf8')+'\nreturn [R9Ledger,makeR9]')()
const deck=JSON.parse(fs.readFileSync('JumpUp-CPU19.html','utf8').split('const deckHTML=')[1].split(';\n')[0])
const data=JSON.parse(deck.split('const R9_DATA=')[1].split(';\n')[0])
const spec={plan:[{at:96,track:5,source:4,into:32,out:96}],pool:[4,5],start:0,duration:80,kind:'live'}
function run(mode,hz){
 const e=make(data,spec),l=new Ledger(spec)
 const add=(ms,i,k,v)=>l.add(ms,i,k,0,v,1,ms,NaN,4+i)
 for(let i=0;i<2;i++){
  add(0,i,'load',4+i);add(0,i,'seek',i?192:0);add(0,i,'transportStart',1)
 }
 const cut=96000*60/174
 for(let t=0;t<80000;t+=50){
  if(t<cut&&t+50>=cut)add(cut,0,'fader',100)
  if(t===50000||t===52600)add(t,1,'vol',t===50000?0:80)
  if(t===51000&&mode==='pause'){add(t,0,'suspend',0);add(t,0,'resume',1)}
  add(t,0,'meter',+(t<cut))
  if(mode==='stale+'&&t>=50000&&t<52600||mode==='stale-'&&t>=52600&&t<54000||mode==='end'&&t>=79500)continue
  add(t,1,'meter',+(t>=cut&&(t<(mode==='tail'?50300:50050)||t>=52600)))
 }
 for(let i=1;i<hz*80;i++)e.advance(l,i*1000/hz)
 return e.finish(l)
}
for(const mode of ['fresh','stale+','stale-','pause','tail','end']){
 const r=run(mode,60)
 console.log(mode,r.status||r.coverage,r.outages,r.starsInt,r.points,r.reason)
 if(process.argv.includes('--baseline'))continue
 for(const hz of [7,30,120])assert.deepEqual(run(mode,hz),r)
 if(['fresh','pause','tail'].includes(mode)){
  assert.equal(r.starsInt,2);assert.equal(r.points,300)
  assert.equal(r.outages.totalMs,mode==='tail'?2300:2550)
 }else{assert.equal(r.status,'INVALID_TECH');assert.equal(r.starsInt,undefined);assert.equal(r.points,undefined)}
}
if(!process.argv.includes('--baseline')){
 for(const gap of [119,120,121]){
  const l=new Ledger(spec)
  for(const i of [0,1]){
   l.add(0,i,'load',0,i+4,0,0,NaN,i+4)
   l.add(0,i,'transportStart',0,1,1,0,NaN,i+4)
  }
  for(const ms of [0,...Array.from({length:1600},(_,i)=>gap+50*i)]){
   l.add(ms,0,'meterPair',1,1,0,ms,NaN,-1)
  }
  const r=make(data,spec).finish(l)
  assert.equal(r.reason,gap>120?'meter-gap':undefined)
  console.log('Poll separation',gap,r.reason||'accepted')
 }
}
