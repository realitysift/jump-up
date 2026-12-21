// R9 numeric revision 1. All times in active AudioContext milliseconds.
function aggregate9(core,extras,L,D,longest,c){
 const sum=core.reduce((a,b)=>a+b.qBp,0),used=new Set(core.map(a=>a.marker))
 const groups=new Map()
 for(const a of extras)groups.set(a.marker,Math.min(groups.get(a.marker)??10000,a.qBp))
 let e=0,X=0,best
 const repeat=[]
 for(const [k,q] of groups)if(used.has(k))repeat.push(q);else{X+=q;e++}
 const n=BigInt(core.length),S=BigInt(sum),l=BigInt(L)
 function consider(){
  const m=BigInt(Math.max(1,e)),w=BigInt(Math.min(3*e,4*core.length))
  const U=(12n*S*m+w*BigInt(X))*BigInt(Math.max(0,L-c.gap[0]*D)),V=(12n*n+w)*m*l
  if(!best||U*best.V<best.U*V)best={U,V}
 }
 consider()
 for(const q of repeat.sort((a,b)=>a-b)){e++;X+=q;consider()}
 const {U,V}=best
 let starsInt=0
 for(const [s,q,d,r] of c.bands)if(U*BigInt(d)>=V*BigInt(q)&&S>=BigInt(r)*n){starsInt=s;break}
 if(longest>=c.gap[1])starsInt=Math.min(2,starsInt)
 if(longest>=c.gap[2]||D*c.gap[3]>=L)starsInt=Math.min(1,starsInt)
 return {starsInt,qualityBp:Number(U)/Number(V),exact:[String(U),String(V)]}
}
function preflight9(data,s){
 const c=data.cfg,tr=data.tracks
 if(['free','practice'].includes(s.kind)||!s.plan.length)return null
 const key=s.kind==='marathon'?'marathon':s.expanded?'extended':s.kind==='duel'?'depot':'cellar'
 const objectives=[],warnings=[]
 const pool=s.pool.map(i=>tr[i])
 if(!pool.length||pool.some(t=>!t?.grid?.bpm||!t.markers?.some(m=>m.entry)||!['lowPower','percPower','loudness'].every(k=>t.perBeat?.[k])))return null
 for(const step of s.plan){
  const centre=step.at*60/174
  const openS=Math.max(0,(step.at-c.windowBeats/2)*60/174),closeS=Math.min(s.duration,(step.at+c.windowBeats/2)*60/174)
  const entryMarkers=pool.flatMap(t=>t.markers.filter(m=>m.entry).map(m=>t.trackId+'/'+(m.alias||m.id)))
  const m=tr[step.track]?.markers.find(m=>m.beat===step.into&&m.entry)
  const paths=m&&pool.includes(tr[step.track])&&pool.includes(tr[step.source])&&step.track!==step.source&&step.out<=atob(tr[step.source].perBeat.lowPower).length/4&&step.into<atob(tr[step.track].perBeat.lowPower).length/4&&
    c.tempo.every(bpm=>centre-32*60/bpm>=0&&centre+8*60/bpm<=s.duration)?1:0
  if(paths<c.paths||centre>=closeS)warnings.push(step.at)
  objectives.push({id:objectives.length,openS,closeS,anchor:centre*1000,sourceClass:'pool',destClass:'pool',entryMarkers,paths})
 }
 return {...data.contracts[key],venue:s.kind==='duel'?'depot':'cellar',nR:objectives.length,objectives,warnings,
  suggestedOrder:[s.plan[0].source,...s.plan.map(p=>p.track)].map(i=>tr[i].trackId),activeDurationS:s.duration,difficulty:s.difficulty,
  vocal:pool.every(t=>t.vocal?.verified==='hand'),policy:c.horizon.slice()}
}
function makeR9(data,s){
 const cfg=data.cfg,contract=preflight9(data,s)
 if(!contract||contract.warnings.length)return {advance(){},finish(){return {coverage:'unverified',reason:'preflight',contract}}}
 const {objectives}=contract,C=cfg.crowd,L=Math.round(s.duration*1000)
 const clamp=x=>Math.max(0,Math.min(1,x)),db=x=>10*Math.log10(Math.max(1e-12,x))
 function smooth(v,[a,b]){const x=clamp((Math.abs(v)-a)/(b-a));return 1-x*x*(3-2*x)}
 const unpack=v=>new Float32Array(Uint8Array.from(atob(v),c=>c.charCodeAt(0)).buffer)
 const tracks=data.tracks.map(t=>{
  const p=t.perBeat,low=unpack(p.lowPower),loud=unpack(p.loudness),perc=unpack(p.percPower)
  const section=[],entries=t.markers.filter(m=>m.entry)
  let label='intro'
  for(let i=0;i<low.length;i++){
   const m=t.markers.find(a=>a.beat===i)
   if(m&&m.type!=='phrase')label=m.type
   section.push(label)
  }
  return {...t,low,loud,perc,section,entries,intensity:p.intensity?unpack(p.intensity):null}
 })
 function median(a){a.sort((p,q)=>p-q);return (a[Math.floor(a.length/2)]+a[(a.length-1)>>1])/2}
 const ref=median(tracks.flatMap(t=>Array.from(t.low).filter((_,j)=>t.section[j]==='drop')))
 const percRef=median(tracks.flatMap(t=>Array.from(t.perc))),loudRef=median(tracks.flatMap(t=>Array.from(t.loud)))
 const eps=cfg.epsilon*ref
 const decks=[0,1].map(i=>({id:-1,beat:0,tempo:174,nudge:1,running:false,start:Infinity,meter:0,validTo:0,on:false,
  gate:0,fade:1-i,vol:.8,trim:1,lowResponse:1,response:1,bass:50,target:{fade:1-i,vol:.8,trim:1,lowResponse:1,response:1}}))
 let residualLock=false,t=0,seq=0,lead=0,e=null,serial=0,points=0,invalid=false,packet,sync=false
 const core=objectives.map(o=>({objId:o.id,episodeId:null,qBp:0})),extras=[],credited=new Set(),drops=[]
 const played=new Set(),seenDrops=new Set(),bars=[],material=new Set()
 let E=0,peak=0,peakAtMs=0,H=0,btime=0,bbeats=0,intensity=0,clean=0,energySum=0
 let gap=0,total=0,longest=0,gapCharged=false,lastClean=0,buildId=-1
 function crowd(v){E=clamp(E+v);if(E>peak){peak=E;peakAtMs=Math.round(t)}}
 // No reading is evidence beyond its active-time validity, in either direction.
 // An expired interval cannot be repaired by a later poll.
 let missing=null
 // Bound a contiguous quiet spell between observed changes, on active time.
 // Do not infer its start from a volume command or extend it past the set.
 let pairExpiry=0,previous=0,firstQuiet=null,lastQuiet=0,beforeQuiet=0
 let lowerMs=0,upperMs=0
 function closeQuiet(end){
  if(firstQuiet===null)return
  lowerMs=Math.max(lowerMs,lastQuiet-firstQuiet)
  upperMs=Math.max(upperMs,end-beforeQuiet)
  firstQuiet=null
 }
 function pair(ms,mask){
  pairExpiry=ms+cfg.meterValidityMs
  ms=Math.max(0,ms)
  if(mask)closeQuiet(ms)
  else{
   if(firstQuiet===null){firstQuiet=ms;beforeQuiet=previous}
   lastQuiet=ms
  }
  previous=ms
 }
 function observe(d,value,ms){
  if(value!==0&&value!==1){invalid=true;return}
  d.observed=ms
  d.meter=value
  d.validTo=ms+cfg.meterValidityMs
 }
 function apply(l,j){
  const k=l.keys[l.key[j]],v=l.value[j],i=l.side[j],d=decks[i]
  if(k==='meterPair'){
   if(!Number.isInteger(v)||v<0||v>3){invalid=true;return}
   observe(decks[0],v&1,l.clock[j]);observe(decks[1],v>>1,l.clock[j])
  }
  if(k==='meter')observe(d,v,l.clock[j])
  // Only simultaneous readings establish a complete pair.
  if((k==='meterPair'||k==='meter')&&decks[0].observed===decks[1].observed)
   pair(l.clock[j],decks[0].meter||decks[1].meter)
  if(k==='load'){d.id=v;d.track=tracks[v];if(!d.track||!s.pool.includes(v))invalid=true}
  if(k==='seek')d.beat=v
  if(k==='transportStart'||k==='transportStop'){d.start=l.when[j];d.running=k==='transportStart';if(d.running)d.gate=0}
  if(k==='tempo'||k==='nudge'||k==='bass')d[k]=v
  if(k==='sync')sync=true
  if(residualLock&&["fader","vol","trim","bass","transportStart"].includes(k))residualLock=false
  if(k==='fader'){decks[0].target.fade=Math.cos(v*Math.PI/200);decks[1].target.fade=Math.sin(v*Math.PI/200)}
  if(k==='vol')d.target.vol=v/100
  if(k==='trim')d.target.trim=2**((v-50)/50)
  if(k==='lowResponse'||k==='response')d.target[k]=v
  if(!d.running&&d.start===Infinity)Object.assign(d,d.target)
 }
 function boundary(d){
  if(!d.running)return Infinity
  if(d.start>t)return d.start
  return t+(Math.floor(d.beat+1e-8)+1-d.beat)*60000/(d.tempo*d.nudge)
 }
 function sample(d,dt){
  const run=d.running&&t>=d.start
  const step=run?d.tempo*d.nudge/60000:0
  const b=d.beat+step*dt*.5,N=d.track.low.length
  d.pos=((b%N)+N)%N;d.beat+=dt*step
  const j=Math.floor(d.pos)%N
  d.section=d.track.section[j];d.native=d.track.loud[j];d.perc=d.track.perc[j]
  d.intensity=d.track.intensity?.[j]??clamp(d.native/loudRef)
  const a=Math.exp(-dt/cfg.gainMs),u=d.target
  d.fade=u.fade+(d.fade-u.fade)*a;d.vol=u.vol+(d.vol-u.vol)*a;d.trim=u.trim+(d.trim-u.trim)*a
  d.lowResponse=u.lowResponse+(d.lowResponse-u.lowResponse)*a
  d.response=u.response+(d.response-u.response)*a
  d.gate=+run+(d.gate-Number(run))*Math.exp(-dt/cfg.gateMs)
  d.g=(d.gate*d.fade*d.vol*d.trim)**2
  d.power=d.native*d.g*d.response**2;d.low=d.track.low[j]*d.g*d.lowResponse**2
  d.on=d.native>0&&d.power>=d.native*10**((d.on?cfg.off:cfg.on)/10)
 }
 function landing(O,D){
  let anchor=objectives[0],reservation=null,marker=D.track.entries[0]
  for(const o of objectives){
   if(Math.abs(o.anchor-t)<Math.abs(anchor.anchor-t))anchor=o
   if(!core[o.id].episodeId&&t>=o.openS*1000&&t<o.closeS*1000&&(!reservation||o.closeS<reservation.closeS))reservation=o
  }
  const N=D.track.low.length,dist=m=>Math.abs(D.pos-m.beat-N*Math.round((D.pos-m.beat)/N))
  for(const m of D.track.entries)if(dist(m)<dist(marker))marker=m
  const id=D.track.trackId+'/'+(marker.alias||marker.id)
  if(reservation&&!reservation.entryMarkers.includes(id))reservation=null
  return {at:t,marker:contract.contractId+'/'+id,reservation,earlyLateMs:t-anchor.anchor,
    land:smooth((t-anchor.anchor)*O.tempo*O.nudge/60000,cfg.land[s.difficulty]||cfg.land.Club),
    phrase:smooth(dist(marker),cfg.phrase)*(marker.factor??1)}
 }
 function commit(resolved){
  const h=e.h,cut=e.dual<1
  const technique=cut?'cut':e.X<cfg.exposure?'ambient':e.dual>=cfg.long&&!e.sharp?'long':'blend'
  const weights=cfg.weights[technique]
  const components={align:smooth(Math.sqrt(e.err/Math.max(e.X,1e-12)),cfg.align),land:h?.land||0,phrase:h?.phrase||0,
   mix:clamp(1-cfg.risk[6]*e.risk/Math.max(1,e.time)-cfg.risk[7]*e.peak),
   finish:resolved&&!decks[lead].on&&e.boundary?1:e.after?1-e.residual/e.after:0}
  let q=Object.values(components).reduce((a,x,i)=>a+x*weights[i]/100,0)
  if(e.severe)q=Math.min(q,cfg.drift[2])
  if(!resolved)q=Math.min(q,cfg.failed)
  const qBp=Math.round(q*10000),marker=(h||e.initial).marker
  const row={episodeId:e.id,marker,qBp,technique,components,earlyLateMs:h?.earlyLateMs??null,status:resolved?'RESOLVED':'FAILED',at:h?.at??null,end:t,exposure:e.X,sharp:e.sharp,deadline:e.deadline,contact:e.contact}
  if(resolved&&h.reservation)Object.assign(core[h.reservation.id],row)
  else extras.push(row)
  if(resolved){
   const add=Math.floor((300*qBp+5000)/10000)
   if(add&&!credited.has(marker)){points+=add;credited.add(marker)}
   residualLock=decks[lead].on;lead=1-lead
  }
  crowd(C.commit*Math.max(-1,Math.min(1,(q-C.centre)/C.range)))
  if(e.severe)crowd(-C.wreck)
  e=null
 }

 const slow=60000/cfg.tempo[0],ring=new Float64Array(4096),span=new Float64Array(4096)
 let front=0,back=0,windowTime=0,windowRisk=0,beatClock=0
 function rolling(dt,r){
  if(back-front===4096){invalid=true;return}
  ring[back%4096]=r;span[back++%4096]=dt
  windowRisk+=dt*r;windowTime+=dt
  while(windowTime>500+1e-8){
   const k=front%4096,remove=Math.min(span[k],windowTime-500)
   windowRisk-=ring[k]*remove;windowTime-=remove;span[k]-=remove
   if(span[k]<1e-8)front++
  }
  e.peak=Math.max(e.peak,windowRisk/500)
 }
 const ratio=(p,q)=>db(Math.max(p,eps)/Math.max(q,eps))
 function integrate(end){
  const dt=end-t,O=decks[lead],D=decks[1-lead]
  if(!O.track||!D.track){if(t>100)invalid=true;t=end;return}
  sample(O,dt);sample(D,dt)
  const loud=O.power+D.power,dom=O.power>D.power?O:D
  const beats=dt*dom.tempo*dom.nudge/60000
  beatClock+=beats
  const out=loud<eps&&O.section!=='silence'&&!(O.meter||D.meter)
  if(out){
   gap+=dt;total+=dt;longest=Math.max(longest,gap)
   if(!gapCharged&&gap>=cfg.meterMs){crowd(-C.gap);gapCharged=true}
  }else gap=0
  if(!D.on)residualLock=false
  if(!e&&!residualLock&&D.on&&D.id!==O.id){
   front=back=windowRisk=windowTime=0
   e={contact:t,id:++serial,initial:landing(O,D),deadline:Math.min(L,t+cfg.horizon[0]*slow),dual:0,X:0,err:0,drift:0,
      time:0,risk:0,peak:0,meter:0,quiet:0,back:0,stable:0,residual:0,after:0,sharp:false,lo:beatClock,armed:true,
      prevLow:-Infinity,prevGain:-Infinity,lastID:D.id,abandoned:0}
  }
  const R=cfg.risk
  const expected=Math.max(eps,dom.native*.64)
  const level=db(loud/expected),dip=db(Math.min(expected,lastClean||expected)/Math.max(eps,loud))
  const risk=Math.max(clamp((Math.min(O.low,D.low)/ref-R[0])/R[1]),clamp((dip-R[2])/R[3]),clamp((level-R[4])/R[5]))
  if(!e&&!out&&risk<.5)lastClean=expected
  const ok=risk<.5&&!out
  if(loud>=eps){
   intensity+=dt*(O.power*O.intensity+D.power*D.intensity)/loud
   if(dom.on&&dom.meter&&!played.has(dom.id)){crowd(C.newTrack);played.add(dom.id)}
   if(dom.section==='drop'&&dom.on&&dom.meter){
    const j=Math.floor(dom.pos)
    if(dom.lastDropBeat!==j){
     dom.lastDropBeat=j
     const mark=dom.track.markers.find(m=>m.beat===j&&m.type==='drop')
     if(mark&&!seenDrops.has(dom.id+'/'+j)){
      seenDrops.add(dom.id+'/'+j)
      drops.push({tMs:Math.round(t),trackId:dom.track.trackId,markerId:mark.id,clean:ok})
      if(ok)crowd(C.drop+C.anticipation*H)
      H=0
     }
    }
   }
  }
  if(dom.section!=='build'&&dom.section!=='drop'||buildId!==dom.id)H=0
  buildId=dom.id
  clean+=ok?dt:0;btime+=dt;bbeats+=beats
  if(bbeats>=4){
   const key=dom.id+'/'+Math.floor(dom.pos/4)
   const fatigue=!e&&material.has(key)&&dom.on?C.fatigue:0
   if(dom.on)material.add(key)
   const target=clamp(C.base+C.drive*(intensity/btime)*(clean/btime)-fatigue)
   crowd((target>E?C.rise:C.fall)*(target-E))
   if(dom.section==='build'&&dom.on)H=clamp(H+C.build)
   bars.push(Math.round(255*E));bbeats-=4;btime=clean=intensity=0
  }
  energySum+=dt*E
  if(e){
   e.time+=dt;e.risk+=risk*dt;rolling(dt,risk)
   e.signal=D.meter&&D.on?(e.signal||0)+dt:0;e.meter=Math.max(e.meter,e.signal)
   if(O.on&&D.on){
    const x=beats*clamp(Math.min(O.perc,D.perc)/percRef)
    const dist=O.pos-D.pos,err=dist-Math.round(dist)
    e.dual+=beats;e.X+=x;e.err+=x*err*err
    e.drift=x>0&&Math.abs(err)>cfg.drift[0]?e.drift+beats:0
   }else e.drift=0
   if(e.drift>cfg.drift[1]||gap>=cfg.gap[1])e.severe=true

   const gain=ratio(D.g,O.g)
   const low=Math.min(O.low,D.low)>eps?ratio(D.low,O.low):gain
   const edge=cfg.sharp[0],hys=cfg.sharp[1],limit=cfg.sharp[2]
   if(low<=-edge-hys){e.armed=true;e.rise=null}
   if(e.armed&&low<=-edge)e.lo=beatClock
   if(e.armed&&low>=-edge+hys){e.armed=false;e.rise=e.lo;e.hit=null}
   if(e.rise!=null&&low>=edge&&e.hit===null)e.hit=beatClock
   if(low<edge-hys)e.hit=null
   if(e.rise!=null&&low>=edge+hys){if(e.hit-e.rise<=limit)e.sharp=true;e.rise=null}
   // A transient in the incoming recording is not an executed EQ swap.
   const eq=O.bass>D.bass||e.eq
   if(O.on&&D.on&&O.bass>D.bass)e.eq=true
   if(!e.h&&D.on&&gain>=0&&e.prevGain<0)e.gainAt=landing(O,D)
   if(!e.h&&D.on&&((eq&&D.bass>=O.bass&&D.lowResponse>=O.lowResponse)||(!eq&&e.gainAt)||!O.on)){
    e.h=eq&&D.bass<O.bass&&e.gainAt?e.gainAt:landing(O,D);e.deadline=Math.min(e.deadline,e.h.at+(cfg.horizon[1]+cfg.horizon[2])*slow)
    e.boundAt=Math.floor(D.pos/32+1)*32-D.pos
   }
   e.prevLow=low;e.prevGain=gain
   if(e.h){
    e.after+=dt;e.residual+=O.on?dt:0
    e.back=O.on&&O.power>=4*D.power?e.back+beats:0
    e.stable=D.on&&D.power>=O.power*10**.6?e.stable+beats:0
    if(e.stable>=e.boundAt)e.boundary=true
   }
   e.abandoned=!D.on&&O.on?e.abandoned+beats:0
   t=end
   if(e.back>=4||e.abandoned>=8||D.id!==e.lastID){residualLock=D.on;commit(false)}
   else if(e.stable>=8&&e.meter>=cfg.meterMs&&(!O.on||t>=e.deadline))commit(true)
   else if(t>=e.deadline){residualLock=D.on;commit(false)}
   if(!e)gapCharged=false
  }else{t=end;if(!out)gapCharged=false}
 }
 function advance(l,until,flush=false){
  until=Math.min(until,L)
  if(invalid||packet)return
  while(t<until){
   while(seq<l.count&&l.clock[seq]<=t+1e-7)apply(l,seq++)
   let next=Math.min((Math.floor(t/cfg.stepMs+1e-8)+1)*cfg.stepMs,seq<l.count?l.clock[seq]:Infinity,boundary(decks[0]),boundary(decks[1]),e?.deadline??Infinity)
   if(next>until&&!flush)break
   const validTo=Math.min(pairExpiry,decks[0].validTo,decks[1].validTo)
   // Allow one initial poll interval for context startup, never trust a late first sample.
   if(Math.min(next,until)>Math.max(validTo,cfg.meterRefreshMs)+1e-7){
    missing={expiredAtMs:validTo,deck:decks[0].validTo<=decks[1].validTo?0:1}
    invalid=true
    return
   }
   if(next<=t){invalid=true;break}
   integrate(Math.min(next,until))
  }
 }
 function finish(l,latencyEstMs=0){
  if(packet)return packet
  advance(l,L,true)
  if(l.overflow||invalid||l.fault)return packet={coverage:'unverified',status:'INVALID_TECH',
   reason:l.overflow?'overflow':missing?'meter-gap':'fault',missing,evaluatorVersion:2}
  if(e)commit(e.stable>=8&&e.meter>=cfg.meterMs)
  if(!decks[0].track||!decks[1].track)return packet={coverage:'unverified',status:'INVALID_TECH'}
  const outages={longestMs:Math.round(longest),totalMs:Math.round(total)}
  closeQuiet(L)
  const cap=cfg.gap[1],bounds={lowerMs,upperMs,capMs:cap}
  // Withhold if the polls straddle the cap or the model disagrees.
  // A quiet meter alone never imposes a penalty.
  const uncertain=lowerMs<cap&&upperMs>=cap
  if(uncertain||(lowerMs>=cap)!==(outages.longestMs>=cap))
   return packet={coverage:'unverified',status:'INVALID_TECH',evaluatorVersion:2,
    reason:uncertain?'meter-boundary':'meter-disagreement',bounds}
  return packet={scoringVersion:2,buildId:'JU-R9-S2-M2',bounds,evaluatorVersion:2,metadataHash:data.hash,controller: s.controller,
   contractId:contract.contractId,runId:s.runId,assists:{sync,arm:false},latencyEstMs,coverage:'incomplete',activeDurationMs:L,outages,
   core,extras,points,...aggregate9(core,extras,L,outages.totalMs,outages.longestMs,cfg),
   crowd:{meanBp:Math.round(10000*energySum/L),peakBp:Math.round(10000*peak),peakAtMs,barTimeline:btoa(String.fromCharCode(...bars))},
   drops,closingTailEndMs:L}
 }
 return {advance,finish,contract}
}
