 // Inserted inside createSchool. Both voices stay in their respective stereo recordings.
 let handoverActive=false,reply
 function replyIntro(){
  menu('Heads or tails?', 'A tosses a coin. B answers. Watch the yellow vocal strips pass the white line. Listen for “Tails…” and leave the next beat for B.',[
   ['Watch Nia',()=>replyStart(true)],['Show me how',replyGuide],['Manual',()=>replyStart(false)],['Lessons',home]])
 }
 function replyGuide(){
  menu('Prepare the reply','CUE B parks the record just before its last line. Cut BASS B, play A and count five bars of four. On bar 6 tap SYNC B. That starts B in time with A.',[
   ['Next',()=>menu('Make space','Bring the slider towards the middle. As A says “Tails”, cut A’s bass and restore B’s. Slide right so B answers. A clean cut can work too.',[
    ['Try it',()=>replyStart(false)],['Watch Nia',()=>replyStart(true)],['Back',replyGuide]])],['Back',replyIntro]])
 }
 function replyStart(demo){
  base(demo?'watch':'try')
  handoverActive=true;runType='reply';document.body.dataset.handover='yes'
  const h=a.original.handover,k=b.original.handover
  const left=h.land-h.cue,right=k.land-k.cue
  let now=ctx.currentTime
  reply={demo,h,k,left,right,now,last:now,heardA:0,heardB:0,lock:0,overlap:0,window:0,eq:0,entry:null,edge:null,end:null,started:false}
  for(const [j,d] of decks.entries()){
   const t=d.original,m=t.handover
   const at=beat=>t.gridZero+beat*60/t.bpm
   // beat zero is the musical boundary on each independent clock. CUE stays earlier.
   d.install({...t,cue:at(m.cue),offset:at(m.land),loopBeats:0})
   d.tempo(j&&!demo?t.bpm:bpm)
  }
  page(true);write($('#venue'),demo?'NIA':'YOU')
  key(foot,'Back',replyIntro)
  key(foot,demo?'Manual':'Watch Nia',()=>replyStart(!demo))
  key(foot,'Retry',()=>replyStart(demo))
  pauseKey=key(foot,'Pause',pause,'go')
  if(demo){
   now=ctx.currentTime+.12
   output(1);ctx.resume()
   automating=true
   a.seek(a.cue,true,now)
   b.seek(b.cue,true,now+(left-right)*unit)
   // Program the mentor's mixer on the audio clock, independent of animation frames.
   reply.curves={xf:[[-left,0],[-right,0],[-6,29],[-1,36],[.25,95],[1,100]],
    lowA:[[-left,50],[-2,50],[-.2,0]],lowB:[[-left,0],[-.25,0],[.3,50]]}
   for(const [param,name,,convert] of lanes){
    const curve=reply.curves[name]
    if(!curve)continue
    param.cancelScheduledValues(0);targets.delete(param)
    param.setValueAtTime(convert(curve[0][1]),ctx.currentTime)
    for(let j=1;j<curve.length;j++){
     const from=curve[j-1][0],to=curve[j][0]
     for(let n=1;n<=24;n++){
      const pos=from+(to-from)*n/24
      param.linearRampToValueAtTime(convert(range(curve,pos,0)),now+(left+pos)*unit)
     }
    }
   }
  }
  tickReply()
 }
 function replyResult(s){
  const clamp01=x=>Math.max(0,Math.min(1,x))
  const call=clamp01(s.heardA/((s.h.end-s.h.start)*.8))
  const answer=clamp01(s.heardB/((s.k.end-s.k.start)*.8))
  const lock=s.lock/(s.window||1),bass=s.eq/(s.window||1)
  const close=clamp01(1-Math.abs(s.edge??20)/3)
  const phrase=clamp01(1-Math.abs(s.entry??20)/3)
  const points=Math.round(100*clamp01(.22*lock+.18*phrase+.18*bass+.2*close+.22*Math.min(call,answer)-.45*s.overlap))
  const mark=Math.min(points,answer<.35||call<.35?49:!phrase||!close?74:100)
  const advice=s.entry===null?'Start B with SYNC as the sixth bar begins.':
   s.overlap>.08?'Both voices were audible together. Leave a little more space for A.':
   Math.abs(s.entry)>1?'B arrived '+(s.entry>0?'early.':'late.')+' Listen for the start of bar six.':
   lock<.7?'The beats drifted. Match the speeds and align the snares.':
   bass<.7?'Try leaving just one bassline up during the blend.':
   call<.7?'Hold on A until you hear “Tails”.':answer<.7?'Let B come through on the next beat.':
   !close?'Move across as the last word ends.':'You gave the reply its own space.'
  menu(s.demo?'Hear the answer?':mark+' / 100',s.demo?'Two records, two voices. The pause after “Tails” is your chance to switch. Try it on the same decks.':advice+' Beat '+Math.round(lock*100)+'% · Bass '+Math.round(bass*100)+'% · Overlap '+Math.round(s.overlap*1000)+' ms.',[
   ['Manual',()=>replyStart(false)],['Watch Nia',()=>replyStart(true)],['Show me how',replyGuide],['Lessons',home]])
 }
 function tickReply(){
  const s=reply,now=ctx.currentTime
  const dt=Math.min(.1,Math.max(0,now-s.last));s.last=now
  const t=a.beat(),u=b.beat(),x=+xf.value/100
  const left=button(0,1),right=button(1,3)
  if(!a.running&&!s.started){
   say('PREP','B is cued. Turn BASS B down, then tap PLAY on A.',values[1][4]>15?keymap.lowB():left,0)
   return
  }
  s.started=true
  if(s.demo){
   xf.value=range(s.curves.xf,t,0)
   for(const [i,id] of ['A','B'].entries()){
    const v=Math.round(range(s.curves['low'+id],t,50))
    if(values[i][4]!==v)dialOf('BASS '+id).setValue(v)
   }
   write(button(1,1),t<-s.right?'PLAY':'PAUSE')
   button(1,1).classList.toggle('on',t>=-s.right)
  }
  const gain=d=>d.running?Math.min(1,d.fade.gain.value*d.volume.gain.value*d.trim.gain.value/.8):0
  const ga=gain(a),gb=gain(b)
  const voiceOn=(d,h)=>d.position()>=h.start&&d.position()<h.end
  const va=voiceOn(a,s.h)?ga:0,vb=voiceOn(b,s.k)?gb:0
  s.heardA+=va*dt;s.heardB+=vb*dt
  if(va>.18&&vb>.18)s.overlap+=dt
  if(t>=-5&&t<3){
   s.window+=dt
   const diff=u-t
   if(a.running&&b.running&&Math.abs(diff-Math.round(diff))<.13&&Math.abs(a.bpm-b.bpm)<.2)s.lock+=dt
   if(b.running&&(s.entry===null||t<0))s.entry=diff
   const low=[ga,gb].map((v,j)=>v*Math.pow(10,(values[j][4]-50)*.3/20))
   if(Math.max(...low)>.43&&Math.min(...low)<.34&&Math.max(...low)<1.6)s.eq+=dt
  }
  if(x>=.68&&s.edge===null)s.edge=t
  if(!s.demo){
   const response=Math.min(1,s.heardA/2)*.32+Math.min(1,s.heardB)*.38+Math.min(1,s.lock/(6*unit))*.30
   const crowd=Math.round(100*Math.max(0,response-s.overlap*.6))
   write($('#venue'),'FLOOR '+crowd+'%')
  }
  if(t>=0&&s.end===null)s.end=now+12*unit
  if(s.end!==null&&now>=s.end){replyResult(s);return}
  if(!a.running&&s.end===null){say('PAUSED','Tap PLAY on A to carry on, or Retry.',left,0);return}
  countBars((t+s.left+3200)%32)
  let msg,el
  if(t<-s.right-.5){msg=s.demo?'I’ve cut B’s bass. I’ll start B on bar 6.':'Tap SYNC B on bar 6. Get ready in '+Math.ceil(-t-s.right)+' beats.';el=right}
  else if(!b.running||s.demo&&t<-s.right){msg='Tap SYNC B now to start the reply record.';el=right}
  else if(t<-3){msg='Bring the slider towards the middle. Listen for “Heads, we go home”.';el=xf}
  else if(t<0){msg='“Tails…” Swap the bass and move right.';el=values[0][4]>22?keymap.lowA():xf}
  else{msg='Let B take over. Can you hear the answer?';el=values[1][4]<40?keymap.lowB():xf}
  const live=Math.min(100,Math.round(100*s.lock/(s.window||1)))
  say(t<0?'CALL':s.demo?'REPLY':'LOCK '+live+'%',msg,el,(t+s.left)/s.left)
 }
