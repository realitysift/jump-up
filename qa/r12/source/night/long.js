// Both controllers load the same record tray. Recheck the silent deck after decode.
let loadEpoch19=0
let loading14=false,remark14=''
const indices=(config.indices||config.lineup).slice(0,2)
const pool=(config.pool.length?config.pool:config.lineup).slice()
const played16=new Set([indices[0]])
const nextPick=2
function order16(side){
 const live=decks[1-side].original
 const rank=n=>{
  const m=parent.meta14(n)
  return (played16.has(n)?1000:0)+(m.key===live.key?0:100)+Math.abs(m.bpm-live.bpm)
 }
 return pool.slice(nextPick).concat(pool.slice(0,nextPick)).sort((a,b)=>rank(a)-rank(b))
}
const tray=document.createElement('div')
tray.id='tray14';tray.hidden=true;document.body.append(tray)
function safe14(i){
 return (i===0?+xf.value===100:+xf.value===0)&&decks[i].fade.gain.value<.001
}
function list14(i){
 if(loading14||!sameRun19()||done14)return
 const menuEpoch=++loadEpoch19,menuTurn=state18.turn,armed=decks[i].generation
 tray.replaceChildren();tray.hidden=false;tray.style.left=i?'53vw':'2vw'
 action14(tray,'Close',()=>{loadEpoch19++;tray.hidden=true})
 if(!safe14(i)){tray.append('Move fully to '+('BA'[i])+' before replacing a live deck.');return}
 for(const n of order16(i)){
  const info=parent.meta14(n)
  const el=action14(tray,info.title+' · '+info.bpm+' · '+info.key+(played16.has(n)?' · replay':' · new'),async()=>{
   if(menuEpoch!==loadEpoch19||menuTurn!==state18.turn||!sameRun19()||done14||armed!==decks[i].generation||!safe14(i)||loading14||indices.includes(n))return
   let listAfterFailure=false
   const token=++loadEpoch19
   const current=()=>token===loadEpoch19&&sameRun19()&&!done14&&menuTurn===state18.turn&&armed===decks[i].generation
   loading14=true;tray.hidden=true
   try{
    const track=await prepare14(n)
    if(!current()||!safe14(i))return
    decks[i].install(track);indices[i]=n;resetEvidence18()
    button(i,0).textContent='LOAD'
   }catch(error){if(current()){console.warn(error);remark14='Load failed · old deck retained';if(!driving)listAfterFailure=true}}
   finally{if(token===loadEpoch19&&sameRun19()){loading14=false;parent.trim14(indices);if(listAfterFailure)list14(i)}}
  })
  el.disabled=indices.includes(n);el.dataset.pick=n
  const details=document.createElement('details'),caption=document.createElement('summary')
  caption.textContent=info.title+' · Grid & cues'
  details.append(caption,guide14(info));tray.append(details)
 }
}
// Precompute both waveform views in one pass, yielding between chunks on phones.
async function prepare14(n){
 const track=await parent.fetch14(n),buf=track.buffer
 const l=buf.getChannelData(0),r=buf.getChannelData(buf.numberOfChannels-1)
 const w=Math.min(8192,Math.max(500,Math.round(buf.duration*track.bpm/60*32)))
 const peaks=new Float32Array(500),bins=new Float32Array(w)
 for(let start=0;start<l.length;start+=786432){
  const end=Math.min(start+786432,l.length)
  for(let k=start;k<end;k+=4){
   const v=Math.max(Math.abs(l[k]),Math.abs(r[k])),p=Math.floor(k*500/l.length),b=Math.floor(k*w/l.length)
   peaks[p]=Math.max(peaks[p],v);bins[b]=Math.max(bins[b],v)
  }
  if(end<l.length)await new Promise(resolve=>setTimeout(resolve,0))
 }
 return {...track,peaks,bins}
}
function guide14(t){
 const marks=t.markers||[],sections=t.sections||{}
 const drops=marks.filter(m=>m[1]==='DROP').map(m=>m[0])
 const breaks=marks.filter(m=>m[1]==='BREAK').map(m=>m[0])
 if(sections.breakdown!=null)breaks.push(sections.breakdown)
 const window=t.handover?.window
 return 'Cue '+t.cue.toFixed(2)+'s · Grid '+t.gridZero.toFixed(3)+'s · Phrases '+(t.phrases?.join(', ')||'check')+
  ' · Break '+(breaks.join(', ')||'check')+' · Drop '+(drops.join(', ')||'check')+' · Mix '+(window?.join('–')||'check by ear')
}
