// All positions are beats from each verified cue. Store source AND destination
// sections so an on-beat cut into the wrong verse cannot pass the phrase test.
const timed18=kind==='marathon',free18=kind==='free'||kind==='practice'
const pair18=indices.slice()
const meta18=n=>parent.meta14(n)
const sec18=60/174
const state18={start:null,lead:0,from:0,turn:0,stars:[],credited:new Set(),points:0,errors:[],misses:0,defects:[]}
let plan18=[],until18=0,expanded18=timed18||kind==='tour',evidence18
const sid18=i=>'AB'[i]
function resetEvidence18(){
 evidence18={blend:0,bad:0,aligned:0,audible:0,started:false,committed:false}
}
function program18(){
 const [x,y]=pair18
 let pos=0,n=x
 function move(out,track,into){
  if(out<=pos||out>meta18(n).loopBeats||into<32||into>=meta18(track).loopBeats)throw Error('Unusable cue')
  const at=(plan18.at(-1)?.at||0)+out-pos
  plan18.push({out,track,into,at,source:n,match:meta18(n).key===meta18(track).key})
  pos=into;n=track
 }
 // Rubber Sole roll, Side Door drop, Rubber Sole roll into its second drop,
 // then Side Door's second drop. Neither record rewinds a played section.
 if(x===4&&y===5){move(96,y,32);move(160,x,96);move(192,y,160)}
 else if(x===0&&y===1){move(128,y,32);move(160,x,160);move(224,y,160);move(224,x,224)}
 else{
  const late=i=>Math.min(96,meta18(i).loopBeats-32)
  move(64,y,32);move(96,x,late(x))
  if(meta18(x).loopBeats-pos>=64)move(pos+64,y,late(y))
 }
 function length(){return plan18.at(-1).at+meta18(n).loopBeats-pos}
 if(expanded18){
  const remaining=pool.filter(k=>!pair18.includes(k))
  const rank=i=>(meta18(i).key===meta18(n).key?0:100)+Math.abs(meta18(i).bpm-meta18(n).bpm)
  while(remaining.length){
   remaining.sort((a,b)=>rank(a)-rank(b))
   move(Math.max(pos+32,meta18(n).loopBeats-32),remaining.shift(),32)
  }
  // Fill a timed booking with whole phrases. Repeated sections have no new value.
  let k=0
  while(timed18&&length()*sec18<config.duration){
   const next=pool[k++%pool.length]
   if(next!==n)move(Math.max(pos+32,meta18(n).loopBeats-32),next,32)
  }
 }
 until18=timed18?config.duration:length()*sec18
}
const current18=()=>plan18[state18.turn]
function setupSet18(){
 program18();resetEvidence18()
 reset();blocked=false;box.hidden=true;started=true
 a.tempo(174);b.tempo(b.original.bpm)
 $('#venue').textContent=duel?'DEPOT':live?'CELLAR':timed18?'10 MIN':'CRATE'
 $('#energy').previousSibling.textContent=' CROWD '
 $('#stars').hidden=$('#energy').hidden=$('#timeline').hidden=false
 write($('#stars'),'☆☆☆');write($('#score'),'0000');energy(0)
 $('#reset').textContent='Restart';$('#reset').onclick=restart14
 help.textContent=free18?'End set':'Cues'
 help.onclick=()=>free18?finishSet18():list14(1-state18.lead)
 for(const i of [0,1]){
  const d=decks[i],load=button(i,0),play=button(i,1),cue=button(i,2)
  load.hidden=pool.length<3;load.onclick=()=>list14(i)
  // CUE on the off-air deck parks the next playable section. PLAY can
  // schedule its attack just ahead of the boundary, for either controller.
  const normalPlay=play.onclick
  cue.onclick=()=>{
   const step=current18()
   const left=step?step.at-(ctx.currentTime-state18.start)/sec18:Infinity
   const beat=step&&i!==state18.from&&indices[i]===step.track?step.into-(left>16?32:0):0
   d.seek(d.atBeat(beat),false)
  }
  play.onclick=()=>{
   const step=current18(),lead=decks[1-i]
   if(step&&!d.running&&i!==state18.from&&lead.running&&Math.abs(d.beat()-(step.into-32))<.01){
    const delay=(step.out-32-lead.beat())*60/lead.bpm
    if(delay>=0&&delay<.24){d.seek(d.position(),true,ctx.currentTime+delay);return}
   }
   normalPlay()
  }
 }
 state18.start=ctx.currentTime
 hit14(0,1)
}
function finishSet18(){
 if(done14)return
 const s=state18
 const quality=s.stars.reduce((sum,n)=>sum+n,0)/plan18.length
 const latest=Math.floor(quality)
 const result={controller:driving?'cpu':'human',latest,offsetMS:s.errors.sort((x,y)=>Math.abs(y)-Math.abs(x))[0]??null,misses:s.misses,
  cpuDefects:s.defects.slice(),score:s.points,energy:Math.round(quality/3*100),transitions:s.stars.length}
 state18.result=result
 if(live||config.career){
  done14=true;ctx.close();parent.deckFinish(kind,{...result,complete:true})
 }else end18(latest+' / 3 · '+s.points+' points · '+s.stars.length+' changes')
}
const pcm18=new Float32Array(256)
function signal18(d){
 d.meter.getFloatTimeDomainData(pcm18)
 let power=0
 for(const y of pcm18)power+=y*y
 return power/pcm18.length>1e-7
}
// Keep the direction of an in-flight attempt stable while the audible lead changes.
function listen18(){
 const s=state18,i=s.lead,j=1-i
 const level=d=>d.playing&&signal18(d)?d.fade.gain.value*d.volume.gain.value*d.trim.gain.value:0
 const a=level(decks[i]),b=level(decks[j])
 if(b>a)s.lead=j
 // A fast finger can reach 89 before the audio ramp leaves the midpoint.
 // Retain the input mark, but only bind the following slot to a heard deck.
 const wait=s.settling
 if(wait){
  if((ctx.currentTime-s.start)/sec18>=wait.next.at-24||decks[wait.side].generation!==wait.generation)s.settling=null
  else if(s.lead===wait.side){
   s.settling=null
   played16.add(indices[s.lead])
   bindNext18(wait.previous,wait.next)
  }
 }
}
function nextSlot18(previous,timeout){
 const s=state18,next=plan18[++s.turn],side=1-s.from
 s.settling=!driving&&!timeout&&next&&s.lead!==side&&decks[side].playing?
  {side,generation:decks[side].generation,previous,next}:null
 bindNext18(previous,next)
}
function bindNext18(previous,next){
 const s=state18
 if(next)plan18[s.turn]=next
 s.cleanup={side:1-s.lead,generation:decks[1-s.lead].generation}
 loadEpoch19++;loading14=false;tray.hidden=true
 s.from=s.lead
 path18=[]
 resetEvidence18()
 if(!next||indices[s.from]===next.source)return
 // Same deadline and phrase count. If A stayed live, the next change
 // must still go away from A. Never require loading A onto both decks.
 const source=indices[s.from],track=next.track===source?indices[1-s.from]:next.track
 const anchor=previous.track===source?previous.into:previous.out
 const out=(anchor+next.at-previous.at)%meta18(source).loopBeats
 const into=Math.min(next.into,meta18(track).loopBeats-32)
 plan18[s.turn]={...next,source,track,out,into,match:meta18(source).key===meta18(track).key}
}
// Left-continuous integration: each observation describes the interval
// until the next input or meter reading. Never charge a new state backwards.
function integrate18(e,t,next,open,close){
 const prev=e.prev
 if(prev&&t<prev.t)return
 if(prev&&prev.mixing){
  const dt=Math.max(0,Math.min(t,close)-prev.t)
  if(prev.aligned){
   e.aligned+=dt
   if(prev.centre)e.blend+=dt
   if(prev.heard)e.audible+=dt
  }
  if(prev.incoming){
   const inside=Math.max(0,Math.min(t,close)-Math.max(open,prev.t))
   e.bad+=inside*(Number(!prev.aligned)+Number(prev.clash))
  }
 }
 e.prev={...next,t}
 if(next.mixing)e.started=true
}
function sample18(t,step,pos,aligned){
 const i=state18.from,j=1-i,mixing=pos>=15&&pos<89
 const incoming=mixing&&decks[j].playing&&signal18(decks[j])
 const target=state18.start+step.at*sec18
 integrate18(evidence18,t,{mixing,aligned,centre:pos>=35&&pos<=65,incoming,
  heard:incoming&&decks[i].playing&&signal18(decks[i]),
  clash:values[i][4]>38&&values[j][4]>38},target-24*sec18,target+2*sec18)
}
function controlSample18(t=ctx.currentTime){
 if(!performance18||!selected18||done14||state18.start===null||!current18()||ctx.state!=='running')return
 const delta=b.beat()-a.beat()
 const aligned=a.running&&b.running&&values.every(v=>v[0]>25)&&Math.abs(a.bpm-b.bpm)<.15&&
  Math.abs(delta-Math.round(delta))<.1&&Math.abs(delta-32*Math.round(delta/32))<.12
 sample18(t,current18(),state18.from?100-xf.value:+xf.value,aligned)
}
if(performance18)window.observeDeck18=controlSample18
// Input timestamp is mapped to the running context here. This is v1
// context timing, with no output-latency or heard-time adjustment.
function crossingTime18(samples,edge,fallback){
 for(let k=1;k<samples.length;k++){
  const [a,x]=samples[k-1],[b,y]=samples[k]
  if(x<edge&&y>=edge&&b>=a)return a+(b-a)*(edge-x)/(y-x)
 }
 return fallback
}
let path18=[]
function pointerPath18(ev){
 if(!performance18||driving||!selected18||done14)return
 if(ev.type==='pointerdown')path18=[]
 const rect=xf.getBoundingClientRect()
 const thumb=Math.min(48,Math.max(24,innerWidth*.04))
 const points=ev.getCoalescedEvents?.()||[]
 const moves=points.length?points:[ev]
 for(const pt of moves){
  const v=100*(pt.clientX-rect.left-thumb/2)/Math.max(1,rect.width-thumb)
  path18.push([pt.timeStamp,state18.from?100-v:v])
 }
 if(path18.length>128)path18=path18.slice(-128)
}
xf.addEventListener('pointerdown',pointerPath18)
xf.addEventListener('pointermove',ev=>{if(ev.buttons)pointerPath18(ev)})
xf.addEventListener('pointercancel',()=>{path18=[]})
xf.addEventListener('input',ev=>{
 if(!performance18||!selected18||done14||paused||frozen||document.hidden||ctx.state!=='running')return
 const step=current18()
 if(!step)return
 const now=ctx.currentTime,x=+xf.value,pos=state18.from?100-x:x
 const edge=pos>=89&&(evidence18.lastPos??0)<89
 evidence18.lastPos=pos
 const stamp=edge&&!driving&&path18.length>1?crossingTime18(path18,89,ev.timeStamp):ev.timeStamp
 path18=path18.slice(-1)
 const delay=driving?0:Math.max(0,(performance.now()-stamp)/1000)
 const at=Math.max(state18.start,evidence18.prev?.t??0,now-delay)
 controlSample18(at)
 if(!edge)return
 const diff=b.beat()-a.beat()
 const locked=Math.abs(diff-Math.round(diff))<.1&&Math.abs(a.bpm-b.bpm)<.15
 const phase=Math.abs(diff-32*Math.round(diff/32))<.12
 listen18()
 judge18(step,0,locked,phase,a.running&&b.running&&values.every(v=>v[0]>25),x,at)
})
function judge18(step,dt,locked,phase,both,x,crossTime){
 const s=state18,i=s.from,j=1-i,d=decks[i],incoming=decks[j],e=evidence18
 const pos=i?100-x:x
 const distance=(beat,goal,len)=>{const v=beat-goal;return v-len*Math.round(v/len)}
 const time=crossTime??ctx.currentTime,age=ctx.currentTime-time
 const gap=distance(d.beat()-age*d.bpm/60,step.out,d.original.loopBeats)
 const into=distance(incoming.beat()-age*incoming.bpm/60,step.into,incoming.original.loopBeats)
 sample18(time,step,pos,both&&locked&&phase)
 const late=(time-s.start)/sec18-step.at
 if(time<s.start+(step.at-24)*sec18 || (crossTime===undefined&&!e.crossing&&time<s.start+(step.at+2)*sec18))return
 const bass=values[i][4]<=18&&Math.abs(values[j][4]-50)<=6
 // The scoring sample belongs to the actual crossing, not to the subsequent
 // safety check. A timeout is never proof that the next deck has taken over.
 const timeout=time>=s.start+(step.at+2)*sec18
 if(driving&&dj18.recovering&&!timeout){e.crossing=null;return}
 if(!timeout&&driving&&(!dj18.ready||!both||!locked||!phase||pos<89))return
 const valid=!timeout&&e.started&&both&&locked&&phase&&e.audible>.15&&e.blend>.25&&indices[j]===step.track&&indices[i]===step.source&&pos>=89
 const accurate=Math.abs(gap)<.28&&Math.abs(into)<.28&&Math.abs(late)<.32
 const clean=bass&&e.bad<.10&&e.aligned>1.3&&e.blend>=(config.soft?4:2)*sec18-.06
 const mark={stars:!valid?0:1+Number(clean)+Number(clean&&accurate),ms:Math.round(gap*60000/d.bpm)}
 if(driving&&!timeout){
  if(!e.crossing)e.crossing=mark
  if(!safe14(i)||!signal18(incoming)||!incoming.playing)return
 }
 const {stars,ms}=timeout?{stars:0,ms:0}:e.crossing||mark
 if(driving&&stars<3){
  const defect={turn:s.turn,at:step.at,stars,timeout}
  s.defects.push(defect);console.warn('CPU transition defect',defect)
 }
 const id=indices[j]+'/'+step.into
 if(!s.credited.has(id)&&stars){
  s.credited.add(id);s.points+=stars*100
 }
 s.stars.push(stars);if(!timeout)s.errors.push(ms)
 s.lastMS=timeout?null:ms
 if(stars<3)s.misses++
 remark14=stars===3?'On phrase':!valid?'Missed blend':!clean?'Check EQ and blend':'Check the drop'
 write($('#stars'),'★'.repeat(stars)+'☆'.repeat(3-stars));write($('#score'),String(s.points).padStart(4,'0'))
 played16.add(indices[s.lead]);nextSlot18(step,timeout)
}
function setFrame18(dt,locked,phase,both,x){
 if(done14||state18.start===null||ctx.state!=='running'||heldAudio())return
 const s=state18,elapsed=ctx.currentTime-s.start
 if(elapsed>=until18&&(!free18||driving))return finishSet18()
 const step=current18()
 if(!both)write($('#phase'),decks[s.lead].running?'ON AIR · '+sid18(s.lead):'DECK STOPPED')
 listen18()
 if(step)judge18(step,dt,locked,phase,both,x)
 const next=current18(),j=1-s.from,d=decks[s.from]
 const left=next?next.at-elapsed/sec18:0
 const recent=s.turn&&elapsed/sec18-plan18[s.turn-1].at<5
 const coach18=driving&&dj18.recovering?'Holding '+sid18(s.lead)+' · preparing '+sid18(j):recent?remark14+(s.lastMS===null?'':' · '+s.lastMS+' ms'):!next?d.original.title+' · '+(free18&&!driving?'Free mix':'Closing track'):
 loading14?'Preparing record':indices[j]!==next.track?'Load '+meta18(next.track).title:
 (left>32?'Cue ':!decks[j].running?'Sync ':left>16?'Blend ':left>4?'Swap bass · ':'Land on ')+sid18(j)+' · '+Math.max(0,left/4).toFixed(1)+' bars to switch'
 const score=s.stars.reduce((sum,n)=>sum+n,0)
 energy(Math.round(100*(score+Math.min(.8,evidence18.blend*.45))/plan18.length/3))
 hint(clock17(elapsed)+(free18&&!driving?'':' / '+clock17(Math.ceil(until18)))+' · '+coach18,null,elapsed/until18)
}
// CPU sends commands via the same deck buttons and range/dial inputs.
// Fractions are absolute audio beats, never amounts per animation frame.
class DJ18{
 constructor(){this.turn=-1;this.ready=false}
 clear(){
  this.cued=this.play=this.synced=this.ready=false
  this.lastMotion=null;this.lastSound=-Infinity;this.nextTry=0
 }
 // Check real source motion, the intended section on both grids, and PCM
 // upstream of the fader. A PLAY command alone proves none of those.
 check(i,j,step,left,t){
  const src=decks[i],dst=decks[j]
  const error=(d,goal)=>{
   const delta=d.beat()-goal,len=d.original.loopBeats
   return Math.abs(delta-len*Math.round(delta/len))
  }
  if(!dst.playing||!src.playing||indices[j]!==step.track||indices[i]!==step.source||
     dst.original.id!==meta18(step.track).id||Math.abs(dst.bpm-src.bpm)>.05||
     error(src,step.out-left)>.10||error(dst,step.into-left)>.10||
     values[j][0]<=25||values[i][0]<=25)return false
  if(signal18({meter:dst.preview}))this.lastSound=t
  const p=dst.position()
  if(!this.lastMotion){this.lastMotion={p,t};return false}
  if(Math.abs(this.lastMotion.p-p)>.0001)this.lastMotion={p,t}
  return t-this.lastMotion.t<.09&&t-this.lastSound<.22
 }
 hold(i,j,step,left,t){
  this.ready=false;this.recovering=true
  fade14(100*i);knob18(i,'BASS',50);knob18(i,'VOL',80)
  // Wait for the next whole beat. A retry cannot move the booking.
  if(!this.nextTry)this.nextTry=(Math.floor(t/sec18)+1)*sec18
  if(left<=2||t<this.nextTry||!safe14(j)||loading14||indices[j]!==step.track)return
  this.nextTry=(Math.floor(t/sec18)+1)*sec18
  knob18(j,'BASS',0)
  this.lastMotion=null;this.lastSound=-Infinity
  hit14(j,2);slide14(slider18(j),decks[i].bpm);hit14(j,3)
  this.play=this.synced=true
 }
 update(){
  const s=state18,i=s.from,j=1-i,step=current18(),t=ctx.currentTime-s.start
  const beats=t/sec18
  if(s.turn!==this.turn){
   this.turn=s.turn;this.clear();this.recovering=false
   this.initial=decks[j].bpm
   // One-shot cleanup belongs only to the transfer that just committed.
   // It must never fire later after this deck has been armed again.
   if(sameRun19()&&s.cleanup?.side===j&&s.cleanup.generation===decks[j].generation&&safe14(j)&&decks[j].running)hit14(j,2)
  }
  if(t>until18-2){knob18(i,'VOL',80*(1-ramp18(t,until18-2,until18)));return}
  if(!step)return
  if(beats>=step.at+2)return
  if(loading14&&step.at-beats<14){
   this.hold(i,j,step,step.at-beats,t);return
  }
  if(loading14)return
  if(indices[j]!==step.track){
   if(!safe14(j))return
   if(tray.hidden){hit14(j,0);this.listed=t;return}
   const el=tray.querySelector('[data-pick="'+step.track+'"]')
   if(!el||el.disabled)return
   if(!el.classList.contains('next14')){el.classList.add('next14');el.scrollIntoView({block:'center'})}
   if(t-this.listed>1.8){flash14(el);this.cued=false;this.initial=meta18(step.track).bpm}
   return
  }
  const left=step.at-beats
  if(left>56)return
  if(left<26&&!this.play){this.hold(i,j,step,left,t);return}
  if(!this.cued){hit14(j,2);this.cued=true}
  if(left>42){
   slide14(slider18(j),this.initial+(174-this.initial)*ramp18(56-left,0,10))
   knob18(j,'VOL',80-14*ramp18(56-left,7,13))
   return
  }
  if(!this.play){
   slide14(slider18(j),174)
   knob18(j,'BASS',50*(1-ramp18(42-left,0,7)))
   if(left>32.52)return
   hit14(j,1);this.play=true
  }
  if(left<29&&!this.synced){hit14(j,3);this.synced=true}
  if(left>28)return
  this.ready=this.check(i,j,step,left,t)
  if(!this.ready){
   if(left<=26)this.hold(i,j,step,left,t)
   return
  }
  this.recovering=false
  if(left>26)return
  if(left>21){knob18(j,'VOL',66+14*ramp18(26-left,0,5));return}
  const blend=step.match?20:13
  const f=50*ramp18(blend-left,0,blend-9)+39*ramp18(4-left,0,4)
  // Hold centre for a full bar before handing over the low end.
  const bass=ramp18(2-left,0,2)
  knob18(i,'BASS',50*(1-bass));knob18(j,'BASS',50*bass)
  // Reach the judging threshold on the downbeat, never on a rounded 88.5.
  const fixed=left>0?Math.min(88,f):89+11*ramp18(-left,0,1)
  fade14(i?100-fixed:fixed)
 }
}
const dj18=new DJ18()
let drillAt18=0,drillStage18='',replyPilot=false
function exercise18(){
 const t=ctx.currentTime
 const stage=box.hidden?'deck'+part:box.querySelector('strong')?.textContent
 if(stage!==drillStage18){drillAt18=t;drillStage18=stage}
 const age=(t-drillAt18)/sec18
 if(!box.hidden){
  if(clinic||tempoLab){
   holdBriefing()
   return
  }
  if(age<5)return
  const next=Array.from(box.querySelectorAll('button')).find(el=>['Try it','Next lesson'].includes(el.textContent))
  if(next)flash14(next)
  else if(kind!=='aircheck'){owner18(false);pilot.hidden=true}
  return
 }
 if(replyPilot){
  if(!a.running){knob18(1,'BASS',50*(1-ramp18(age,0,4)));if(age>=4)hit14(0,1);return}
  const beat=a.beat()
  if(beat<-12)slide14(slider18(1),b.original.bpm+(a.bpm-b.original.bpm)*ramp18(beat,-30,-16))
  else if(!b.running)hit14(1,3)
  if(beat>=-10)fade14(35*ramp18(beat,-10,-4))
  if(beat>=-2){
   const approach=ramp18(beat,-1,0),release=ramp18(beat,0,.68)
   knob18(0,'BASS',beat<0?50-2*approach:27*(1-release))
   knob18(1,'BASS',beat<0?19*approach:45+5*release)
   fade14(beat<0?35+32*approach:69+31*release)
  }
  return
 }
 if(lesson&&part<3){if(age>=4)hit14(0,part===1?2:1);return}
 if(lesson&&part===6){if(age>4)flash14(help);return}
 if(clinic){
  if(part===1){knob18(0,'BASS',50*(1-ramp18(age,2,9)));return}
  if(part===2){const n=a.beat()-32;fade14(n>=32?100:Math.min(88,50+39*ramp18(n,26,32)))}
  return
 }
 if(tempoLab||lesson&&part===3){
  slide14(slider18(1),177+(a.bpm-177)*ramp18(age,0,6))
  if(age>=7&&!drillSync18){hit14(1,3);drillSync18=true}
  return
 }
 if(lesson){
  if(part===4)fade14(50*ramp18(age,0,8))
  if(part===5)fade14(50+50*ramp18(age,1,7))
  return
 }
 if(school){
  if(age<7)slide14(slider18(1),b.original.bpm+(174-b.original.bpm)*ramp18(age,0,6))
  else if(!b.running)hit14(1,3)
  if(age>7){
   knob18(1,'BASS',50*(1-ramp18(age,7,11)+ramp18(age,23,26)))
   knob18(0,'BASS',50*(1-ramp18(age,21,24)))
   fade14(50*ramp18(age,11,16)+50*ramp18(age,28,33.3))
  }
 }
}
let drillSync18=false
function tick18(){
 if(!sameRun19()||!selected18||!driving||frozen||paused||document.hidden||done14||ctx.state!=='running')return
 if(performance18)dj18.update()
 else exercise18()
}
// Keep the sound examples available while the CPU owns the decks.
// No elapsed reading time counts towards the next exercise.
function holdBriefing(){
 const go=box.querySelector('button.go')
 if(!go||box.hasAttribute('data-briefing'))return
 box.inert=false
 box.setAttribute('data-briefing','')
 pilot.hidden=true
 go.textContent='Continue'
 const launch=go.onclick
 go.onclick=()=>{
  if(!box.hasAttribute('data-briefing'))return
  box.removeAttribute('data-briefing')
  box.inert=true
  pilot.hidden=false
  drillStage18=''
  launch()
 }
 box.querySelector('output').textContent='Optional sound examples. The CPU handles the decks when you continue.'
}
function choose18(auto){
 if(selected18)return
 if(auto&&performance18){
  // Both tracks have already decoded. Leave the controller and set clock idle.
  if(gate18.dataset.ready)return
  gate18.dataset.ready='yes'
  const line=document.createElement('p')
  line.textContent='A · '+a.original.title+'   /   B · '+b.original.title
  const note=document.createElement('p')
  note.textContent='The CPU will mix for you. Watch the timing below the decks.'
  gate18.querySelector('h1').textContent='Set ready'
  const nav=gate18.lastChild
  tag18.querySelector('select')?.remove()
  nav.replaceChildren()
  nav.before(line,note)
  action14(nav,'Continue',()=>startChosen18(true))
  return
 }
 startChosen18(auto)
}
function startChosen18(auto){
 if(selected18)return
 selected18=true;ctx.resume();gate18.remove()
 owner18(auto);pilot.hidden=!auto&&!performance18
 if(auto&&(clinic||tempoLab))holdBriefing()
 if(performance18)setupSet18()
 else if(auto&&school)school.simulate()
 else if(!auto&&['assist','solo'].includes(kind))school.beginManual()
}
const gate18=document.createElement('div')
gate18.id='start18'
gate18.innerHTML='<small></small><h1>Start Set</h1><nav></nav>'
const tag18=gate18.firstChild
tag18.textContent=live?(duel?'THE DEPOT':'THE CELLAR'):timed18?'10 MINUTE SET':free18?'RECORD CRATE':clinic?'CELLAR · SOUNDCHECK':'SOUND SCHOOL'
if((live||free18)&&pool.length>2){
 const pick=document.createElement('select')
 pick.setAttribute('aria-label','Set length')
 pick.innerHTML='<option>Two records</option><option>Extended · '+pool.length+' records</option>'
 pick.onchange=()=>expanded18=!!pick.selectedIndex
 tag18.append(pick)
}
action14(gate18.lastChild,'Player controlled',()=>choose18(false))
action14(gate18.lastChild,'Simulated',()=>choose18(true))
document.body.append(gate18)
if(config.autoStart&&live)choose18(true)
