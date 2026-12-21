const fs=require('fs'),assert=require('node:assert/strict')
const [Ledger,make,agg,pre]=Function(fs.readFileSync('night/ledger.js','utf8')+'\n'+fs.readFileSync('night/evaluator.js','utf8')+'\nreturn [R9Ledger,makeR9,aggregate9,preflight9]')()
const cfg=JSON.parse(fs.readFileSync('night/scoring_config.json'))
const rows=(a,p)=>a.map((qBp,i)=>({qBp,marker:p+i}))
function check(a,b,n,D=0,longest=D,L=143400){
 const x=agg(rows(a,'C'),rows(b,'E'),L,D,longest,cfg)
 assert.equal(x.starsInt,n);return x
}
const rep=(v,n=3)=>Array(n).fill(v),full=rep(10000)
check([10000,0,0],[],1);check([10000,0,0,0],[],0)
assert.equal(check([9390,6890,9940],[],2).qualityBp,8740)
check(full,[2000],3);check(full,rep(2000,4),2);check([...rep(9700,13),0],[],3)
check(rep(5500),rep(10000,4),1)
for(const [a,n] of [[8800,3],[6500,2]]){check(rep(a),[],n);check([a-1,a,a],[],n-1)}
check(full,[],3,1999);check(full,[],2,2000);check(full,[],1,10000)
check(full,[],1,14340,1900);check(full,[],2,9999,1800,100000)
const combos=(a,n,extra=[])=>agg(rows(rep(a),'C'),[...extra,...rep({marker:'C0',qBp:10000},n)],143400,0,0,cfg)
const novel=rows([2000],'E')
assert.deepEqual(combos(9000,0,novel),combos(9000,12,novel))
assert.equal(combos(9000,12,novel).starsInt,2)
assert.equal(combos(9000,12,novel).qualityBp.toFixed(2),'8461.54')
assert.equal(combos(8500,12).qualityBp,8500)
assert.equal(combos(8500,12).starsInt,2)
assert.equal(combos(10000,0,[{marker:'C1',qBp:2000}]).qualityBp.toFixed(2),'9384.62')
assert.equal(check(rep(8500),rep(10000,12),3).qualityBp,8875)
let seed=9102
const rand=n=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)%n)
for(let i=0;i<10000;i++){
 const a=Array.from({length:1+rand(12)},(_,i)=>({qBp:rand(10001),marker:i}))
 const b=Array.from({length:rand(20)},()=>({qBp:rand(10001),marker:rand(20)}))
 const test=()=>agg(a,b,143400,0,0,cfg).exact.map(BigInt)
 const [u,v]=test()
 b.push({marker:[...a,...b][rand(a.length+b.length)].marker,qBp:rand(10001)})
 const [x,y]=test();assert(x*v<=u*y)
}
console.log('§6.7 fixtures, exact boundaries and 10,000 seeded repeat additions PASS')
const deck=JSON.parse(fs.readFileSync('JumpUp-CPU19.html','utf8').split('const deckHTML=')[1].split(';\n')[0])
const data=JSON.parse(deck.split('const R9_DATA=')[1].split(';\n')[0])
const spec={plan:[{at:96,track:5,source:4,into:32,out:96}],pool:[4,5],start:0,duration:80,kind:'live'}
assert(!pre(data,{...spec,kind:'free'}))
assert(!pre({...data,tracks:[]},spec))
assert.equal(pre(data,spec).warnings.length,0)
assert.equal(pre(data,{...spec,duration:33}).warnings.length,1)
const t=96000*60/174
function play(events,opts={}){
 const l=new Ledger(spec),engine=make(data,spec)
 const set=(ms,i,k,v)=>l.add(ms,i,k,0,v,1,ms,NaN,4+i)
 for(const i of [0,1]){
  set(0,i,'load',4+i);set(0,i,'seek',i?192:0);set(0,i,'meter',1);set(0,i,'transportStart',1)
 }
 // These idealised fixtures specify a continuous signal between meter changes.
 let mask=3,at=50
 for(const [t,k,v,i=0] of events){
  for(;at<t;at+=50)set(at,0,'meterPair',mask)
  if(k==='meter')mask=(mask&~(1<<i))|(v<<i)
  set(t,i,k,v)
 }
 for(;at<spec.duration*1000;at+=50)set(at,0,'meterPair',mask)
 Object.assign(l,opts)
 return engine.finish(l)
}
assert.equal(play([]).points,0)
assert.equal(play([[t,'fader',100],[t,'fader',0]]).points,0)
assert.equal(play([[t,'fader',100]]).core[0].technique,'cut')
assert.equal(play([[t,'fader',100],[t+200,'fader',0],[t+300,'fader',100]]).extras.length,0)
const parked=play([[t,'fader',70]]);assert.equal(parked.extras.length+parked.core.filter(x=>x.episodeId).length,1)
assert.equal(play([[t,'fader',100],[t+400,'fader',0],[t+3000,'fader',100]]).extras[0].status,'FAILED')
assert.equal(play([[79980,'fader',100]]).points,0)
assert.equal(play([],{fault:true}).status,'INVALID_TECH')
const l=new Ledger(spec);for(let j=0;j<32001;j++)l.add(j,0,'fader',0,1,1,j,0,4)
assert(l.overflow);assert.equal(make(data,spec).finish(l).coverage,'unverified')
console.log('Preflight, cuts, grouping, recovery, unconfirmed close, overflow and faults PASS')
// Flat power metadata isolates fader behaviour from the musical programme.
const copy=structuredClone(data)
function env(t,k,v){
 const n=atob(t.perBeat[k]).length/4
 t.perBeat[k]=Buffer.from(new Float32Array(n).fill(v).buffer).toString('base64')
}
for(const track of data.tracks)for(const k of ['lowPower','percPower','loudness'])env(track,k,1)
const gradual=Array.from({length:101},(_,j)=>[t+(j-50)*300,'fader',j])
const sharp=[[t-27000,'fader',20],[t,'fader',80],[t+2000,'fader',100]]
assert.equal(play(gradual).core[0].technique,'long')
assert.equal(play(sharp).core[0].technique,'blend')
assert.equal(play([[t-4000,'fader',35],[t-2000,'high',0,1],[t,'fader',100]]).core[0].technique,'blend')
env(data.tracks[5],'percPower',0)
assert.equal(play(sharp).core[0].technique,'ambient')
env(data.tracks[5],'percPower',1)
env(data.tracks[4],'lowPower',0)
assert.equal(play(sharp).core[0].sharp,true)
Object.assign(data,copy)
const steady=play([[t-3000,'fader',50],[t,'fader',100]])
const paused=play([[t-3000,'fader',50],[t-1000,'suspend',0],[t-1000,'resume',1],[t,'fader',100]])
assert.deepEqual(steady,paused)
const silent=play([[1000,'vol',0],[4000,'vol',80],[1000,'meter',0],[1000,'meter',0,1]].sort((a,b)=>a[0]-b[0]))
assert(silent.outages.longestMs>=2900)
assert.equal(play([[t-100,'seek',32,1]]).points,0)
const marker=play([[t,'fader',100]]).core[0].marker
const m=data.tracks[5].markers.find(m=>m.beat===32)
m.alias=m.id;m.id='alias'
assert.equal(play([[t,'fader',100]]).core[0].marker,marker)
console.log('Gradual vs sharp, native X, silence, aliases, off-air seek, pause and epsilon guards PASS')
// Horizon and repeated canonical opportunity, on a deliberately constant profile.
Object.assign(data,structuredClone(copy))
for(const track of data.tracks)for(const k of ['lowPower','percPower','loudness'])env(track,k,1)
spec.duration=160
const cap=256*60000/164,post=80*60000/164
const noCross=play([[5000,'fader',35]]).extras[0]
assert.equal(noCross.status,'FAILED')
assert(Math.abs(noCross.deadline-noCross.contact-cap)<1e-7)
const held=play([[t,'fader',75]]).core[0]
assert(Math.abs(held.end-held.at-post)<1e-7)
assert(held.components.finish<1)
const recover=play([[t,'fader',100],[t+400,'fader',0],[t+3000,'fader',100]])
assert.equal(recover.core[0].status,'RESOLVED')
assert(recover.extras[0].qBp<=4900)
const repeatEvents=[[t,'fader',100],[t+6000,'fader',0]]
const before=play(repeatEvents)
const after=play([...repeatEvents,[t+11000,'seek',32,1],[t+11000,'fader',100]])
assert.equal(after.points,before.points)
assert.equal(after.extras.at(-1).marker,after.core[0].marker)
assert.equal(play([[t,'fader',100],[t+4000,'vol',0,0]]).points,play([[t,'fader',100]]).points)
assert.equal(play([[t,'fader',100],[t+9000,'routeChange',12]]).points,play([[t,'fader',100]]).points)
console.log('Fixed horizons, residual finish, failed reservation release, repeat and route invariance PASS')
// Exercise the shipped presentation mapping without feeding it into the judge.
const observer=fs.readFileSync('night/shadow.js','utf8')
const clock=Function('ctx','performance','session',observer.slice(observer.indexOf(' function latency()'),observer.indexOf(' function push('))+';return latency')
const mock={currentTime:1,sampleRate:48000,outputLatency:.12,baseLatency:.03,getOutputTimestamp:()=>({contextTime:.92,performanceTime:990})},session={}
const measure=clock(mock,{now:()=>1000},session)
measure();assert(Math.abs(session.latency-70)<.001)
measure();assert.equal(session.latency,150)
mock.getOutputTimestamp=()=>({contextTime:2,performanceTime:1000})
measure();assert.equal(session.latency,150)
delete mock.getOutputTimestamp;measure();assert.equal(session.latency,150)
console.log('Primary latency mapping and stale, future and absent fallback PASS')
