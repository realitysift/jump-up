const kind=window.name,lesson=kind==='lesson',clinic=kind==='clinic',tempoLab=kind==='tempo',duel=kind==='duel',live=kind==='live'||duel,guided=live||lesson||clinic||tempoLab
const config=parent.sessionConfig()
const button=(side,n)=>document.querySelectorAll('section')[side].querySelectorAll('button')[n]
const xf=$('#xf'),coach=$('#coach'),meterBar=$('#timeline i'),box=$('#sheet'),help=$('#pair')
let feedback=''
let part=0,streak=0,started=false,tries=0,attempted=false,blocked=false,prevMark=null,closeTime=0
let paused=false,resuming=false,lastCross=null,offsetMS=0,misses=0,inMiddle=null
let blendStart=0,wavePreview=null
// Steps 0–6 keep their existing numbers. Watching needs no button press.
const watchingA=7
// Follow actual track travel. A seek, hidden tab or long frame must not
// skip the only chance to see the waveform before the speed card.
function previewComplete(){
 if(ctx.state!=='running'){
  wavePreview=null
  hint('Audio paused. Tap PAUSE on A, then PLAY.',button(0,1))
  return false
 }
 if(!a.playing){wavePreview=null;return false}
 const beat=a.beat()
 if(!wavePreview||wavePreview.generation!==a.generation){
  wavePreview={generation:a.generation,last:beat,seen:0}
 }
 const delta=beat-wavePreview.last
 wavePreview.last=beat
 // A loop boundary or a missed draw cannot stand in for a whole bar.
 if(delta>0)wavePreview.seen+=Math.min(delta,.5)
 hint('Watch the peaks cross the white line. Listen for the hits.',null,wavePreview.seen/4)
 return wavePreview.seen>=4-1e-8
}
// An interruption can start and end before the next draw. Only a frame
// may start the hold again, after both decks are ready for the exercise.
function interruptLesson(){
 wavePreview=null
 if(lesson&&part===4){inMiddle=null;streak=0}
}
function checkBlendHold(){
 if(wavePreview&&(b.running||values[0][0]<=25||+xf.value>=90))wavePreview=null
 if(!lesson||part!==4||inMiddle===null)return
 const x=+xf.value,diff=b.beat()-a.beat()
 const locked=Math.abs(diff-Math.round(diff))<.1&&Math.abs(a.bpm-b.bpm)<.15
 const phase=Math.abs(diff-32*Math.round(diff/32))<.12
 if(!a.running||!b.running||values.some(v=>v[0]<=25)||x<38||x>62||!locked||!phase){
  inMiddle=null;streak=0
 }
}
// Capture the crossing on the input event so a dropped visual frame cannot move the score.
xf.addEventListener('input',()=>{
 if(lesson)checkBlendHold()
 if(!guided||paused||blocked)return
 if(+xf.value<89)lastCross=null
 else if(part===2&&attempted&&lastCross===null)lastCross=a.beat()
})
// Visibility stops frame delivery, not the Web Audio clock. Close the
// final gate immediately, then verify suspension. Never recreate sources:
// their scheduled starts remain relative to the same frozen context.
let interrupted=false,audioEpoch=0
const heldAudio=()=>!!(paused||document.hidden||window.simHold14?.())
function interruptAudio(){
 if(ctx.state==='closed')return
 const hold=heldAudio(),ticket=++audioEpoch
 if(hold){
  interruptLesson()
  if(!interrupted)resuming=(resuming||ctx.state==='running')&&!document.body.hasAttribute('data-reading')
  interrupted=true
  outputGate.gain.value=0
  ctx.suspend().then(()=>{
   if(ticket===audioEpoch&&heldAudio()&&ctx.state==='running')interruptAudio()
  }).catch(err=>{if(ctx.state!=='closed')console.warn(err)})
 }else if(interrupted){
  interrupted=false
  if(!resuming||document.body.hasAttribute('data-reading')){
   resuming=false;outputGate.gain.value=1;return
  }
  ctx.resume().then(()=>{
   if(ticket!==audioEpoch||ctx.state==='closed')return
   if(heldAudio())return interruptAudio()
   if(ctx.state==='running'){outputGate.gain.value=1;resuming=false}
  }).catch(err=>{if(ctx.state!=='closed')console.warn(err)})
 }
}
ctx.addEventListener('statechange',()=>{
 if(ctx.state!=='running')return interruptLesson()
 if(heldAudio())interruptAudio()
 else if(!interrupted){outputGate.gain.value=1;resuming=false}
})
if(document.hidden)interruptAudio()
document.addEventListener('visibilitychange',interruptAudio)
window.addEventListener('message',e=>{
 if(e.source!==parent||!['pause04','resume04'].includes(e.data))return
 paused=e.data==='pause04'
 interruptAudio()
})
const pauseButton=$('#pause')
pauseButton.hidden=false
pauseButton.style.cssText='font-size:10px;left:2px;padding:0 4px;min-width:35px'
pauseButton.textContent='EXIT'
pauseButton.setAttribute('aria-label','EXIT')
pauseButton.onclick=()=>{ctx.close();parent.leaveDeck()}
const arrow=document.createElement('div')
arrow.id='pointer';arrow.textContent='▼';arrow.hidden=true;document.body.append(arrow)
function point(){
 arrow.hidden=!prevMark||blocked
 if(!arrow.hidden){const r=prevMark.getBoundingClientRect();arrow.style.left=(r.x+r.width/2)+'px';arrow.style.top=r.y+'px'}
}
window.addEventListener('resize',point)
function highlight(el){
 if(prevMark===el)return
 prevMark?.classList.remove('lit');el?.classList.add('lit');prevMark=el;point()
}
function hint(text,el=null,fraction=0){
 write(coach,text);highlight(el)
 meterBar.style.transform='scaleX('+Math.min(1,Math.max(0,fraction))+')'
}
const material=[
 ['Meet the sounds','Tap a row for a simple example. Two blocks make one beat. Together plays the real track.',['Kick','Snare','Hi-hat','Bass','Together']],
 ['Find the pulse','A beat is the steady pulse. Four beats make one bar here. Count 1, 2, 3, 4. Hear the snare crack on 2 and 4? Tap every number, even between drum hits.',['Slow count','At 174 BPM']],
 ['Two players, one mix','Each deck plays one tune. Keep A going while you get B ready. The moving peaks show loud hits. The white line is what you hear now. PLAY starts or pauses. CUE parks the tune at its start marker.',[]],
 ['Why match speed?','BPM means beats per minute. Listen for the two snares drifting apart. SYNC on B starts it at A’s speed and lines up their beats in this mix.',['Drifting','Matched']],
 ['Pass the sound across','VOL sets each tune’s level. The long slider underneath is the crossfader. Left gives you A, middle lets you hear both, right leaves just B. Take four beats in the middle.',[]],
 ['Nia · Soundcheck','EQ changes parts of the sound. Bass is the low rumble, mids carry the melody and highs add sparkle. Two basslines can blur together. Take the low end out of A to leave room for B.',['Low','Middle','High','Clash','One bass']],
 ['Land the change','Count four beats per bar. In this mix, 8 bars make one phrase, about 11 seconds. Hear the roll, the gap, then the bass on the next 1. Aim right as the line fills.',['8 bars']],
 ['Speed, then position','B runs at 177. Slide its BPM to 174 or tap the number to type it. The top blue and pink lights show each beat. Drag wheel B right to catch up or left to slow it briefly. SYNC can help after you set the speed.',['Drifting','Matched']]
]
let demoBus,showBeat=0
function silence(){
 counting=null
 if(demoBus)demoBus.disconnect()
 demoBus=null;cancelAnimationFrame(showBeat)
}
function sample(name){
 ctx.resume();silence();demoBus=ctx.createGain();demoBus.connect(master)
 const t=ctx.currentTime+.05,period=name==='Slow count'?.64:60/174
 const tones=(freq,to,d,at,g,type='sine')=>{
  const o=ctx.createOscillator(),v=ctx.createGain()
  o.type=type;o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(to,at+d)
  v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(g,at+.005);v.gain.exponentialRampToValueAtTime(.0001,at+d)
  o.connect(v).connect(demoBus);o.start(at);o.stop(at+d+.01)
 }
 function noise(at,hat){
  const n=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),v=ctx.createGain(),d=hat?.082:.25
  const w=n.buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate)
  const data=w.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  filter.type='highpass';filter.frequency.value=hat?6500:950
  v.gain.setValueAtTime(hat?.28:.49,at);v.gain.exponentialRampToValueAtTime(.0001,at+d)
  n.connect(filter).connect(v).connect(demoBus);n.start(at)
 }
 const detail={'Kick':'A deep, short thump. Try tapping your foot with it.',Snare:'A sharp crack, like a clap. Listen for 2 and 4.', 'Hi-hat':'Little metal ticks fill the gaps.',Bass:'A low, moving tune. Headphones help.',Together:'Follow the snare through the other sounds.',Drifting:'Hear the snares pulling apart? B is running slow.',Matched:'The two snares hit together.',Low:'Low notes · weight',Middle:'Middle notes · melody',High:'High notes · detail',Clash:'Both basslines are up. Listen to the low end.','One bass':'A’s bass is down. Hear B more clearly?'}
 box.querySelector('output').textContent=detail[name]||'Count out loud with the lights.'
 const bars=name==='8 bars',n=bars?40:box.querySelector('.pad')?16:8
 const both=['Drifting','Matched','Clash','One bass'].includes(name)
 const song=bars||name==='Together'||name==='At 174 BPM'||both
 if(song){
  const end=t+n*period
  const level=both?.8*Math.SQRT1_2:.8
  demoBus.gain.setValueAtTime(0,t);demoBus.gain.linearRampToValueAtTime(level,t+.008)
  demoBus.gain.setValueAtTime(level,end-.04);demoBus.gain.linearRampToValueAtTime(0,end)
  for(const d of both?decks:[a]){
   const src=ctx.createBufferSource()
   src.buffer=d.original.buffer
   src.playbackRate.value=(name==='Drifting'&&d===b?164:174)/d.original.bpm
   if(d===a&&['One bass','Drifting','Matched'].includes(name)){
    const low=ctx.createBiquadFilter()
    low.type='lowshelf';low.frequency.value=175;low.gain.value=-15
    src.connect(low).connect(demoBus)
   }else src.connect(demoBus)
   src.start(t,d.atBeat(bars?0:32));src.stop(end)
  }
 }
 for(let k=0;!song&&k<n;k++){
  const at=t+k*period,j=k%4,all=name==='Slow count'
  if(all||name==='Kick'){
   if(!j||j===2)tones(158,42,.22,at+(j?period/2:0),.7)
   if(all)tones(800,800,.07,at,.13)
  }
  if((all||name==='Snare')&&j%2){noise(at,false);tones(225,136,.18,at,.33)}
  if(all||name==='Hi-hat'){noise(at,true);noise(at+period/2,true)}
  if((all||name==='Bass')&&j%2===0)tones(j?82:65,55,period*1.9,at,.32,'triangle')
  if(['Low','Middle','High'].includes(name)){
   const hz=name==='High'?3200:name==='Middle'?440:87
   tones(hz,hz,.34,at,.24,'triangle')
  }

 }
 const lamps=box.querySelectorAll('#pulse span')
 const follow=followGrid(name,t,period,n)
 function pulse(){
  follow()
  const k=Math.floor((ctx.currentTime-t)/period)
  lamps.forEach((v,i)=>v.classList.toggle('hot',k<n&&i===k%4))
  if(bars)box.querySelector('output').textContent=k>=32?'Next phrase · drop':k<0?'Ready':'Bar '+(1+(k>>2))+' / 8 · '+(k<16?'Count 1, 2, 3, 4':k<28?'Build':'Get ready for 1')
  if(k<n)showBeat=requestAnimationFrame(pulse)
 }
 pulse()
}
function card(i,next){
 blocked=true;highlight(null);box.hidden=false
 box.classList.remove('bandLab')
 const [title,copy,clips]=material[i]
 box.innerHTML='<small>NIA  /  '+(i<5?'BEDROOM':i===7?'REHEARSAL':'SOUNDCHECK')+' · 0'+(i+1)+'</small><strong>'+title+'</strong><p>'+copy+'</p><nav></nav>'+(clips.length?'<div id="pulse"><span>1</span><span>2</span><span>3</span><span>4</span></div><output>Tap any sound to replay it.</output>':'')+'<nav></nav>'
 const add=(row,label,fn,cls='')=>{const el=document.createElement('button');el.className=cls;el.textContent=label;el.onclick=fn;row.append(el)}
 for(const clip of clips)add(box.querySelector('nav'),clip,()=>sample(clip))
 rhythmCard(i,add)
 add(box.lastChild,'Leave',pauseButton.onclick)
 add(box.lastChild,i<2?'Next lesson':'Try it',()=>{silence();box.classList.remove('bandLab');ctx.resume();box.hidden=true;blocked=false;next()},'go')
}
function paired(mid=0,manual=false){
 const t=ctx.currentTime+.05
 if(lesson){blendStart=t;inMiddle=null;streak=0}
 decks.forEach((d,i)=>{d.tempo(i&&manual?177:174);d.seek(d.atBeat(duel?96:(clinic||live)?32:0)+(i&&manual?.126:0),true,t)})
 xf.value=mid;mix()
}
function finish(){
   blocked=true;ctx.close();parent.deckFinish(kind,{automatic:driving,controller:driving?'cpu':'human'})
}
const clock17=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
function restart(){
 wavePreview=null
 silence();reset();a.tempo(174);b.tempo(tempoLab?177:b.original.bpm);highlight(null)
 part=streak=tries=closeTime=0;attempted=started=false;blocked=false
 lastCross=inMiddle=null;misses=offsetMS=0;feedback='';help.textContent='Help';help.onclick=showHelp
 if(clinic){
  const phrase=()=>card(6,()=>{paired(50);values[0][4]=0;page(true);mix();part=2})
  if(config.lessonStart===6)phrase()
  else card(5,()=>{paired(50);part=1})
 }else if(tempoLab)card(7,()=>paired(50,true))
 else{
  const open=i=>card(i,()=>{if(i<2)open(i+1);else if(i===3){part=3;a.seek(a.cue,true)}else if(i===4){part=4;paired()}})
  open(config.lessonStart)
 }
}
function showHelp(){
 interruptLesson()
 blocked=true;ctx.suspend();point()
 const back=()=>{blocked=false;box.hidden=true;ctx.resume();point()}
 sheet('Need a hand?',[['Back to decks',back],['Restart',()=>{ctx.resume();restart()}],['Exit',pauseButton.onclick]])
 const p=document.createElement('p')
 const topic=lesson?(part<3?2:part===3?3:4):part===0?(duel||tempoLab?7:4):part===1?5:6
 p.textContent=material[topic][1]
 box.firstChild.after(p)
 const label=document.createElement('small');label.textContent=coach.textContent;box.firstChild.after(label)
}
// The mixer calls this hook after dial, tempo and transport changes.
if(lesson)window.observeDeck18=checkBlendHold
const align=alignment();align(false)
if(!live){
 $('#venue').textContent=clinic?'CHECK':tempoLab?'PREP':'HOME'
 $('#energy').previousSibling.textContent=' PRACTICE '
 $('#stars').hidden=true;$('#energy').hidden=true
}
if(tempoLab){
 button(0,3).disabled=true
 const slider=document.querySelectorAll('section input')[1]
 slider.addEventListener('input',()=>{if(Math.abs(a.bpm-b.bpm)<.62)b.tempo(a.bpm)})
 button(1,3).addEventListener('click',e=>{if(!part&&Math.abs(b.bpm-a.bpm)>.14)e.stopImmediatePropagation()},true)
}
// The guided demo can send another click before a throttled draw. Record a
// successful PLAY immediately so the next tick cannot toggle it back off.
if(lesson)button(0,1).addEventListener('click',()=>{
 if(!driving||blocked||paused||!a.running||b.running||values[0][0]<=25||+xf.value>=90)return
 if(part===0)part=1
 else if(part===2)part=watchingA
})
if(guided&&!live){
 document.body.classList.toggle('learning',!live)
 document.querySelectorAll('section').forEach(el=>el.querySelector('button').hidden=true)
 $('#timeline').hidden=false
 $('#reset').textContent='Redo';$('#reset').onclick=restart;restart()
}
function lessonFrame(dt,locked,phase,both,x){
 if(blocked||paused)return
 if(lesson&&part===4&&(resuming||ctx.state!=='running')){
  interruptLesson()
  if(resuming||driving)return hint('Waiting for audio. Start again on beat 1.')
  return hint('Audio paused. Tap Help, then Back to decks.',help)
 }
 const ready=both&&locked&&phase,center=x>=38&&x<=62,eq=$('#eq').classList.contains('on')
 const bass=values[0][4]<19&&values[1][4]>=44
 // Only count the playable exercise, never reading time or the paired start delay.
 if(!ready||!center||lesson&&(part!==4||ctx.currentTime<blendStart))inMiddle=null
 else if(inMiddle===null)inMiddle=ctx.currentTime
 const elapsed=inMiddle===null?0:(ctx.currentTime-inMiddle)*a.bpm/60
 align((duel||tempoLab)&&part===0||lesson&&part===3)
 if(lesson&&(part<3||part===watchingA)){
  if(part===watchingA&&!a.running)part=2
  const step=part===watchingA?2:part
  energy((step+1)*100/6);write($('#score'),(step+1)+' / 6')
  if(step!==2||!a.running||b.running||values[0][0]<=25||x>=90)wavePreview=null
  // A can be running with no signal in the mix. Teach the recovery in place.
  if(b.running)return hint('Tap CUE on B to stop it. Let’s hear A alone.',button(1,2))
  if(values[0][0]<=25)return eq?hint('Tap LEVELS to find the volume.', $('#page')):
   hint('Drag VOL A up to hear the blue tune.',document.querySelector('[aria-label="VOL A"]'))
  if(x>=90)return hint('Slide the crossfader left to hear A.',xf)
  if(step===2&&a.running){
   if(previewComplete()){
    wavePreview=null;part=3
    a.seek(a.cue,false);card(3,()=>a.seek(a.cue,true))
   }
   return
  }
  hint(['Start the blue tune. Tap PLAY on A.','Tap CUE on A to stop and return to the start marker.','Tap PLAY on A again. Listen for four beats.'][part],button(0,part===1?2:1))
  if((part===0&&a.running)||(part===1&&!a.running&&Math.abs(a.beat())<.05))part++
  return
 }
 if(!a.running)streak=0
 if(!a.running)return hint('Press PLAY on A to continue.',button(0,1))
 if(values.some(v=>v[0]<=25))return hint('Open LEVELS and turn both VOL dials up.',eq?$('#page'):document.querySelector('[aria-label="VOL '+(values[0][0]<=25?'A':'B')+'"]'))
 if(config.monitor&&both&&live&&!locked)write($('#score'), Math.round(Math.abs(a.bpm-b.bpm)*10)/10+' BPM Δ')
 if((tempoLab)&&!part){
  if(Math.abs(b.bpm-a.bpm)<=.14&&b.bpm!==a.bpm)b.tempo(a.bpm)
  if(Math.abs(b.bpm-a.bpm)>.14)return hint('Match B to A · drag B’s BPM to '+a.bpm.toFixed(1),document.querySelectorAll('section input')[1])
  if(!b.running)return hint('Press PLAY on B to hear it.',button(1,1))
  if(!ready){
   streak=0
   const diff=b.beat()-a.beat(),gap=diff-32*Math.round(diff/32)
   if(Math.abs(gap)>.85)return hint('Different parts of the phrase. SYNC B lines up the first beats.',button(1,3))
   return hint('B is '+(gap>0?'early · drag its wheel left':'late · drag its wheel right')+' or use SYNC B.',document.querySelectorAll('.disc')[1])
  }
  if(tempoLab){if((streak+=dt)>.65)finish();return hint('Same speed. Same beat. Ready for the Depot.',null,streak/.65)}
 }
 if(!ready){streak=0;return hint('Tap SYNC on B to match A’s speed and position.',button(1,3))}
 if(lesson){
  if(part===3){reset();part=4;card(4,()=>paired());return}
  if(part===4){
   streak=elapsed
   const count=Math.min(4,1+Math.floor(streak+1e-8))
   hint(center?'Hold here · beat '+count+' of 4':x<38?
    'Slide right to the middle. Hold for 4 beats.':
    'Slide left to the middle. Hold for 4 beats.',xf,streak/4)
   if(streak>=4)part++
  }else if(part===5){
   hint('Now slide right to leave B playing on its own.',xf)
   if(x>=90){part++;help.textContent='Send clip';help.onclick=finish}
  }else hint('Your first blend. Send it to Nia.',help,1)
  energy(Math.min(6,part+1)*100/6);write($('#score'),Math.min(6,part+1)+' / 6');return
 }
 if(!center&&part===1)return hint('Bring the slider to the middle to hear both.',xf)
 if(part===1&&clinic&&!eq)return hint('Open EQ to reach the bass controls.', $('#eq'))
 if(part===1&&eq&&values[1][4]<44)return hint('Raise BASS B back to 0 so we keep a bassline.',document.querySelector('[aria-label="BASS B"]'))
 const hold=config.soft?4:2
 if(part===0){
  streak=elapsed
  hint('Bring B into the middle · hold for '+hold+' beats',xf,streak/hold)
  if(streak>=hold){part++;streak=0}
 }else if(part===1){
  if(!center)return hint('Keep the crossfader in the middle.',xf)
  if(!eq)return hint('CLEAN BLEND · open EQ to swap the bass.',$('#eq'))
  hint('Cut BASS A below −9. Leave B at 0.',document.querySelector('[aria-label="BASS A"]'))
  if(bass){
   part++;attempted=false
   if(clinic){reset();card(6,()=>{paired(50);values[0][4]=0;page(true);mix()})}
  }
 }else if(part===2){
  if(!bass){part=1;return}
  const pos=((a.beat()%32)+32)%32,left=32-pos
  if(center)attempted=true
  if(x>=89&&attempted){
   attempted=false
   const hit=lastCross??a.beat()
   lastCross=null
   const signed=hit-32*Math.round(hit/32),gap=Math.abs(signed)
   offsetMS=Math.round(signed*60000/a.bpm)
   if(gap<(duel?({Learning:2.4,Club:1.25,Expert:.62})[config.difficulty]:1.6)){part=3;closeTime=ctx.currentTime;tries+=gap>(duel&&config.difficulty==='Expert'?.28:.55)?1:0}
   else {tries++;misses++;feedback=(signed<0?'Early':'Late')+' by '+(Math.abs(offsetMS)/1000).toFixed(1)+'s. '}
  }
  if(part===3)hint('CLEAN TRANSITION',null,1)
  else if(!attempted)hint(feedback+'Back to centre. Land on the next gold line.',xf)
  else hint('Bar '+(1+Math.floor(pos/4))+'/8 · reach B on 1 · '+(left*60/a.bpm).toFixed(1)+'s',xf,pos/32)
 }else{
  hint(clinic?'Ready for your first set.':'THE ROOM IS YOURS',null,1)
  if(ctx.currentTime-closeTime>1.3){
   if(clinic)return finish()
  }
 }
 if(clinic)return
 const crowd=part===0?streak/hold*30:part===1?35:part===2?65:70+Math.max(1,3-tries)*10
 energy(crowd)
 const stars=part===3?Math.max(1,3-tries):Math.min(part,2,Math.max(1,3-tries))
 write($('#stars'),'★'.repeat(stars)+'☆'.repeat(3-stars))
 write($('#score'),String(part===3?400+stars*200:part*200).padStart(4,'0'))
}
