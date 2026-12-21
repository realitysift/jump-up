// Timing replay is a reconstruction from the recorded fader crossing, never a mic recording.
function hasResult(){return Number.isFinite(save?.offsetMS)||Number.isFinite(save?.lastDuel?.offsetMS)}
function soundReview(from,duel=Number.isFinite(save.lastDuel?.offsetMS)){
 stopRail()
 const result=duel?save.lastDuel:save
 const ms=result.offsetMS,beatTime=60/174
 const near=onBeat19(ms)
 const tip=near?'The high note and kick land together. Keep listening for that single hit.':ms<0?
  'The high note leads the kick. Wait a touch longer before you finish the slide.':
  'The kick lands first. Start the slide a little sooner so you reach B on the kick.'
 const at=clamp(50+ms/1000/beatTime*18,4,96)
 const label=timingLabel19(ms)
 const view=document.createElement('section')
 view.className='timingRoom'
 view.innerHTML='<header><div class="kicker">'+names[dj]+' &nbsp; / &nbsp; '+(duel?'The Depot':'The Cellar')+' &nbsp; / &nbsp; Last set</div><div class="historyControls"></div></header><article><div><div class="kicker">Largest timing offset</div><h2>'+label+'</h2><p>'+tip+'</p><strong>Best set &nbsp; '+'★'.repeat((duel?save.record:save.best)||0)+'</strong></div><div class="ruler"><div class="kicker">Kick on 1 · 174 BPM</div><div class="measure"><i style="left:'+at+'%"></i><b></b></div><div class="counts"><span>3</span><span>4</span><span>1</span><span>2</span><span>3</span></div><p>The high note marks your measured change. Hear it against the next bar.</p></div></article><footer></footer>'
 panel.replaceChildren(view)
 const controls=view.querySelector('.historyControls'),needle=view.querySelector('.measure b')
 if(Number.isFinite(save.offsetMS)&&Number.isFinite(save.lastDuel?.offsetMS)){
  btn(controls,duel?'The Cellar':'The Depot',()=>soundReview(from,!duel))
 }
 btn(controls,'Back',()=>{stopRail();from()})
 const footer=view.querySelector('footer')
 const own=btn(footer,'Your timing',()=>preview(false),'primary')
 const ref=btn(footer,'On the beat',()=>preview(true))
 const stop=btn(footer,'Stop',stopRail)
 stop.disabled=true
 if(muted)btn(footer,'Unmute',()=>{muted=false;volume();soundReview(from,duel)})
 own.disabled=ref.disabled=muted
 function preview(perfect){
  if(muted)return
  stopRail();ac.resume()
  const bus=ac.createGain();bus.gain.value=.89;bus.connect(master)
  const start=ac.currentTime+.085,one=start+beatTime*4
  const r=railPlayer={bus,start,onStop:()=>{
   needle.hidden=true;stop.disabled=true
   ;[own,ref].forEach(n=>n.setAttribute('aria-pressed','false'))
  }}
  stop.disabled=false
  ;[own,ref].forEach(n=>n.setAttribute('aria-pressed',n===(perfect?ref:own)))
  for(let i=0;i<7;i++){
   const t=start+i*beatTime
   fireHit(bus,i%2?4:3,i,t,i===4?1.13:.61)
   fireHit(bus,5,i,t+beatTime/2,.85)
  }
  const crossing=one+(perfect?0:ms*.001)
  fireHit(bus,0,1,crossing,1.43)
  fireHit(bus,2,0,one,.76)
  function frame(){
   if(railPlayer!==r)return
   const t=ac.currentTime
   if(t>one+3*beatTime){stopRail();return}
   const x=50+(t-one)/beatTime*18
   needle.hidden=reduce||x<0||x>100
   if(!needle.hidden)needle.style.left=x+'%'
   r.raf=requestAnimationFrame(frame)
  }
  r.crossing=crossing;r.one=one;frame()
 }
 needle.hidden=true
}
