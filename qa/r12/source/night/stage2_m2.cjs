// Exercise the code actually embedded in the private playable.
const fs=require('fs'),assert=require('node:assert/strict')
const deck=JSON.parse(fs.readFileSync('JumpUp-CPU19.html','utf8').split('const deckHTML=')[1].split(';\n')[0])
const data=JSON.parse(deck.split('const R9_DATA=')[1].split(';\n')[0])
const [Ledger,make]=Function(deck.slice(deck.indexOf('const r9Keys='),deck.indexOf('const shadow9='))+'\nreturn [R9Ledger,makeR9]')()
const plan=(pool,rows)=>rows.map(([at,out,into],i)=>({at,out,into,source:pool[i%2],track:pool[1-i%2]}))
const live={kind:'live',start:0,duration:80,pool:[4,5],plan:plan([4,5],[[96,96,32]])}
function fixture(s,{duration=0,phase=0,gap=0,pause=false,unpaired=false,conflict=false}){
 const l=new Ledger(s),rows=[],a=50031,b=a+duration,cut=s.plan[0].at*60000/174
 for(const i of [0,1])rows.push([0,i,'load',s.pool[i]],[0,i,'seek',i?192:0],[0,i,'transportStart',1])
 rows.push([cut,0,'fader',100])
 if(duration&&!conflict)rows.push([50000,1,'vol',0],[b-10,1,'vol',80])
 if(pause)rows.push([51000,0,'suspend',0],[51000,0,'resume',1])
 const poll=t=>rows.push([t,0,'meterPair',t<cut?1:t>=a&&t<b?0:2])
 poll(0)
 for(let t=phase||50;t<s.duration*1000;t+=50){
  if(gap&&t>50000&&t<50000+gap)continue
  if(unpaired&&t>=50000&&t<53000)rows.push([t,0,'meter',0],[t+1,1,'meter',1])
  else poll(t)
 }
 if(gap)poll(50000+gap)
 for(const [t,i,k,v] of rows.sort((x,y)=>x[0]-y[0]))l.add(t,i,k,0,v,1,t,NaN,s.pool[i])
 const result=make(data,s).finish(l)
 for(const hz of [7,30,60,120]){
  const m=make(data,s)
  for(let i=1;i<s.duration*hz;i++)m.advance(l,i*1000/hz)
  assert.deepEqual(m.finish(l),result)
 }
 return result
}
function withheld(r,reason){
 assert.equal(r.status,'INVALID_TECH')
 assert.equal(r.reason,reason)
 for(const k of ['points','starsInt','qualityBp'])assert(!(k in r))
}
for(const duration of [1800,1980,1999,2000,2001,2020,2200]){
 for(const phase of [0,15,35]){
  const r=fixture(live,{duration,phase})
  assert.deepEqual(fixture(live,{duration,phase,pause:true}),r)
  const {lowerMs,upperMs}=r.bounds
  assert(lowerMs<=duration&&duration<=upperMs)
  if(lowerMs<2000&&upperMs>=2000)withheld(r,'meter-boundary')
  else if(duration===2020)withheld(r,'meter-disagreement')
  else if(lowerMs>=2000)assert.equal(r.starsInt,2)
  else assert.equal(r.starsInt,3)
  console.log(duration,phase,lowerMs,upperMs,r.reason||r.starsInt)
 }
}
withheld(fixture(live,{duration:2600,conflict:true}),'meter-disagreement')
withheld(fixture(live,{unpaired:true}),'meter-gap')
// Venue contracts with synthetic signals only. Delayed consumption is
// distinct from loss of observations on the shared rendering thread.
for(const s of [
 {...live,duration:416*60/174,plan:plan([4,5],[[96,96,32],[224,160,96],[320,192,160]])},
 {...live,duration:416*60/174,kind:'duel',pool:[0,1],plan:plan([0,1],[[128,128,32],[256,160,160],[320,224,160],[384,224,224]])}
]){
 for(const gap of [0,119,120,121,138.66666667,139]){
  const r=fixture(s,{gap})
  if(gap>120)withheld(r,'meter-gap')
  else assert.equal(r.buildId,'JU-R9-S2-M2')
  console.log(s.kind,gap,r.reason||r.coverage)
 }
}
