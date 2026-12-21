// A shot list uses stable line identifiers. Actual recording lengths and cues drive
// the clock, so a change of performer never needs a new animation timeline.
const speech11=DIALOGUE_DATA
const unpack11=new Map()
let film=null,subs11=true
function decodedLine(name,take=speech11[name]){
 if(!unpack11.has(name)){
  const bytes=Uint8Array.from(atob(take.audio),c=>c.charCodeAt(0))
  unpack11.set(name,ac.decodeAudioData(bytes.buffer).catch(()=>null))
 }
 return unpack11.get(name)
}
const tags11={bed:'Friday · 18:42',exit:'One last check',street:'Rewind · 20:46',answer:'The first slot'}
function film11(kind,lines,done,{outside=false,leadIn=.52,original=false,legacy16=false}={}){
 const previous=film
 if(outside){
  district.reset();previous?.dispose()
  $('.district').classList.add('inScene')
 }else{clear();mode='film';hero.hidden=true}
 stopRail();sound()
 const el=document.createElement('section')
 el.className='film11'+(outside?' street':'')
 el.innerHTML=(outside?'':'<canvas></canvas>')+'<header><b>'+tags11[kind]+'</b></header><output aria-live="polite"></output><nav></nav>'
 panel.append(el)
 const head=el.querySelector('header'),caption=el.querySelector('output'),choices=el.lastChild,ctx=el.querySelector('canvas')?.getContext('2d')
 const list=lines.map(key=>{const code=key+(speech11[key+dj]?dj:3);const clip=speech11[code],alt=!original&&clip.directed
  return {key,code,...clip,...alt,cache:alt?code+'-15':code}})
 const scene=film={original,legacy16,kind,t:0,exit:kind==='exit',outside,shot:0,amount:previous?.outside?previous.amount:0,pose,dispose,paused:false,over:false,limit:0,freeze,release,choice,render}
 const cc=btn(head,subs11?'CC on':'CC off',()=>{subs11=!subs11;cc.textContent=subs11?'CC on':'CC off';sync()})
 const pause=btn(head,'Pause',()=>freeze(!scene.paused))
 const replay=btn(head,'Replay',start)
 const skip=btn(head,'Skip',finish)
 let playing=[],timer=0,base=0,ready=false,lastLine,ending=0,followUp
 const gain=ac.createGain();gain.gain.value=.91;gain.connect(ac.destination)
 function mute(){
  for(const node of playing){try{node.stop()}catch{}node.disconnect()}
  playing=[]
 }
 function dispose(){
  cancelAnimationFrame(timer);mute();gain.disconnect();el.remove()
  if(outside)$('.district')?.classList.remove('inScene')
  if(film===scene)film=null
 }
 function run(){
  mute();base=ac.currentTime-scene.t
  if(!ready||scene.over||scene.paused||document.hidden||labPanel?.hidden===false)return
  for(const row of list){
   if(!row.buffer||row.end<=scene.t)continue
   const src=ac.createBufferSource();src.buffer=row.buffer;src.connect(gain)
   src.start(Math.max(ac.currentTime,base+row.start),Math.max(0,scene.t-row.start));playing.push(src)
  }
  if(scene.music&&!muted&&!outside){
   const src=ac.createBufferSource(),eq=ac.createBiquadFilter(),v=ac.createGain()
   src.buffer=scene.music;src.loop=true;eq.type='lowpass';eq.frequency.value=outside?485:850;v.gain.value=outside?.11:.047
   src.connect(eq).connect(v).connect(gain);src.start(0,scene.t%src.buffer.duration);playing.push(src)
  }
 }
 function freeze(value){
  if(scene.over)return
  scene.paused=value;pause.textContent=value?'Resume':'Pause';run()
 }
 function start(){
  if(ending)return
  scene.over=false;scene.t=0;scene.paused=false;scene.shot=0;scene.chimed=false;scene.row=null
  choices.replaceChildren();skip.hidden=pause.hidden=false;pause.textContent='Pause'
  lastLine=null;caption.replaceChildren();run()
 }
 function choice(prompt,actions){
  choices.replaceChildren()
  const msg=document.createElement('p');msg.textContent=prompt;choices.append(msg)
  for(const [text,fn,cls] of actions)btn(choices,text,fn,cls)
 }
 function release(fn){
  if(ending)return
  if(!outside||reduce){dispose();fn();return}
  ending=ac.currentTime||.001;followUp=fn;choices.replaceChildren();head.hidden=true;replay.disabled=true
 }
 function finish(){
  if(scene.over||ending)return
  scene.over=true;scene.paused=false;mute();skip.hidden=pause.hidden=true;scene.t=scene.limit||20;caption.replaceChildren()
  if(outside)scene.amount=1
  if(kind==='bed')save.opened11=true
  remember(tags11[kind],list.map(row=>[row.actor,row.line]))
  done(scene)
 }
 function pose(id){
  if(outside&&!original)return direction15(id)
  const row=scene.row,active=row&&row.actor===id&&!scene.over
  const p=active?clamp((scene.t-row.start)/(row.end-row.start),0,1):0
  const u=active?Math.sin(p*Math.PI):0
  let mouth='X'
  if(active&&row.buffer){
   const ms=(scene.t-row.start)*100
   for(const cue of row.cues){if(cue[0]>ms)break;mouth=cue[1]}
  }
  const act=active?row.key:''
  const emph=['bad','lap','hello','bed3','keys'].includes(act)
  return {mouth,nod:active?u*(Math.sin(p*9)*.052+(emph?-.09:.02)):.026*Math.sin(scene.t*2+id),gesture:['track','bed3','keys','lap','early','slot','watch','drop','blend'].includes(act)?u*u:0,emotion:emph?u:0}
 }
 function direction15(id){
  const row=list[scene.shot],now=scene.t
  if(!row||!ready||scene.over)return {nod:0}
  const dt=now-row.start,dur=row.end-row.start,p=clamp(dt/dur,0,1)
  const active=row.actor===id
  // Smooth attack, hold, and recovery. Let the listener respond before the line ends.
  const beat=(at,width)=>phase11(dt,at*dur-width,at*dur)*(1-phase11(dt,at*dur,at*dur+width*1.65))
  const focus=beat(.62,Math.min(.46,dur*.32))
  if(!active){
   const amused=['early','track','lap'].includes(row.key)
   const anxious=row.key==='barber'
   const response=beat(anxious?.81:.88,Math.min(.38,dur*.28))
   return {nod:(anxious?-.085:amused?.05:.034)*response,lean:(anxious?.035:.013)*response,
    emotion:(anxious?.96:amused?.52:.28)*response,smile:amused?response:0,
    blink:amused&&p>.69&&p<.69+.095/dur&&dt<dur}
  }
  const cue=dt*100,shapes={A:0,B:1.7,C:3.2,D:5.1,E:3.5,F:2.6,G:1,H:2.6,X:0}
  let mouth='X',jaw=0
  if(row.buffer&&dt>=0&&dt<dur){
   for(const [at,value] of row.cues){
    if(cue<at)break
    mouth=value;jaw=lerp11(jaw,shapes[value]||0,phase11(cue,at,at+4))
   }
   jaw*=Math.min(1,(dur-dt)*18)
  }
  const act=row.key,point=beat(({lap:.15,hello:.5,early:.31,heard:.67,barber:.39,bad:.63,track:.81,slot:.61})[act]??.46,.24)
  const gesture=({early:.46,lap:.36,track:.56,slot:.58,watch:.48,blend:.52,drop:.54})[act]||0
  const talk=phase11(dt,0,.14)*(1-phase11(dt,dur-.14,dur+.12))
  return {mouth,jaw,blink:false,smile:['hello','lap','track'].includes(act)?focus:0,
   nod:((act==='bad'||act==='heard'?-.071:.047)*point-.022*focus)*talk,
   emotion:point*(act==='bad'?1:.61),lean:focus*(act==='early'?-.028:.023),
   gesture:gesture*(.8*point+.32*focus)*talk}
 }
 function sync(){
  const row=scene.row
  caption.replaceChildren()
  if(row&&!scene.over&&(subs11||!row.buffer)){
   let name=document.createElement('b');name.textContent=names[row.actor]
   caption.append(name,row.line)
  }
 }
 let lastStamp=-1
 function render(stamp){
  if(film!==scene)return
  timer=requestAnimationFrame(render)
  if(document.hidden||labPanel?.hidden===false||scene.paused||stamp-lastStamp<(low?32:14))return
  lastStamp=stamp
  if(ready&&!scene.over)scene.t=Math.max(0,ac.currentTime-base)
  if(outside){
   if(ending){
    scene.amount=1-phase11(ac.currentTime-ending,0,.72)
    if(scene.amount<=0){dispose();followUp();return}
   }else if(!previous&&!scene.over)scene.amount=reduce?1:phase11(scene.t,0,1.18)
  }
  const row=list.find(r=>scene.t>=r.start&&scene.t<r.end)
  if(row!==lastLine){
   lastLine=scene.row=row
   if(row)scene.shot=list.indexOf(row)
   sync()
  }
  if(ctx){
   // Map the actual recording boundaries onto the animation beats. The
   // character still reaches the desk when a replacement take runs long.
   const track=scene.exit?[.33,2.88,7.4,11.38]:[1.04,4.87,9.28,12.28,16.4]
   const n=list.filter(v=>v.start<=scene.t).length
   const from=n?list[n-1].start:0,until=list[n]?.start??scene.limit
   scene.motion=scene.over?track.at(-1):!ready?0:lerp11(n?track[n-1]:0,track[n],clamp((scene.t-from)/Math.max(.01,until-from),0,1))
   if(!scene.over&&!scene.chimed&&scene.motion>6.56){
    scene.chimed=true
    if(scene.exit){note(440,.065,.028);note(774,.045,.02,ac.currentTime+.065)}
    else {note(349,.24,.048);note(523,.29,.031,ac.currentTime+.12)}
   }
   const w=stage.clientWidth,h=stage.clientHeight
   const k=Math.min(1.7,devicePixelRatio,1440/w),ww=Math.round(w*k),hh=Math.round(h*k)
   if(ctx.canvas.width!==ww||ctx.canvas.height!==hh){ctx.canvas.width=ww;ctx.canvas.height=hh}
   ctx.setTransform(hh/460,0,0,hh/460,0,0)
   bedroomFrame(ctx,ww*460/hh,460,scene)
   if(row?.actor===3){
    const W=ww*460/hh
    ctx.fillStyle='#061521e8';ctx.beginPath();ctx.roundRect(W*.11,123,128,55,9);ctx.fill()
    ctx.fillStyle='#9cf1ee';ctx.font='bold 11px monospace';ctx.fillText('NIA  /  VOICE NOTE',W*.11+11,142)
    for(let i=0;i<27;i++){let size=3+Math.abs(Math.sin(i*.72+scene.t*8)*14);ctx.fillRect(W*.11+11+i*4,160-size*.5,2,size)}
   }
  }
  if(ready&&!scene.over&&scene.t>=scene.limit)finish()
 }
 Promise.all([...list.map(r=>decodedLine(r.cache,r)),decodedLine('shop')]).then(buffers=>{
  if(film!==scene)return
  let t=leadIn
  for(let i=0;i<list.length;i++){
   const r=list[i],live=sandbox&&auditions.get(r.code)
   if(live)r.cues=live.cues
   r.buffer=live?.buffer||buffers[i];r.start=t;r.end=t+(r.buffer?.duration||r.duration);const next=list[i+1]?.key
   // Leave the punchline room. AJ's anxious question comes in on Nia's tail.
   const gaps={early:.075,lap:.052,tea:.29,flyer:.22,paid:.25,bill:.24,heard:.49,barber:.21,bad:.025,track:.27,slot:.57}
   t=r.end+(outside&&!original?(gaps[next]??.32):(r.key==='bad'?.13:.36))
  }
  scene.music=buffers.at(-1);scene.limit=t+.16;ready=true;run()
 })
 timer=requestAnimationFrame(render)
 return scene
}
function bedFilm(legacy16=false){
 legacy16=legacy16===true
 setPlace(0,.19)
 film11('bed',['bed1','bed2','bed3','teach'],s=>s.choice('Ready to try the decks?',[
  ['Start lesson',()=>openDeck('lesson'),'primary'],['Watch first',()=>openDeck('firstlook')],['Explore room',()=>{hero.hidden=false;world()}]
 ]),{leadIn:1.04,legacy16})
}
function exitFilm(){
 film11('exit',['send','reply','keys'],s=>{s.dispose();save.usb=true;checkpoint(2);setPlace(1,.17);street()},{leadIn:.33})
}
function meetFilm(original=false,legacy16=original){
 if(!district)return
 const clips=['hello','early','lap']
 if(save.drink)clips.push('tea')
 if(save.vinyl)clips.push('flyer')
 if(save.credit===3)clips.push(save.byline==='air'?'paid':'bill')
 clips.push('heard','barber','bad','track','slot')
 film11('street',clips,s=>s.choice('Ten minutes at the Cellar. What do you fancy?',[
  ['Watch Nia',()=>answerFilm('watch'),'primary'],['Give them space',()=>answerFilm('blend')],['Go for the drop',()=>answerFilm('drop')],['Walk away',()=>s.release(()=>district?.unlock())]
 ]),{outside:true,leadIn:1.22,original,legacy16})
}
function answerFilm(answer){
 film11('answer',[answer],s=>s.release(()=>{
  save.observe=answer==='watch';save.pact=answer!=='drop';checkpoint(3)
  district?.unlock()
 }),{outside:true,leadIn:.14})
}
function toClub(){
 checkpoint(4);setPlace(2,.19)
 if(save.observe)startNight()
 else lines([[3,'I’ll stay beside you. Want to watch first? Come find me before you start.'],[dj,'I can see the sticker I put on the barrier. It’s facing the other way.']],world)
}
