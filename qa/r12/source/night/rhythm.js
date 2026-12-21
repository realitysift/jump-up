// All pads and lamps follow the audio timeline, including after suspension.
let counting=null
function rhythmCard(i,add){
 const tools=box.querySelector('nav'),out=box.querySelector('output')
 if(i===0){
  const keys=Array.from(tools.children)
  const pattern=['10000100','00100010','11111111','11101110']
  const grid=document.createElement('div');grid.id='strips'
  keys.slice(0,4).forEach((key,j)=>{
   const lane=document.createElement('div');lane.append(key)
   for(const bit of pattern[j]){const lamp=document.createElement('i');lamp.className=bit==='1'?'hit':'';lane.append(lamp)}
   grid.append(lane)
  })
  tools.before(grid);tools.append(box.querySelector('#pulse'))
  box.classList.add('bandLab')
 }
 if(i===1){
  out.textContent='Choose a speed, then tap once on each number.'
  add(tools,'Tap the beat',()=>{},'pad')
  const pad=tools.lastChild
  function hit(){
   const z=counting
   if(!z||z.end<=ctx.currentTime){
    sample('Slow count');out.textContent='Count along. Tap once per number.';return
   }
   const pos=(ctx.currentTime-z.t)/z.period,number=Math.round(pos)
   if(number<0||number>=z.n||number===z.last)return
   const timing=(pos-number)*z.period
   z.last=number
   const good=Math.abs(timing)<Math.min(.12,z.period*.29)
   if(good)z.hits++
   z.chain=good?z.chain+1:0
   out.textContent=good?(z.chain===4?'One full bar together!':z.chain+' in time · keep counting'):(timing>0?'A little late. Tap sooner.':'A little early. Wait for the tick.')
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)pad.animate([{background:good?'#9effa6':'#ffba77',color:'#080b15'},{background:'#1d2b42'}],{duration:210})
  }
  pad.onpointerdown=e=>{e.preventDefault();hit()}
  pad.onclick=e=>{if(!e.detail)hit()}
 }
 if(i===4){
  const lane=document.createElement('div');lane.id='previewMix'
  lane.innerHTML='<b>A</b><div><i></i></div><b>B</b>'
  tools.before(lane)
  const caption=document.createElement('output');caption.textContent='Try listening before you move the slider.';tools.after(caption)
  add(tools,'Hear a blend',()=>{
   silence();ctx.resume();paired()
   const start=ctx.currentTime+.05,thumb=lane.querySelector('i')
   function animateMix(){
    const beat=Math.max(0,(ctx.currentTime-start)*174/60)
    const pct=beat<4?0:beat<8?(beat-4)*12.5:beat<12?50:Math.min(100,50+(beat-12)*12.5)
    thumb.style.left=pct+'%';xf.value=pct;mix()
    write(caption,beat<4?'A alone':beat<8?'B fades in under A':beat<12?'Both tunes for four beats':beat<16?'Fade A out':'Only B remains')
    if(beat<20)showBeat=requestAnimationFrame(animateMix)
    else{reset();write(caption,'Your turn. Try it or listen again.')}
   }
   animateMix()
  })
 }
}
function followGrid(name,t,period,n){
 const grid=box.querySelector('#strips')
 const slot=['Kick','Snare','Hi-hat','Bass'].indexOf(name)
 const lanes=Array.from(grid?.children||[])
 lanes.forEach((row,i)=>row.classList.toggle('solo',slot===i||slot===-1))
 const beatPad=box.querySelector('.pad')
 const z=counting=beatPad?{t,period,n,last:-1,hits:0,chain:0,end:t+period*n}:null
 let prev=-1
 return ()=>{
  const idx=Math.floor((ctx.currentTime-t)*2/period)
  if(idx===prev)return
  prev=idx
  if(grid)lanes.forEach(row=>{
   row.querySelector('.now')?.classList.remove('now')
   if(idx>=0&&idx<2*n)row.children[1+idx%8].classList.add('now')
  })
  if(z&&idx>=2*n)write(box.querySelector('output'),z.hits?z.hits+' / '+n+' on the pulse. '+(z.hits>=n*.75?'Try it at full speed.':'Have another go at slow speed.'):'Replay and tap once per number.')
 }
}
function alignment(){
 const rail=document.createElement('div')
 rail.id='alignment'
 rail.innerHTML='<div><i></i><b></b></div><div><i></i><b></b></div>'
 $('#meter').after(rail)
 const markers=Array.from(rail.querySelectorAll('b'))
 return (visible)=>{
  if(rail.hidden===visible){rail.hidden=!visible;$('#meter').hidden=visible}
  if(!visible)return
  const gap=b.beat()-a.beat()
  rail.classList.toggle('matched',Math.abs(gap-Math.round(gap))<.1&&Math.abs(a.bpm-b.bpm)<.15)
  markers.forEach((v,i)=>{const p=decks[i].beat();v.style.transform='translateX('+((p+400)%4)*100+'%)'})
 }
}
