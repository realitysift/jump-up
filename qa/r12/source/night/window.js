// Night Line. One bar, eight half-beats. Only three bytes of pattern in a save.
// All sounds generated locally. No microphone permission or external samples.
const trainStep=30/174,railNames=['Glass','Rails','Bass']
const demoBar=[0b00101001,0b10100100,0b00100001]
const savedBar=()=>Array.isArray(save?.nightLine)&&save.nightLine.length===3&&save.nightLine.every(a=>Number.isInteger(a)&&a>=0&&a<256)&&save.nightLine.some(Boolean)?save.nightLine:null
let railPlayer=null
const hits=new Map()
function hit(layer,column){
 const semi=[[0,7,0,3,7,-2,3,0],[],[0,0,0,3,0,-2,-2,0]][layer]?.[column]||0
 const id=layer+' '+(layer===6?column:semi)
 if(hits.has(id))return hits.get(id)
 const len=[.67,.126,.17,.16,.18,.058,.81,.171][layer],sr=ac.sampleRate
 const wave=ac.createBuffer(1,Math.round(sr*len),sr),sample=wave.getChannelData(0)
 const freq=43.65353*2**(semi/12),tau=2*Math.PI
 let prev=0,seed=34117
 const chord=layer===6?[[0,3,7,14],[-4,0,3,7],[-2,2,5,12],[-5,0,3,10]][column].map(s=>174.614*2**(s/12)):null
 for(let j=0;j<sample.length;j++){
  const t=j/sr,phase=t*tau*freq
  seed=seed*16807%2147483647
  const n=seed/1073741824-1,hiss=n-prev;prev+=.59*hiss
  let z=0
  if(layer===0){
   // Two ringing panes with a felt attack.
   z=.164*(Math.sin(phase*8)+.45*Math.sin(phase*16.03)+.14*Math.sin(phase*24.3))*Math.exp(-7*t)
  }else if(layer===1){
   for(const delay of [0,.044]){
    const time=t-delay
    if(time<0)continue
    z+=(delay?.13:.26)*(prev+.42*Math.sin(time*tau*730)+.26*Math.sin(time*tau*201))*Math.exp(-time*74)
   }
  }else if(layer===2){
   z=.31*(Math.sin(phase)+.31*Math.sin(phase*2)+.22*Math.sin(phase*3)+.14*Math.sin(phase*5+.6*Math.sin(t*23)))*Math.min(1,t/.011,(len-t)/.038)
  }else if(layer===3){
   z=.49*Math.sin(tau*(52*t+2.5*(1-Math.exp(-69*t))))*Math.exp(-18*t)
  }else if(layer===4){
   z=(.26*Math.sin(tau*185*t)*Math.exp(-44*t)+.25*hiss*Math.exp(-25*t))
  }else if(layer===6){
   for(const f of chord)z+=Math.sin(tau*t*f+.7*Math.sin(tau*t*f*2)*Math.exp(-t*9))
   z*=.069*Math.exp(-t*4.9)*Math.min(1,t/.018)
  }else if(layer===7){
   const mouth=.7+.56*Math.cos(t*31)
   z=(.34*Math.sin(phase)+.14*Math.sin(phase*2)+.058*Math.sin(phase*3)+.08*Math.sin(phase*5+mouth*Math.sin(phase*2)))*Math.min(1,t/.009,(len-t)/.029)
  }else z=.063*hiss*Math.exp(-59*t)
  sample[j]=z*Math.min(1,t/.0016,(len-t)/.009)
 }
 hits.set(id,wave);return wave
}
function fireHit(bus,layer,col,start,level=1){
 const src=ac.createBufferSource(),v=ac.createGain()
 src.buffer=hit(layer,col);v.gain.value=level;src.connect(v).connect(bus)
 src.start(start)
}
function stopRail(){
 const old=railPlayer
 if(!old)return
 railPlayer=null
 clearInterval(old.timer);cancelAnimationFrame(old.raf)
 old.bus.gain.setTargetAtTime(0,ac.currentTime,.009)
 setTimeout(()=>old.bus.disconnect(),100)
 old.onStop?.()
}
function runRail(bar,render=null,onStop=null,bars=Infinity,side=null){
 stopRail()
 if(muted)return
 const bus=ac.createGain();bus.gain.value=render?.74:.53;bus.connect(master)
 if(side!==null){
  for(let j=0;j<4;j++)hit(6,j)
  if(side===2){
   const lp=ac.createBiquadFilter();lp.frequency.value=3900;lp.Q.value=-5
   bus.disconnect();bus.connect(lp).connect(master)
  }
 }
 const start=ac.currentTime+.046
 const r=railPlayer={bus,start,onStop}
 let k=0,last=-1
 function schedule(){
  if(r!==railPlayer)return
  const now=ac.currentTime
  if(now>=start+bars*8*trainStep){stopRail();return}
  // Skip missed ticks after a stall. Do not fire a burst of past sounds.
  k=Math.max(k,Math.ceil((now-start-.005)/trainStep))
  for(;k<bars*8&&start+k*trainStep<now+.085;k++){
   const t=start+k*trainStep,col=k%8
   if(side!==null){pressBeat(bus,side,k,t);continue}
   for(let i=0;i<3;i++)if(bar[i]&(1<<col))fireHit(bus,i,col,t)
   if(col===0||col===5)fireHit(bus,3,col,t,col?.66:.85)
   if(col===2||col===6)fireHit(bus,4,col,t)
   fireHit(bus,5,col,t,k%2?.88:.47)
   if(k%16===15)fireHit(bus,4,col,t+trainStep*.5,.26)
  }
 }
 function draw(){
  if(r!==railPlayer)return
  const col=Math.floor((ac.currentTime-start)/trainStep)%8
  if(col!==last){render(col);last=col}
  r.raf=requestAnimationFrame(draw)
 }
 schedule();r.timer=setInterval(schedule,25)
 if(render)draw()
}
function recallRail(){
 if(savedBar())runRail(savedBar(),null,null,2)
}
function windowPin(){
 const b=pin('Window',.455,.316,.49,nightLine)
 b.innerHTML='<i>♫</i><b>'+(savedBar()?'Your loop':'Make a loop')+'</b>'
 b.classList.add('windowPin')
}
function nightLine(){
 clear();mode='sampling';zoom=1.54;focus=.45
 const bar=(savedBar()||demoBar).slice()
 panel.innerHTML='<section class="sampler"><header><div><small class="kicker">Hackney &nbsp; / &nbsp; 174 BPM</small><h2>Night Line</h2></div><p>Tap squares to change the sounds over the drums. Each pair is one beat.</p></header><div class="pads" role="group" aria-label="One bar of four beats"><small>Beat</small></div><footer></footer></section>'
 const grid=$('.pads'),controls=$('.sampler footer'),pads=[],counts=[]
 for(let i=0;i<8;i++){
  const beat=document.createElement('span');beat.textContent=i%2?'&':1+i/2
  grid.append(beat);counts.push(beat)
 }
 function refresh(){
  pads.forEach((pad,i)=>pad.setAttribute('aria-pressed',!!(bar[i>>3]&(1<<(i%8)))))
  keep.disabled=!bar.some(Boolean)
 }
 function light(col){
  counts.forEach((beat,i)=>beat.classList.toggle('pulse',i===col))
  pads.forEach((pad,i)=>pad.classList.toggle('pulse',i%8===col))
 }
 railNames.forEach((name,i)=>{
  const label=document.createElement('small');label.textContent=name;grid.append(label)
  for(let j=0;j<8;j++){
   const pad=btn(grid,'',()=>{
    bar[i]^=1<<j;refresh()
    if(!railPlayer&&!muted&&(bar[i]&(1<<j)))fireHit(master,i,j,ac.currentTime,.64)
   },'pad group'+i)
   pad.setAttribute('aria-label',name+' '+(1+(j>>1))+(j%2?' and':''))
   pad.innerHTML='<i></i>';pads.push(pad)
  }
 })
 btn(controls,'Back',world)
 btn(controls,'Reset',()=>{bar.splice(0,3,...demoBar);refresh()})
 const play=btn(controls,muted?'Unmute & play':'Play loop',()=>{
  if(railPlayer){stopRail();return}
  if(muted){muted=false;volume()}
  ac.resume();play.textContent='Stop'
  runRail(bar,light,()=>{light(-1);play.textContent='Play loop'})
 })
 const keep=btn(controls,'Keep loop',()=>{
  save.nightLine=bar.slice();checkpoint();world();recallRail()
  const msg=$('.hint')
  if(msg){
   const text=msg.textContent;msg.textContent=storage||sandbox?'Loop kept · Listen for it after your set':'Loop kept in this tab'
   setTimeout(()=>{msg.textContent=text},2850)
  }
 },'primary')
 refresh()
}

