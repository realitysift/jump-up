const $=q=>document.querySelector(q), stage=$('#stage'),room=$('#room'),ui=$('#interface'),dialog=$('#dialog'),panel=$('#panel'),hero=$('#hero'),nia=$('#nia'),pins=$('#pins'),booth=$('#booth')
const names=['AJ','Ortizem','Voltrix','Nia'], styles=['Jump-up','Liquid','Dancefloor']
const key='jump-up-first-night-03',initial=()=>({dj:0,step:0,vinyl:false,drink:false,pact:false,best:0})
let save,storage=true
// One writer for the career, crate and manual slots. Guest visits remain per tab.
const career15=(()=>{
 const keys=[key,key+'-crate14',key+'-slot1',key+'-slot2',key+'-slot3']
 const seen=new Map()
 let state='Checking story saves…',generation=0,release,notice,locks
 function report(next){
  state=next
  if(!next){notice?.remove();notice=null;return}
  if(!notice){
   notice=document.createElement('div')
   notice.setAttribute('role','status')
   notice.style.cssText='position:absolute;left:50%;bottom:1cqh;translate:-50% 0;z-index:100;pointer-events:none;max-width:90%;width:max-content;padding:5px 10px;border-radius:8px;background:#17111bf5;color:#ffcf93;font-size:clamp(11px,3cqh,16px);text-align:center'
   stage.append(notice)
  }
  notice.textContent=next
 }
 const changed='Save changed elsewhere. Reload to continue.'
 const busy='Story open in another tab. Close it and reload here.'
 const unavailable='Save unavailable. Keep this tab open.'
 function current(){
  try{
   for(const [k,raw] of seen)if(localStorage.getItem(k)!==raw){report(changed);return false}
   return true
  }catch{report(unavailable);return false}
 }
 function ready(){return !state&&current()}
 function acquire(){
  const ticket=++generation
  state='Checking story saves…'
  try{
   locks=window.navigator?.locks
   if(!locks?.request){state='';return}
   locks.request(key+'-writer',{mode:'exclusive',ifAvailable:true},lock=>{
    if(ticket!==generation)return
    if(!lock){report(busy);return}
    if(!current())return
    report('')
    return new Promise(resolve=>{release=resolve})
   }).catch(()=>{if(ticket===generation)report(unavailable)})
  }catch{report(unavailable)}
 }
 try{for(const k of keys)seen.set(k,localStorage.getItem(k))}
 catch{storage=false;report(unavailable)}
 if(storage){
  acquire()
  if(locks?.request){
   window.addEventListener('pagehide',()=>{
    generation++;state='Return to this tab to save.';release?.();release=null
   })
   window.addEventListener('pageshow',e=>{if(e.persisted)acquire()})
  }
  window.addEventListener('storage',e=>{
   if(e.key===null||seen.has(e.key))current()
  })
 }
 return {
  initial:k=>seen.get(k)??null,
  temporary:()=>state===unavailable,
  ready,
  message:()=>state||(!storage?unavailable:locks?.request?'Progress saves on this device.':'Use one tab only. This browser cannot lock saves.'),
  write(k,v){
   if(!seen.has(k)||!ready())return false
   try{
    const raw=JSON.stringify(v)
    localStorage.setItem(k,raw)
    if(localStorage.getItem(k)!==raw){report(changed);return false}
    seen.set(k,raw)
    return true
   }catch{storage=false;report(unavailable);return false}
  }
 }
})()
try{save=JSON.parse(career15.initial(key))}catch{storage=false}
if(!save||!Number.isInteger(save.step)||save.step<0||save.step>11||!names[save.dj])save=null
let actorWidth=0,lead=0
let dj=save?.dj??0,place=0,mode='title',x=.32,y=.88,face=1,walk=null,focus=.5,zoom=1,pan=.5,scale=1,sceneWidth=0,screenWidth=0,ratio=1,stamp=0,low=false,muted=false
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
function checkpoint(step=save.step){save.step=step;if(sandbox||visitSession)return;save.collection=structuredClone(library14);write14(key,save)}
function person(node,n){
 node.style.setProperty('--slot',n*100/3+'%')
 node.innerHTML='<div class="puppet"><div class="limb left"></div><div class="limb right"></div><div class="limb top"></div></div>'
}
function portrait(n){return '<div class="crop"><div class="art" style="--slot:'+n*100/3+'%"></div></div>'}
person(nia,3)
function btn(parent,label,fn,cls=''){
 const e=document.createElement('button');e.textContent=label;e.className=cls;e.onclick=fn;parent.append(e);return e
}
function buttons(parent,...actions){const row=document.createElement('div');row.className='row';parent.append(row);for(const a of actions)btn(row,...a);return row}
function fade(){if(!reduce)$('#curtain').animate([{opacity:1},{opacity:0}],{duration:480})}
let ac,master,rain,train,bus,timer=0
function sound(){
 if(!ac){
  ac=new AudioContext();master=ac.createGain();master.gain.value=0;master.connect(ac.destination)
  const buf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
  const data=buf.getChannelData(0)
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  const src=ac.createBufferSource();src.buffer=buf;src.loop=true
  rain=ac.createGain();rain.gain.value=0;train=ac.createBiquadFilter();train.frequency.value=1200
  src.connect(train).connect(rain).connect(master);src.start()
  timer=setInterval(ambience,100)
 }
 ac.resume();volume()
}
function volume(){if(!ac)return
 const t=ac.currentTime
 master.gain.setTargetAtTime(muted||mode==='deck'?0:.54,t,.06)
 rain.gain.setTargetAtTime([.031,.109,.013,.012,.007,.023][place],t,.15)
}
let nextBeat=0,beat=0
function note(f,d,g,when=ac.currentTime,end=f){
 const o=ac.createOscillator(),v=ac.createGain()
 o.frequency.setValueAtTime(f,when);o.frequency.exponentialRampToValueAtTime(end,when+d)
 v.gain.setValueAtTime(.0001,when);v.gain.exponentialRampToValueAtTime(g,when+.009);v.gain.exponentialRampToValueAtTime(.0001,when+d)
 o.connect(v).connect(master);o.start(when);o.stop(when+d+.01)
}
// The same four notes as the glass figure on both pressings. Keep the menu quiet.
function signature(octave=1){
 if(!ac||muted||mode==='deck')return
 const start=ac.currentTime+.025
 ;[0,3,-2,0].forEach((semitones,i)=>{
  const f=349.228*octave*2**(semitones/12)
  const t=start+[0,.75,1.5,2.5][i]*60/174
  note(f,i===3?1.56:1.06,.112,t)
  note(f*2.005,.54,.037,t)
  note(f*.5,1.26,.056,t)
 })
}
function ambience(){
 if(mode==='film'||mode==='district'||panel.querySelector('.timingRoom')||mode==='deck'||mode==='sampling'||mode==='sleeve'||railPlayer||document.hidden||muted)return
 let now=ac.currentTime
 if(nextBeat<now)nextBeat=now+.02
 while(nextBeat<now+.17){
  const k=beat%16
  if((place===2||place===4)&&k%4===0&&!reduce&&!low)room.querySelector('.light').animate([{opacity:1},{opacity:.2}],{duration:320})
  if(place>0){
   if(k===0||k===10)note(135,.23,place===2?.37:.16,nextBeat,45)
   if(k===4||k===12)note(280,.125,.11,nextBeat,109)
   if(k%4===0)note([55,55,49,65.4][Math.floor(beat/16)%4],.38,.13,nextBeat)
  }else if(k===0){const f=[174.614,130.813,138.591,155.563][Math.floor(beat/16)%4];note(f,2.4,.046,nextBeat);note(f*1.5,2,.022,nextBeat+.18)}
  nextBeat+=60/174/4;beat++
 }
}
function setPlace(n,at,depth=.89){
 place=n;x=at;y=depth;face=1;walk=null;resetMotion()
 room.dataset.extra=String(n>2);room.dataset.place=n;room.style.backgroundPosition='50% '+50*(n%3)+'%';room.classList.remove('awake')
 person(nia,3);person(hero,dj);hero.classList.remove('walk');hero.hidden=false;nia.hidden=n===0
 nia.style.left=n===1?'64%':'31%';nia.style.top='87%'
 focus=pan=at;scale=zoom=1;volume();fade();position()
}
function position(){
 hero.style.left=x*100+'%';hero.style.top=y*100+'%'
 hero.style.transform='translate(-50%,-100%) scale('+(1+(y-.89)*1.6)+')'
 const body=hero.firstChild
 if(body.facing&&body.facing!==face&&!reduce){
  body.turn?.cancel()
  // A turn has weight. Never tween the whole body through zero width.
  body.turn=body.animate([{transform:'scaleX('+(-face)+')'},{transform:'scaleX('+(-face*.84)+')',offset:.46},
   {transform:'scaleX('+(face*.84)+')',offset:.47},{transform:'scaleX('+face+')'}],{duration:146,easing:'ease-in-out'})
 }
 body.facing=face;body.style.transform='scaleX('+face+')'
}
function size(){screenWidth=stage.clientWidth;sceneWidth=room.clientWidth;ratio=room.clientHeight/sceneWidth;actorWidth=hero.offsetHeight/sceneWidth/1024||.55*ratio/1024}
new ResizeObserver(size).observe(stage);size()
const rainCanvas=$('#atmos'),g=rainCanvas.getContext('2d')
rainCanvas.width=850;rainCanvas.height=425
function weather(t){
 g.clearRect(0,0,850,425);g.save()
 if(place===0)cityGlass(t)
 if(place<2){
  g.strokeStyle='#b8e3ff52';g.beginPath()
  for(let i=0;i<135;i++){let px=(i*349)%850,py=(i*73+t*(.26+i%5*.03))%445;g.moveTo(px,py);g.lineTo(px-2,py+10)}
  g.stroke()
 }else{
  g.fillStyle='#ffcb9277'
  for(let i=0;i<38;i++)g.fillRect((i*97+18*Math.sin(t/1300+i))%850,(i*39+t*.008)%425,2,2)
 }
 g.restore()
}
let lastFX=-500,slow=0
function tick(t){
 requestAnimationFrame(tick)
 const dt=Math.min(.06,(t-stamp)/1000);stamp=t
 if(mode==='film'||mode==='deck'||mode==='district'||document.hidden||labPanel?.hidden===false)return
 if(mode==='world'&&panel.childElementCount)return
 if(dt>.029)slow++;else slow=Math.max(0,slow-1)
 if(slow>30)low=true
 const px=x,py=y,prior=hero.firstChild;analog(dt)
 if(walk){
  follow(dt)
  if(mode==='world'||mode==='intro'||mode==='approach')focus=x
 }
 const dx=prior===hero.firstChild?x-px:0,dy=prior===hero.firstChild?(y-py)*ratio:0
 stride(dx,dy,dt)
 const targetLead=mode==='world'&&!reduce?clamp(dx/Math.max(dt,.001)*.17,-.058,.058):0
 lead+=(targetLead-lead)*(1-Math.exp(-dt*8))
 if(mode==='title'&&!reduce)focus=.55+.08*Math.sin(t*.00026)
 const smooth=reduce?1:1-Math.exp(-dt*5)
 const targetPin=mode==='world'&&pins.querySelector('.goal')
 const camera=targetPin&&sceneWidth>screenWidth*1.35?(focus+parseFloat(targetPin.style.left)/100)*.5:focus
 pan+=(camera-pan)*smooth;scale+=(zoom-scale)*smooth
 const edge=Math.max(0,(sceneWidth*scale-screenWidth)/2-2)
 let offset=Math.min(edge,Math.max(-edge,(.5-pan-lead)*sceneWidth*scale*.72))
 // On narrow tablets the objective can be a full screen away. Keep the player in shot.
 if(mode==='world'||mode==='approach'){
  const radius=screenWidth*.405,relative=(x-.5)*sceneWidth*scale
  offset=clamp(clamp(offset,-radius-relative,radius-relative),-edge,edge)
 }
 room.style.transform='translate(-50%,-50%) translateX('+offset.toFixed(2)+'px) scale('+scale.toFixed(4)+')'
 if(!reduce&&t-lastFX>(low?100:48)){weather(t);lastFX=t}
}
requestAnimationFrame(tick)
function npcX(){return parseFloat(nia.style.left)/100}
function clear(){
 stopPreview14()
 film?.dispose()
 hush()
 district?.close()
 stopRail()
 resetStick();travel=0
 pins.replaceChildren();ui.replaceChildren();dialog.replaceChildren();dialog.className='';panel.replaceChildren()
 walk=null;hero.classList.remove('walk')
}
function title(){
 endVisit()
 clear();mode='title';setPlace(0,.71,.985);zoom=1.13
 hero.hidden=true;face=-1;position()
 ui.innerHTML='<div class="title"><div class="kicker">London &nbsp; / &nbsp; CPU &nbsp; • &nbsp; 19</div><h1>JUMP <span>UP</span></h1><p>From the bedroom to the booth.</p><div class="row"></div></div>'
 const cover=document.createElement('div')
 cover.className='cover art';cover.style.setProperty('--slot',dj*100/3+'%')
 ui.firstChild.prepend(cover)
 const row=ui.querySelector('.row')
 const careerAction=fn=>()=>{
  if(sandbox||career15.ready())return fn()
  if(career15.temporary())return modal('Saving unavailable','Play in this tab only? Progress may be lost when you leave.',
   ['Back',()=>panel.replaceChildren()],['Play without saving',()=>{panel.replaceChildren();fn()}])
  modal('Story saves paused',career15.message(),['Back',()=>panel.replaceChildren()],['Reload',()=>location.reload()])
 }
 if(save)btn(row,'Continue',careerAction(()=>{sound();dj=save.dj;resume()}),'primary')
 btn(row,save?'New story':'Start story',careerAction(choose),save?'':'primary')
 btn(row,'Free roam',exploreStreet)
 btn(row,'Sound school',careerAction(()=>{sound();openDeck('school')}))
 btn(row,'Free mix',careerAction(()=>{const ids=owned14();if(ids.length>=2)start14(ids,'practice');else recordBox()}))
 btn(ui,'Options',options,'corner link')
 btn(ui,'Record Crate',careerAction(recordBox),'recordKey')
}
function choose(){
 sound();clear();mode='choose';hero.hidden=true
 ui.innerHTML='<div class="full"><div class="kicker">Sound School &nbsp; / &nbsp; Choose your DJ</div><div class="cards"></div><p></p><div class="row"></div></div>'
 const cards=$('.cards')
 function select(i){
  dj=i;Array.from(cards.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
  ui.querySelector('p').textContent=['“I know every tune from the wrong side of the barrier.”','“I want two tunes to sound like they grew up together.”','“Give me a quiet room. I’ll find its pulse.”'][dj]
  ui.querySelector('.primary').textContent='Play as '+names[dj]
 }
 names.slice(0,3).forEach((n,i)=>{const card=btn(cards,n,()=>select(i));card.innerHTML=portrait(i)+n+'<small>'+styles[i]+'</small>'})
 btn(ui.querySelector('.row'),'Back',()=>{dj=save?.dj??0;title()})
 btn(ui.querySelector('.row'),'Play',()=>save?modal('Start over?','This replaces your story checkpoint.',['Keep save',()=>panel.replaceChildren()],['Start again',intro,'primary']):intro(),'primary')
 select(dj)
}
function modal(title,body,...actions){
 panel.innerHTML='<div class="full"><article><div class="kicker">Jump Up &nbsp; / &nbsp; 14</div><h2>'+title+'</h2><p>'+body+'</p></article></div>'
 buttons(panel.querySelector('article'),...actions)
}
function options(){
 if(mode==='world')resetStick()
 stopRail()
 const entries=[['Back',()=>panel.replaceChildren(),'primary'],[muted?'Ambience on':'Mute room',()=>{muted=!muted;volume();options()}],[low?'Full FX':'Low FX',()=>{low=!low;options()}],['Fullscreen',full]]
 if(mode==='world'||mode==='district')entries.push(['Sound school',()=>{
  if(district)streetReturn={x:district.lead.x,y:district.lead.y}
  openDeck('school')
 }])
 if(!sandbox&&!visitSession)entries.push(['Save slots',()=>saveSlots14()])
 if(hasResult())entries.push(['Set history',()=>{sound();soundReview(options)}])
 if(save?.journal?.length)entries.push(['Conversations',recap])
 if(mode!=='title')entries.push(['Title',title])
 modal('Options',career15.message(),...entries)
}
async function full(){try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}}catch{}}
function lines(list,done){
 clear();mode='line';zoom=1.12
 function next(){
  if(!list.length){dialog.replaceChildren();dialog.className='';zoom=1;done();return}
  const [speaker,words,choices]=list.shift()
  focus=speaker===3?(place===1?.64:place===2?.31:x):x
  dialog.className='active'
  dialog.innerHTML='<div class="line">'+portrait(speaker)+'<article><div class="kicker">'+names[speaker]+'</div><p>'+words+'</p></article></div>'
  if(choices)buttons(dialog.querySelector('article'),...choices)
  else {btn(dialog.firstChild,'Next',next,'primary');if(list.length&&!list.some(v=>v[2]))btn(dialog,'Skip',()=>{list.length=0;next()},'corner')}
  note(speaker===3?540:350,.07,.032)
 }
 next()
}
function intro(){
 save={...initial(),dj,rep:0,opened11:false};checkpoint();clear();hero.style.height=''
 signature();bedFilm()
}
function resume(){
 hero.style.height='';clear()
 setPlace(save.tomorrow?0:save.step<2?0:save.step<4?1:2,save.step<2?.37:.22)
 if(save.opened11===false&&save.step===0&&!sandbox)bedFilm();else if(save.step===5)results();else if(save.step===1&&!sandbox)exitFilm();else world()
}
function pin(label,px,py,walkX,action,goal=false){
 const b=btn(pins,label,()=>{
  if(mode!=='world')return
  mode='approach';pins.replaceChildren();ui.replaceChildren()
  move(walkX,.89,()=>{face=walkX<px?1:-1;position();action()})
 },goal?'pin goal':'pin')
 b.style.left=px*100+'%';b.style.top=py*100+'%'
 if(goal){
  const hud=ui.querySelector('.hud')
  hud.classList.add('jump');hud.setAttribute('role','button');hud.tabIndex=0
  hud.onclick=()=>b.click();hud.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')b.click()}
 }
 b.setAttribute('aria-label',label)
 b.innerHTML='<i>'+(goal?'◆':'+')+'</i>'+(goal?'<b>'+label+'</b>':'')
 return b
}
function world(){
 clear();mode='world';room.classList.remove('awake');zoom=1;focus=x
 const st=save.step
 if(place===1&&(st===2||st===3))return street()
 if(st>=7)return later()
 if(save.tomorrow)return morning()
 const target=['Try the laptop','Take the demo outside','Find Nia by the arches','Go downstairs',save.observe?'Watch Nia’s set':'Take the opening slot','Check your set','Talk to Nia after the set'][st]
 ui.innerHTML='<div class="hud"><div class="kicker">'+['Bedroom · 18:42','Mare Street · 20:46',save.saturday?'The Cellar · Saturday':'The Cellar · 21:00'][place]+'</div><p>'+target+'</p></div><div class="hint">Drag to move · push further to run</div>'
 btn(ui,'Menu',options,'corner link')
 if(place===0){
  pin('Laptop',.75,.45,.65,()=>{
   room.classList.add('awake');note(349.23,.45,.07);note(523.25,.39,.047,ac.currentTime+.12)
   if(st===1){lines([[dj,'The mix is on the USB. I can still run it back.',[['Sound school',()=>openDeck('school'),'primary'],['Practise',()=>openDeck('lesson')],['Leave desk',world]]]],world);return}
   scene('18:46 · A lesson from Nia',[[dj,'I’ve told everyone I’m busy tonight. Even turned the light off in the hall.','Headphones on. Phone face down.'],[3,'Before you touch the decks, let’s pull a tune apart. I’ll play you the bits.','Saved lesson · Start here']],()=>openDeck('lesson'))
  },!st)
  pin('Crate',.18,.63,.28,()=>{
   save.vinyl=true;checkpoint()
   lines([[dj,'A folded flyer in the sleeve. The Cellar. £3 entry before 10 pm. Nia wrote the last bus times on the back.'],[dj,'Keeping that. It’s the first night I ever went on my own.']],world)
  })
  windowPin()
  if(st===1)pin('Go out',.92,.52,.86,()=>{checkpoint(2);setPlace(1,.17);world()},true)
 }else{
  pin('Nia',.31,.33,.44,()=>st===6?epilogue():save.saturday?openDeck('school'):modal('Take your time','Stand beside me for this set. You can take the slot tomorrow.', ['Watch Nia',()=>{save.observe=true;checkpoint();startNight()},'primary'],['I’m ready',world]),st===6)
  if(save.observe&&st===4)pin('Watch Nia',.778,.54,.66,startNight,true)
  else pin(st===6?'Encore':'Play set',.778,.54,.66,()=>lines([[dj,save.pact?'Keep the drums rolling. Let the room come to me.':'Eight bars. Then give them the bass.'],[3,'You’re on.']],()=>openDeck(save.trained?'live':'clinic')),st===4)
  pin('Bass bins',.905,.71,.83,()=>lines([[dj,'Same pair of bins that shook my ribs on my first night here. Up close, one’s held together with gaffer tape.']],world))
 }
}
function watchNight(){
 save.observe=true;save.pact=true;checkpoint(3)
 lines([[dj,['My hands are shaking. I’d rather you didn’t hear that through the speakers.','I want to hear where you bring the second tune in first.','Give me one night on your side of the booth.'][dj]],[3,'Good. Stand on my left. On my right you’ll spend the whole night passing me people’s coats.']],world)
}
function startNight(){
 scene('Friday · In the booth',[[3,'See that bloke by the speaker? He’s been dancing to the same tune for five minutes. I’m going to change it without losing him.','The Cellar · 21:00'],[dj,'I’ll watch the slider. You tell me what to listen for.','No score tonight']],()=>openDeck('watch'))
}
function morning(){
 if(place!==0)setPlace(0,.38)
 ui.innerHTML='<div class="hud"><div class="kicker">Saturday · At home</div><p>Practise with Nia’s mix</p></div><div class="hint">Tonight’s slot is yours when you’re ready.</div>'
 btn(ui,'Menu',options,'corner link')
 windowPin()
 pin('Laptop',.75,.45,.65,()=>openDeck('school'),true)
 const door=pin('Return to the Cellar',.89,.61,.81,()=>modal('Ready for tonight?','You can practise as often as you like. Nia will stay for soundcheck.', ['More practice',world],['Take the slot',()=>{save.tomorrow=false;save.saturday=true;checkpoint(4);setPlace(2,.2);lines([[3,'That fella by the speaker’s back. He’s brought his mum. No pressure.'],[dj,'Right. Let’s keep them both dancing.']],world)},'primary']))
 door.innerHTML='<i>↗</i><b>Cellar</b>'
 btn(ui,'Go to venue',()=>door.click(),'returnVenue')
}
function agree(soft){
 save.pact=soft;checkpoint(3)
 lines([[3,soft?'Good. Give them a long blend. Four clean beats before you swap the low end.':'All right. Two beats in the middle, swap the bass, then hit the next phrase.']],world)
}
function epilogue(){
 lines([[3,savedBar()?'That little bit on your recording. Did you play that in?':save.pact?'You left space. Did you hear them fill it?':'That lad in the front knew exactly when you were going to let it go.'],[dj,savedBar()?'Off the train going past my window. I nearly took it out.':'He was filming my hands. I used to do that. Watch it back on the night bus.'],[3,savedBar()?'Leave it in. There’s a lad on the stairs tapping it out.':'He’s waiting by the stairs. Go show him how you did it.']],()=>{
  modal('The other side','You earned a return slot. Best set  '+save.best+' / 3  ·  '+(save.vinyl?'Flyer recovered':'One bedroom memory still hidden'),['Back to the club',world],['Three weeks later',()=>{save.monitor=true;checkpoint(7);world()},'primary'])
 })
}
const onBeat19=ms=>Number.isFinite(ms)&&Math.abs(ms)<=35
function timingLabel19(ms){
 if(!Number.isFinite(ms))return 'No timed crossing'
 return onBeat19(ms)?'On the beat':Math.abs(ms)+' ms '+(ms<0?'early':'late')
}
function readTiming(run){
 if(!run||!('offsetMS' in run))return 'Return slot earned'
 const n=run.misses||0
 return timingLabel19(run.offsetMS)+' · '+n+' imperfect change'+(n===1?'':'s')
}
function results(){
 clear();mode='result';recallRail()
 panel.innerHTML='<div class="receipt"><div class="ticket"><article><div class="kicker">The Cellar &nbsp; / &nbsp; Set 01</div><h2>First night in.</h2><div class="stars"></div><p>'+save.score+' points · '+(save.pact?'Long blend':'Drop mix')+'<br>'+readTiming(save)+'</p></article><div class="stub"><small>CROWD</small><strong>'+save.energy+'%</strong><i></i><small>'+names[dj].toUpperCase()+' / 001</small></div></div></div>'
 for(let i=0;i<3;i++){const star=document.createElement('span');star.textContent=i<save.latest?'★':'☆';star.style.animationDelay=(i*.17)+'s';$('.stars').append(star)}
 if(book14().pending.includes('cellar'))btn($('.ticket article'),'Choose record',()=>offer14('cellar',results))
 if(Number.isFinite(save.offsetMS))btn($('.stub'),'Hear timing',()=>soundReview(results,false),'timingLink')
 buttons($('.ticket article'),['Continue',()=>{checkpoint(6);world()},'primary'],['Replay',()=>openDeck('live')])
}
let frame,prior,carry17=false
function openDeck(type,collection){
 if(!['practice','marathon','tour'].includes(type))selection14=null
 selectPair(collection||(['clinic','live','watch'].includes(type)?'cellar':['duel','tempo','free','aircheck'].includes(type)?'depot':'school'))
 trim14(selection14?.indices||[activePair,activePair+1])
 hero.hidden=false;prior=mode==='records'?'records':mode==='title'?'title':'world';clear();mode='deck';volume()
 if(ac)ac.suspend()
 booth.hidden=false;booth.textContent='Loading decks…'
 frame=document.createElement('iframe')
 frame.title='DJ controller';frame.name=type;frame.allow='fullscreen'
 frame.srcdoc=deckHTML;booth.append(frame);fade()
 if(!reduce)booth.animate([{opacity:.1,transform:type==='lesson'?'translate(22%,-8%) scale(.12)':'scale(1.09)'},{opacity:1,transform:'none'}],{duration:430,easing:'ease-out'})
}
function leaveDeck(){
 if(mode!=='deck')return
 replay14=false;selection14=null;lessonStart=0;carry17=false;frame.contentWindow?.retire19?.();frame.remove();frame=null;booth.hidden=true;mode='world';ac.resume();volume();fade()
 if(streetReturn){const p=streetReturn;streetReturn=null;street(p);return}
 if(prior==='records')recordBox();else if(prior==='title')title();else if(save.step===5)results();else world()
}
function lineup16(){
 return selection14?.pool||[...new Set([activePair,activePair+1,...owned14()])]
}
function extend16(){
 const ids=lineup16()
 selection14={indices:ids.slice(0,2),pool:ids,career:['live','duel'].includes(frame.name)?frame.name:null}
 reboot14('tour')
}
window.sessionConfig=()=>({autoStart:carry17,career:selection14?.career,lineup:lineup16(),pool:selection14?.pool||[],indices:selection14?.indices.slice(),duration:600,soft:save?.pact,hero:dj,lessonStart,difficulty,tape:save?.tape,monitor:save?.monitor||allGear,sandbox})
window.deckFinish=(type,result)=>{
 if(!frame||frame.name!==type)return
 if(type==='tour'){
  if(!selection14?.career||!result?.complete)return
  type=selection14.career
 }
 const replay=replay14
 if(type==='duel'||type==='live'){
  const r=type==='live'?'cellar':'depot'
  save.lastPerformance={...result,room:r}
  award14(r,result.latest)
  if(replay){
   const field=type==='live'?'best':'record'
   save[field]=Math.max(save[field]||0,result.latest);checkpoint()
   leaveDeck();modal(result.latest+' / 3',readTiming(result),['Crate',recordBox]);return
  }
 }
 leaveDeck()
 if(type==='firstlook'){openDeck('lesson')}else if(type==='watch'){save.observe=false;save.tomorrow=true;save.pact=true;checkpoint(4);setPlace(0,.38);lines([[dj,'I spent the whole bus ride home tapping that change on my knee.'],[3,'I’ve left you the recording. Doors at seven. If you fancy it, the first ten minutes are yours.']],world)
 }else if(type==='lesson'){
  checkpoint(1);signature()
  save.usb=true;checkpoint();exitFilm()
 }else if(type==='clinic'){save.trained=true;checkpoint();carry17=!!result?.automatic;openDeck('live')
 }else if(type==='tempo'){checkpoint(8);world()
 }else if(type==='duel'){save.lastDuel=result;save.duel=result.latest;save.rep+=Math.max(0,result.latest-(save.record||0));save.record=Math.max(save.record||0,result.latest);checkpoint(11);world();ending()
 }else{
  Object.assign(save,result);save.rep=Math.max(save.rep||0,save.latest);save.best=Math.max(save.best,save.latest);checkpoint(5)
  results()
 }
}
document.addEventListener('visibilitychange',()=>{
 if(!ac)return
 if(document.hidden){if(film&&!film.paused&&!film.over){film.interrupted=true;film.freeze(true)}ac.suspend()}
 else if(mode!=='deck'){ac.resume();if(film?.interrupted){film.interrupted=false;film.freeze(false)}}
})

window.demoReply=()=>  lines([[dj,'There. For a second I couldn’t hear where one tune stopped.'],[dj,'I’ll send Nia that bit. Just the last sixteen.'],[3,'Just got your clip. Bring the USB down tonight. And don’t delete the first take.']],world)
