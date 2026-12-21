// Voice files stay in memory for this DEV session. Dialogue remains player-paced.
const readings=new Map()
let reading=null
function hush(){
 if(!reading)return
 const {src,gain,raf,indicator}=reading
 reading=null;cancelAnimationFrame(raf);indicator?.remove()
 gain.gain.setTargetAtTime(0,ac.currentTime,.006)
 src.stop(ac.currentTime+.05)
}
function voiceCue(id,shot){
 hush()
 const clip=sandbox&&readings.get(id)
 if(!clip)return false
 const src=ac.createBufferSource(),gain=ac.createGain(),when=ac.currentTime+.08
 src.buffer=clip.buffer;src.connect(gain).connect(master)
 const indicator=document.createElement('span')
 indicator.className='voPreview';shot.append(indicator)
 const current=reading={src,gain,indicator,raf:0}
 function tick(){
  if(reading!==current)return
  const t=ac.currentTime-when
  const mouth=clip.shapes.find(s=>t>=s.start&&t<s.end)?.value||'X'
  shot.dataset.mouth=mouth
  indicator.textContent='VO  /  '+(Math.max(t,0)).toFixed(1)+' s'+(clip.shapes.length?'  ·  '+mouth:'')
  current.raf=requestAnimationFrame(tick)
 }
 src.onended=()=>{src.disconnect();gain.disconnect();if(reading===current){reading=null;cancelAnimationFrame(current.raf);indicator.remove();shot.dataset.mouth='X'}}
 src.start(when);tick();return true
}
function rehearsal(body){
 const div=document.createElement('div');div.className='readFiles'
 div.innerHTML='<p>Small print · Ortizem, line 1. “See that photo? Maz took it. She stayed till four, then went straight to work.”</p><label>Voice <input type="file" accept="audio/*"></label><label>Optional Rhubarb cues <input type="file" accept=".json"></label><p role="status">Local preview only. Up to 15 seconds.</p>'
 body.append(div)
 const [voice,mouth]=div.querySelectorAll('input'),note=div.lastChild
 const button=btn(div,'Audition line',async()=>{
  const file=voice.files[0],cues=mouth.files[0]
  if(!file||file.size>4000000||cues?.size>100000){note.textContent='Choose a short audio file under 4 MB and optional cues under 100 KB.';return}
  sound();button.disabled=true
  try{
   const buffer=await ac.decodeAudioData(await file.arrayBuffer())
   if(buffer.duration>15)throw Error()
   const shapes=cues?JSON.parse(await cues.text()).mouthCues:[]
   if(!Array.isArray(shapes)||!shapes.every(s=>Number.isFinite(s.start)&&Number.isFinite(s.end)&&s.start>=0&&s.end>s.start&&s.end<buffer.duration+.15&&/^[A-HX]$/.test(s.value)))throw Error()
   if(!div.isConnected||labPanel.hidden)return
   enterTest(()=>{
    readings.set('rewind-0-0',{buffer,shapes})
    dj=0;seed(2);resume();streetStop(5,{x:1010,y:389})
   })
  }catch{note.textContent='Cannot read that clip. Try a short WAV without cues.'}
  finally{button.disabled=false}
 })
}
// Test Jay's real lines on-device without sending, saving or training on audio.
// An energy envelope stands in for offline phonetic analysis during quick auditions.
const auditions=new Map()
function lipPreview(buf){
 const x=buf.getChannelData(0),n=Math.round(buf.sampleRate*.05),amp=[]
 for(let i=0;i<x.length;i+=n){
  let sum=0
  for(let j=i;j<Math.min(x.length,i+n);j++)sum+=x[j]*x[j]
  amp.push(Math.sqrt(sum/n))
 }
 const peak=Math.max(...amp,.0001)
 return amp.map((a,i)=>[i*5,a<peak*.06?'X':a<peak*.21?'B':a<peak*.52?'C':'D'])
}
function previewAJ(body){
 const div=document.createElement('div')
 div.className='readFiles'
 div.innerHTML='<p>AJ · choose takes from the script. WAV or M4A, up to 15 seconds each. Originals stay on this device. Return to story clears them.</p><input type="file" accept="audio/*" multiple><p role="status"></p>'
 const input=div.querySelector('input'),status=div.lastChild
 body.append(div)
 const run=btn(div,'Rehearse AJ',async()=>{
  sound()
  const list=Array.from(input.files)
  if(!list.length){status.textContent='Select one or more files, for example bed10.wav.';return}
  run.disabled=true
  try{
   const group=new Map()
   for(let file of list){
    const id=file.name.split('.')[0].toLowerCase()
    if(!Object.hasOwn(speech11,id)||speech11[id].actor!==0||file.size>4000000||group.has(id))throw Error(file.name)
    const buffer=await ac.decodeAudioData(await file.arrayBuffer())
    if(buffer.duration>15)throw Error(file.name)
    group.set(id,{buffer,cues:lipPreview(buffer)})
   }
   if(!div.isConnected||labPanel.hidden)return
   enterTest(()=>{
    for(const [id,take] of group)auditions.set(id,take)
    dj=0
    const id=list[0].name.split('.')[0].toLowerCase()
    if(id.startsWith('bed')){seed(0);bedFilm()}
    else if(['keys0','send0'].includes(id)){seed(1);setPlace(0,.3);exitFilm()}
    else{seed(2);setPlace(1,.17);street({x:771,y:454})}
   })
  }catch{status.textContent='Check each filename against the script and keep each clip under 4 MB and 15 seconds.'}
  finally{run.disabled=false}
 })
}