// Keep reflections behind the mullions. The train recurs outside AJ’s window.
function cityGlass(t){
 g.beginPath()
 for(const [u,w] of [[294,64],[365,62],[433,59]]){
  g.rect(u,13,w,70);g.rect(u,91,w,78);g.rect(u,175,w,22)
 }
 g.clip()
 if(low)return
 const s=((t/1000)%22)*141
 if(s<700){
  g.save()
  g.globalAlpha=.77
  for(let k=0;k<5;k++){
   const px=275+s-k*90
   g.fillStyle='#192232';g.fillRect(px-88,143,87,21)
   g.fillStyle='#778b9c';g.fillRect(px-88,142,87,1)
   g.fillStyle='#c0663f';g.fillRect(px-88,156,87,2)
   g.fillStyle='#ffe6b8'
   for(let j=0;j<8;j++)g.fillRect(px-10-j*10,146,j%4?7:4,5)
   g.fillStyle=k?'#d03736':'#fffbd6';g.fillRect(px-4,153,3,2)
  }
  g.restore()
 }
 g.fillStyle='#c3f5ff91'
 for(let i=0;i<34;i++){
  const x=295+(i*103)%196,y=12+(i*71+t*(i%4?.002:.013))%184
  g.fillRect(x,y,1,1.4+(i%3))
 }
}
