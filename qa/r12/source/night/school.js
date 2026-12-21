// Time is measured in beats. Each cue defines the mix state at that beat,
// so stepping backward or replaying a passage restores its complete sound.
function createSchool(){
 // Each guided passage starts on an absolute beat. The audio clock and both
 // sources stay parked during reading, even if the UI thread is throttled.
 let slow=true,autoHold=false,drawn=false
 const lessonBus=ctx.createGain()
 master.disconnect();master.connect(lessonBus);lessonBus.connect(outputGate)
 function output(v){
  const g=lessonBus.gain
  g.cancelScheduledValues(0);g.setValueAtTime(v,ctx.currentTime)
 }
 const titleA=a.original.name||a.original.title,titleB=b.original.name||b.original.title
 const startB=b.original.bpm
 const speedMove=Math.abs(startB-174)<.05?'B already matches A at 174.':(startB>174?'Slow':'Speed')+' B '+(startB>174?'down':'up')+' from '+Number(startB.toFixed(1))+' to 174.'
 const full=[
  [0,'play','I’ll start '+titleA+'. Follow the bass. That’s the tune we’re leaving.'],
  [8,'tempo','BPM means beats per minute. '+speedMove+' Now both tunes keep the same pace.'],
  [16,'sync','SYNC starts B in time with A. The slider is still on the left, so only A reaches us.'],
  [24,'lowB','EQ lets me turn down just the deep notes. I’ll cut B’s bass so two basslines don’t clash.'],
  [32,'mix','This slider is the crossfader. In the middle we hear both tunes. Listen for B’s extra drums.'],
  [40,'lowA','Bass swap. I turn A’s bass down as B’s comes up. Hear '+titleB+' take over?'],
  [48,'lowB','That rumble is B now. A’s drums are still there. Count four beats per bar.'],
  [56,'mix','A phrase is a musical sentence. Here it lasts 8 bars. We’re on bar 7. I’ll finish on the next 1.'],
  [64,'end','There’s the new phrase. Hear the new bass pattern on beat 1? B’s playing alone.']
 ]
 const scenes={
  full:{title:'The changeover',cues:full,origin:32,xf:[[0,0],[32,0],[40,50],[56,50],[64,100]],lowA:[[0,50],[44,50],[48,0]],lowB:[[0,50],[24,50],[29,0],[44,0],[48,50]]},
  timing:{title:'One beat or two?',origin:32,xf:[[0,50]],cues:[
   [0,'sync','B is late. Hear that double crack? Same speed, different positions.'],
   [8,'sync','Now the hits land together. Listen for one firm snare and watch the two lights.']]},
  low:{title:'Make space',origin:32,xf:[[0,50]],lowA:[[0,50],[8,50],[9,0]],cues:[
   [0,'lowA','Both basslines are up. Hear the low notes bunching up underneath the drums?'],
   [8,'lowA','I’ve pulled down A’s bass. Listen for B’s bassline on its own.']]},
  colour:{title:'Inside the sound',origin:32,xf:[[0,0]],lowA:[[0,50],[4,50],[5,0],[11,0],[12,50]],mid:[[0,50],[12,50],[13,0],[19,0],[20,50]],high:[[0,50],[20,50],[21,0],[27,0],[28,50]],filter:[[0,100],[28,100],[32,33],[36,100]],cues:[
   [0,'play','Listen to A at full strength. I’ll turn down one part of its sound at a time.'],
   [4,'lowA','Bass is the weight underneath. Hear the bottom fall out?'],
   [12,'mid','Mids give the tune its bite. Hear it move further away?'],
   [20,'high','Highs are the bright details. Listen to the tiny metallic ticks fade.'],
   [28,'filter','A filter sweeps away the top of the sound. Like closing the booth door.'],
   [36,'play','All the detail is back. Try listening again with your eyes closed.']]},
  phrase:{title:'Where the drop lands',origin:24,xf:[[0,0],[3.8,0],[4,100],[15.99,100],[16,0],[23.8,0],[24,100]],cues:[
   [0,'mix','Listen to the end of the phrase. I’ll cut away too soon, before the drop.'],
   [8,'end','That cut broke the build. Let’s rewind the same eight beats.'],
   [16,'mix','Same build. This time I wait until the first beat of the next group.'],
   [24,'end','There. B lands as the build resolves. That heavy return is the drop.']]}
 }
 // Nonstop plays through the breakdown, lift and return without resuming between moves.
 scenes.show={...scenes.full,origin:0,filter:[[0,87],[14,95],[30,100],[52,100],[64,49]],
  xf:[[0,0],[26,0],[32,28],[40,50],[56,50],[64,100]],
  lowA:[[0,50],[46,50],[48,0]],lowB:[[0,50],[24,50],[26,0],[46,0],[48,50]],
  cues:[titleA+'. Listen for the change in the drums.',speedMove,'Start B under the build.','Leave a gap for the bass.','First drop. A’s bass, both sets of drums.','Two tunes, one low end. Here comes '+titleB+'.','That rumble belongs to B.','Last two bars. Let A fade out.','There’s the new phrase. All B.'].map((v,i)=>[full[i][0],full[i][1],v])}
 const mainMix=()=>track===scenes.full||track===scenes.show
 const keymap={play:()=>button(0,1),tempo:()=>document.querySelectorAll('section input')[1],sync:()=>button(1,3),mix:()=>xf,end:()=>document.querySelectorAll('.disc')[1],lowA:()=>dialOf('BASS A'),lowB:()=>dialOf('BASS B'),mid:()=>dialOf('MID A'),high:()=>dialOf('HIGH A'),filter:()=>dialOf('FILTER A')}
 const dialOf=s=>document.querySelector('[aria-label="'+s+'"]')
 const bpm=174,unit=60/bpm,main=$('main'),foot=$('footer')
 const range=(arr,v,base)=>{
  if(!arr)return base
  let [x,y]=arr[0]
  for(let j=1;j<arr.length;j++){
   const [u,w]=arr[j]
   if(v<u)return y+(w-y)*Math.max(0,(v-x)/(u-x))
   x=u;y=w
  }
  return y
 }
 const voice=document.createElement('div');voice.id='niaVoice'
 voice.innerHTML='<b></b><span></span><aside id="bars" aria-label="Phrase counter"><strong></strong><div>'+('<i></i>'.repeat(8))+'</div></aside><div><i></i></div>';document.body.append(voice)
 const bars=voice.querySelector('#bars'),cells=[...bars.querySelectorAll('i')]
 let previous=-1
 function countBars(beat){
  const n=Math.floor(beat+1e-5)%32
  if(n===previous)return
  previous=n
  const bar=n>>2
  write(bars.firstChild,'BAR '+(bar+1)+'/8  ·  '+(n%4+1))
  cells.forEach((cell,j)=>cell.className=j===bar?'now':j<bar?'past':'')
  bars.classList.toggle('one',n===0)
 }
 let track,index,t0,origin,step,limit,stopped=false,pauseKey,assisted,pass,heldAt,stamp,lastShown,score,runType,launched,proof
 const lanes=[
  [a.fade.gain,'xf',0,x=>Math.cos(x*Math.PI/200)],[b.fade.gain,'xf',0,x=>Math.sin(x*Math.PI/200)],
  [a.nodes[0].gain,'lowA',50,x=>(x-50)*.3],[b.nodes[0].gain,'lowB',50,x=>(x-50)*.3],
  [a.nodes[1].gain,'mid',50,x=>(x-50)*.3],[a.nodes[2].gain,'high',50,x=>(x-50)*.3],
  [a.nodes[3].frequency,'filter',100,filterHz]]
 function clearAutomation(){
  delete document.body.dataset.reading
  for(const [param] of lanes){param.cancelScheduledValues(0);targets.delete(param)}
  automating=false
 }
 const key=(root,text,fn,cls='')=>{
  const el=document.createElement('button');el.className=cls;el.textContent=text;el.onclick=fn;root.append(el);return el
 }
 function say(label,words,target,fraction){
  write(voice.firstChild,label);write(voice.children[1],words)
  voice.lastChild.firstChild.style.transform='scaleX('+Math.max(0,Math.min(1,fraction))+')'
  highlight(target)
 }
 function restoreRecords(){
  if(!handoverActive)return
  handoverActive=false
  delete document.body.dataset.handover
  decks.forEach(d=>d.install(d.original))
 }
 function base(type){
  restoreRecords()
  previous=-1;drawn=false;autoHold=false;output(type==='watch'?0:1)
  write($('#venue'),type==='try'?'YOU':'NIA')
  $('#energy').previousSibling.textContent=type==='try'?' PRACTICE ':' WATCH '
  document.querySelectorAll('.wheel')[1].classList.remove('waiting')
  runType=type;stopped=false;highlight(null);clearAutomation();reset()
  document.body.classList.remove('learning');document.querySelectorAll('.wheel')[1].style.visibility='';main.inert=type==='watch';document.body.dataset.course=type
  box.hidden=true;box.className='';blocked=false;foot.replaceChildren()
  document.querySelectorAll('section').forEach(el=>el.querySelector('button').hidden=true)
  if(type!=='watch'||!slow)ctx.resume()
  launched=false;lastShown=-1
 }
 function menu(title,body,actions){
  restoreRecords();stopLab();runType='menu';output(1);blocked=true;highlight(null);clearAutomation();reset()
  box.hidden=false;box.className='schoolMenu';ctx.resume()
  box.innerHTML='<small>NIA   /   SOUND SCHOOL</small><strong></strong><p></p><nav></nav>'
  box.children[1].textContent=title;box.children[2].textContent=body
  actions.forEach(([t,fn],i)=>key(box.lastChild,t,fn,i?'':'go'))
 }
 function home(){
  menu('One changeover',titleA+' into '+titleB+'. Watch me pauses before each move. Nonstop plays through. New to timing? Count 8 bars.',[
   ['Watch me',()=>{slow=true;play('full')}],['Nonstop',()=>{slow=false;play('show')}],...(a.original.handover&&b.original.handover?[['Call & reply',replyIntro]]:[]),['Do it with me',()=>startTry(true)],['Your turn',()=>startTry(false)],['Count 8 bars',phraseLab],['Compare sounds',compare],['Leave',pauseButton.onclick]])
 }
 function compare(){
  slow=true
  menu('Listen twice','Each example plays through these decks. Listen for the difference when the highlighted control changes.',[
   ['Beat alignment',()=>play('timing')],['Bass clash',()=>play('low')],['EQ & filter',()=>play('colour')],['Count 8 bars',phraseLab],['Phrase timing',()=>play('phrase')],['Hear originals',()=>originals(0)],['Lessons',home]])
 }
 // A real eight-bar build, followed by two bars of the drop. No score or timeout.
 let labSource,labStart,labHit,labTime,closeReference
 // Split one source after its click-safe start. No seeking or second clock when switching paths.
 function originals(i){
  const d=decks[i],track=d.original
  menu(track.title,'At its original speed, '+track.bpm+' BPM. Switch between the file and the deck with all effects off. Same volume, same instant.',[
   ['Original file',()=>select(false)],['Flat deck',()=>select(true)],
   [i?'Hear A':'Hear B',()=>originals(1)],['Restart',()=>originals(i)],['Back',compare]])
  const row=box.querySelector('nav'),direct=ctx.createGain()
  xf.value=i*100;mix()
  d.tempo(track.bpm);d.seek(d.atBeat(32),true,ctx.currentTime+.06)
  direct.gain.value=.8;d.dry.connect(direct);direct.connect(lessonBus)
  function select(flat){
   smooth(d.fade.gain,flat?1:0);smooth(direct.gain,flat?0:.8)
   for(let j=0;j<2;j++){
    row.children[j].classList.toggle('go',Boolean(j)===flat)
    row.children[j].setAttribute('aria-pressed',Boolean(j)===flat)
   }
  }
  select(false)
  closeReference=()=>{smooth(direct.gain,0);setTimeout(()=>direct.disconnect(),95);closeReference=null}
 }
 function stopLab(){
  closeReference?.()
  if(labSource){labSource.stop();labSource.disconnect();labSource=null}
  cancelAnimationFrame(labTime)
 }
 function phraseLab(test=false){
  const ear=test===true||kind==='aircheck'
  const tune=ear?b:a
  menu(ear?'Trust your ears':'Catch the first beat',ear?titleB+'. We’ll hide the last two bars. Keep counting 1, 2, 3, 4 twice. Tap on the next 1 when the bass comes back.':'Four beats make a bar. A group of bars is a phrase. Here it lasts 8 bars, about 11 seconds. Tap on 1 when the bass returns.',[
   ['Hear 8 bars',startLab],['Tap on 1',hit],...(kind==='aircheck'?[['Back outside',pauseButton.onclick]]:[[ear?'Show count':'By ear',()=>phraseLab(!ear)],['Lessons',home]])])
  box.classList.add('countLab')
  const lane=document.createElement('div');lane.className='countLane'
  lane.innerHTML=Array.from({length:8},(_,i)=>'<span>'+(i+1)+'</span>').join('')
  box.lastChild.before(lane)
  const label=document.createElement('output');box.lastChild.before(label)
  label.textContent=ear?'Feel the drums pull back, then listen for the first heavy hit.':'Listen for the drum roll, then the gap.'
  const trigger=box.lastChild.children[1]
  trigger.disabled=true
  trigger.onpointerdown=e=>{e.preventDefault();hit()}
  trigger.onclick=e=>{if(!e.detail)hit()}
  let earlyUntil=0
  function hit(){
   if(!labSource||labHit)return
   const error=(ctx.currentTime-labStart)/unit-32
   if(error<-.8){earlyUntil=Math.min(labStart+31.5*unit,ctx.currentTime+1.2);label.textContent='Early. Wait for all 8 bars, then tap on the next 1.';return}
   labHit=true
   label.textContent=Math.abs(error)<.75?'On the one! That’s a new phrase.':error>0?'Just late. Aim for the first deep note.':'Nearly. Wait for the bass to land.'
  }
  function startLab(){
   stopLab();ctx.resume();labHit=false;earlyUntil=0;trigger.disabled=false
   labStart=ctx.currentTime+.09
   const src=labSource=ctx.createBufferSource()
   src.buffer=tune.original.buffer;src.playbackRate.value=bpm/tune.original.bpm
   const gain=ctx.createGain();gain.gain.value=.8
   src.connect(gain).connect(master)
   gain.gain.setValueAtTime(.8,labStart+unit*39.5);gain.gain.linearRampToValueAtTime(0,labStart+unit*40)
   src.start(labStart,tune.atBeat(0));src.stop(labStart+40*unit)
   function follow(){
    const k=Math.floor((ctx.currentTime-labStart)/unit)
    const bar=Math.floor(k/4)
    if(kind==='aircheck'&&driving&&k===32&&!labHit)trigger.click()
    if(k>=40){if(driving){owner18(false);pilot.hidden=true}trigger.disabled=true;stopLab();return}
    for(let j=0;j<8;j++)lane.children[j].className=ear&&bar>=6&&bar<8?'':j===bar?'now':j<bar?'past':''
    if(!labHit&&ctx.currentTime>=earlyUntil)write(label,ear&&k>=24&&k<32?'Keep counting in your head…':k<0?'Ready':k>=32?'1 · Bass is back. That’s the next phrase.':'Bar '+(bar+1)+' / 8  ·  Beat '+(k%4+1)+'  ·  '+(k<16?'Count along':k<28?'Drums building':'Next 1 brings the bass'))
    labTime=requestAnimationFrame(follow)
   }
   follow()
  }
 }
 function pause(){
  if(autoHold){
   autoHold=false;stopped=false;pauseKey.textContent='Pause'
   delete document.body.dataset.reading
   ctx.resume();return
  }
  stopped=!stopped
  if(runType==='try'||runType==='reply'&&!reply.demo)main.inert=stopped
  if(stopped)ctx.suspend();else ctx.resume()
  pauseKey.textContent=stopped?'Resume':'Pause'
 }
 function play(name,n=0){
  base('watch');track=scenes[name];index=n;step=track.cues[n][0]
  limit=track.cues.at(-1)[0]+8
  origin=track.origin+step
  if(name==='phrase'&&step>=16)origin-=16
  key(foot,'Lessons',home);key(foot,'Previous',()=>play(name,Math.max(0,index-1)))
  key(foot,'Replay',()=>play(name,index));pauseKey=key(foot,'Pause',pause,'go')
  key(foot,'Next',()=>index+1<track.cues.length?play(name,index+1):complete())
  key(foot,'Restart',()=>play(name))
  automating=true
  a.tempo(bpm);b.tempo(bpm)
  t0=ctx.currentTime+(slow?.12:.06)
  const g=lessonBus.gain
  g.setValueAtTime(0,t0);g.linearRampToValueAtTime(1,t0+.008)
  if(slow){
   // End the sound on the cue even on a late animation frame.
   const end=t0+((track.cues[n+1]?.[0]??limit)-step)*unit
   g.setValueAtTime(1,end-.014);g.linearRampToValueAtTime(0,end)
  }
  a.seek(a.atBeat(origin),true,t0,!slow)
  const delay=mainMix()?Math.max(0,16-step):0
  // Select a continuous phrase of bass under the handover for each arrangement.
  const bShift=name==='full'?b.original.guidedShift||0:name==='show'?b.original.showShift||0:0
  const slip=name==='timing'&&step===0?-.38:name==='phrase'&&step<16?8:0
  if(name!=='colour')b.seek(b.atBeat(origin+bShift+delay+slip),true,t0+delay*unit,!slow)
  // Audio ramps are placed on the Web Audio clock ahead of time. UI frames only mirror them.
  for(const [param,k,base,convert] of lanes){
   const curve=track[k]
   param.setValueAtTime(convert(range(curve,step,base)),t0)
   if(curve)for(let j=1;j<curve.length;j++){
    const l=Math.max(step,curve[j-1][0]),r=curve[j][0]
    if(r<=l)continue
    for(let m=1;m<=24;m++){
     const p=l+(r-l)*m/24
     param.linearRampToValueAtTime(convert(range(curve,p,base)),t0+(p-step)*unit)
    }
   }
  }
  if(slow){
   // Never wake a parked source during replay. Publish Continue only after the clock stops.
   stopped=autoHold=true;document.body.dataset.reading='yes'
   const held=pauseKey
   held.disabled=true;held.textContent='…'
   ctx.suspend().then(()=>{
    if(held!==pauseKey||!held.isConnected||!autoHold)return
    held.textContent='Continue';held.disabled=false
   }).catch(()=>{if(ctx.state!=='closed'&&held===pauseKey)home()})
  }
  tickWatch()
 }
 function complete(){
  if(!mainMix())return menu(track.title,'Replay the comparison or bring these sounds into the full changeover.',[
   ['Replay',()=>play(Object.keys(scenes).find(k=>scenes[k]===track))],['Compare sounds',compare],['Lessons',home]])
  menu('One tune into another','Both tunes shared a beat. The bass changed hands. Then B got the room to itself.',[
   ...(kind==='watch'?[['Go home to practise',()=>finish()]]:kind==='firstlook'?[['Start my lesson',finish]]:[]),['Do it with me',()=>startTry(true)],['Your turn',()=>startTry(false)],['Replay mix',()=>play(track===scenes.show?'show':'full')],['Lessons',home],['Leave',pauseButton.onclick]])
 }
 function tickWatch(){
  const time=step+Math.max(0,ctx.currentTime-t0)/unit
  if(time>=limit){complete();return}
  if(slow&&index+1<track.cues.length&&time>=track.cues[index+1][0]){
   play(Object.keys(scenes).find(k=>scenes[k]===track),index+1);return
  }
  while(index+1<track.cues.length&&time>=track.cues[index+1][0])index++
  const [at,k,copy]=track.cues[index]
  if(lastShown!==index){
   lastShown=index
   if(track===scenes.timing&&at===8&&step<8)b.seek(b.atBeat(a.beat()),true)
   if(track===scenes.phrase&&at===16&&step<16){
    const when=ctx.currentTime
    decks.forEach(d=>d.seek(d.atBeat(24+time-16),true,when))
   }
   page(['lowA','lowB','mid','high'].includes(k)||mainMix()&&time>=24)
  }
  if(mainMix()){
   const waiting=time<16||autoHold&&index===2
   const slider=keymap.tempo()
   if(waiting||!launched){
    const v=startB+(174-startB)*Math.max(0,Math.min(1,(time-8)/6))
    slider.value=v;slider.style.setProperty('--pct',(v-160)*4+'%')
    write(slider.nextElementSibling,v.toFixed(1))
    if(autoHold&&index===0){
     write(button(0,1),'PLAY');button(0,1).classList.remove('on')
    }else if(!index){
     write(button(0,1),'PAUSE');button(0,1).classList.add('on')
    }
    write(button(1,1),waiting?'PLAY':'PAUSE');button(1,1).classList.toggle('on',!waiting)
    document.querySelectorAll('.wheel')[1].classList.toggle('waiting',waiting)
    launched=!waiting
   }
  }
  xf.value=range(track.xf,time,0)
  for(const [id,v,i,j] of [['BASS A','lowA',0,4],['BASS B','lowB',1,4],['MID A','mid',0,5],['HIGH A','high',0,6],['FILTER A','filter',0,2]]){
   const el=dialOf(id),val=Math.round(range(track[v],time,j===2?100:50))
   if(el&&values[i][j]!==val)el.setValue(val)
   else values[i][j]=val
  }
  const next=track.cues[index+1]?.[0]??limit
  say((index+1)+' / '+track.cues.length,copy,keymap[k](),(time-at)/(next-at))
  countBars(origin+time-step)
  const pos=(origin+time-step)%32
  write($('#phase'),track===scenes.timing?(index?'TOGETHER':'B LATE'):time<16&&mainMix()?'A SOLO':pos>=28?'NEXT 1':+xf.value>=99?'B SOLO':+xf.value<1?'A SOLO':'A + B')
  align(time>=16||track!==scenes.full)
 }
 // Judge the finger crossing, independent of visual frame rate.
 let landing=null
 xf.addEventListener('input',()=>{
  if(runType!=='try'||stopped)return
  if(+xf.value<89)landing=null
  else if(pass===4&&proof&&landing===null)landing=a.beat()
 })
 function startTry(withHelp){
  landing=null
  base('try');assisted=withHelp;pass=0;heldAt=null;stamp=0;score=0;proof=false
  a.tempo(174);b.tempo(startB);a.seek(a.atBeat(32),true);b.seek(b.atBeat(32),false)
  key(foot,'Lessons',home);key(foot,'Watch me',()=>{slow=true;play('full')})
  const toggle=key(foot,withHelp?'Your turn':'Hints',()=>{
   assisted=!assisted
   toggle.textContent=assisted?'Your turn':'Hints'
   document.body.classList.toggle('learning',assisted)
  })
  pauseKey=key(foot,'Pause',pause,'go')
  key(foot,'Retry',()=>startTry(assisted))
  document.body.classList.toggle('learning',assisted)
 }
 function tickTry(){
  const d=b.beat()-a.beat(),gap=Math.abs(d-32*Math.round(d/32)),mid=+xf.value>=36&&+xf.value<=64
  const ok=gap<.12&&Math.abs(a.bpm-b.bpm)<.16&&a.running&&b.running
  const eq=$('#eq').classList.contains('on')
  const pos=((a.beat()%32)+32)%32
  countBars(pos)
  align(true)
  const tell=(msg,el,v=pass/5)=>say(assisted?'WITH NIA':'SOLO',assisted?msg:'Match the beats. Blend, swap bass and finish on B at the next phrase.',assisted?el:null,v)
  if(!ok||!mid)heldAt=null
  if(!a.running)return tell('Start A again so the music keeps going.',keymap.play())
  if(!ok)return tell('Tap SYNC on B. It starts B at the same speed and beat as A.',keymap.sync())
  if(!values.every(v=>v[0]>25))return tell('Open LEVELS and turn up both VOL dials to hear the tunes.',eq?$('#page'):dialOf('VOL '+(values[0][0]<=25?'A':'B')))
  if(!pass)pass=1
  if(pass===1){
   if(!eq)return tell('EQ changes one part of the sound. Open it to find the bass dials.',$('#eq'))
   if(values[1][4]>18)return tell('Drag BASS B down below −9. We want B’s drums without its bass.',keymap.lowB())
   pass=2
  }
  if(pass===2){
   if(values[1][4]>18){pass=1;return}
   if(mid&&heldAt===null)heldAt=ctx.currentTime
   const v=heldAt===null?0:(ctx.currentTime-heldAt)/(4*unit)
   if(v<1)return tell('Slide the crossfader halfway for four beats. That’s one bar. Hear B’s drums?',xf,v)
   pass=3
  }
  if(pass===3){
   if(!mid)return tell('Back to the middle. Keep both tunes audible while you swap.',xf)
   if(!eq)return tell('Open EQ to swap the two basslines.',$('#eq'))
   if(values[0][4]>18)return tell('Drag BASS A down below −9. Hear the low notes disappear?',keymap.lowA())
   if(values[1][4]>56)return tell('B is boosted. Double-tap BASS B to reset it to 0.',keymap.lowB())
   if(values[1][4]<44)return tell('Swipe BASS B up to 0. It stops there. Hear the new rumble?',keymap.lowB())
   pass=4;proof=true
  }
  if(values[0][4]>18||Math.abs(values[1][4]-50)>6){pass=3;return}
  if(mid)proof=true
  if(+xf.value>=89&&proof){
   proof=false
   const at=landing??a.beat()
   landing=null
   const miss=Math.abs(at-32*Math.round(at/32))
   if(miss<(assisted?3.3:1.6)){
    const mark=assess(miss,stamp,false)
    proof=false;pass=5;runType='listening';pauseKey.disabled=true
    highlight(null);say('B SOLO','Listen to the new tune playing by itself.',null,1)
    main.inert=true
    const releaseAt=ctx.currentTime+1.5
    conclusion=()=>{if(ctx.currentTime<releaseAt)return
    if(a.original.room==='school')parent.award14('school',mark)
    menu('You made the change',mark+' / 3 for timing · '+(stamp?'You recovered the mix.':'First try.')+' You left B playing on its own.',[
     ...(kind==='watch'?[['Go home to practise',finish]]:kind==='firstlook'?[['Start my lesson',finish]]:[]),['Your turn',()=>startTry(false)],['Watch me',()=>{slow=true;play('full')}],['Lessons',home],['Leave',pauseButton.onclick]])}
    return
   }
   stamp++
  }
  if(!proof)return say('RETRY','Back to halfway. Wait for the next full line, then slide right.',xf,0)
  say(assisted?'WITH NIA':'SOLO',assisted?'Slide right as the line fills. Next bar 1 in '+((32-pos)*unit).toFixed(1)+' s.':'Land on B at the next phrase.',assisted?xf:null,pos/32)
 }
 /* HANDOVER */
 let conclusion
 function update(){
  if(stopped){
   if(runType==='watch'&&autoHold)tickWatch()
   return
  }
  if(runType==='reply')tickReply()
  if(runType==='watch')tickWatch()
  if(runType==='try')tickTry()
  if(runType==='listening')conclusion()
 }
 if(kind==='reply')replyIntro()
 else if(kind==='firstlook')menu('Watch before you try','Hear my set in Nonstop. Or pick Watch me and I’ll pause before each move. You decide when to continue.',[['Nonstop',()=>{slow=false;play('show')}],['Watch me',()=>{slow=true;play('full')}],['Start my lesson',finish]])
 else if(kind==='watch')menu('Stand beside me','I’ve got the set. Just listen. Read each move, then tap Continue. You can try it at home tomorrow.',[['Watch me',()=>{slow=true;play('full')}],['Nonstop',()=>{slow=false;play('show')}],['Leave',pauseButton.onclick]])
 else if(kind==='assist'||kind==='solo')home()
 else if(kind==='aircheck')phraseLab(true)
 else if(kind==='compare')compare()
 else home()
 // Refresh the frozen controls once per cue, then leave the canvases alone.
 update.skipDraw=()=>{
  if(!stopped||ctx.state!=='suspended'){drawn=false;return false}
  if(drawn)return true
  drawn=true;return false
 }
 window.addEventListener('resize',()=>{drawn=false})
 update.beginManual=()=>startTry(kind==='assist')
 update.simulate=()=>{if(kind==='aircheck'){box.querySelector('nav button').click();return}if(kind==='reply'||box.querySelector('strong')?.textContent==='Heads or tails?'){replyPilot=true;replyStart(false)}else startTry(true)}
 return update
}
function assess(distance,misses,expert){
 return Math.max(1,3-misses-(distance>(expert?.28:.55)?1:0))
}
const school=['reply','school','firstlook','watch','assist','solo','compare','aircheck'].includes(kind)?createSchool():null
