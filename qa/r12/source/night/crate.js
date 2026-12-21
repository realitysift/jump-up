// One stereo decode per original, shared across lessons and gigs. Never synthesise a missing master.
const crate=TRACK_CATALOG
const decoded=new Map()
// Keep only the current two stereo masters in the decoder cache on mobile.
const rooms={depot:0,school:2,cellar:4}
let activePair=0
function selectPair(room){
 if(!Object.hasOwn(rooms,room))throw Error('Unknown record box')
 if(activePair!==rooms[room])decoded.clear()
 activePair=rooms[room]
}
window.pressTrack=side=>fetch14(selection14?.indices[side]??activePair+side)
async function fetch14(i){
 const t=crate[i]
 if(!decoded.has(i)){
  const task=(async()=>{
   const bytes=typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(t.data):(()=>{
    const binary=atob(t.data),a=new Uint8Array(binary.length)
    for(let j=0;j<a.length;j++)a[j]=binary.charCodeAt(j)
    return a
   })()
   const decoder=new OfflineAudioContext(t.channels,1,t.sampleRate)
   const buf=await decoder.decodeAudioData(bytes.buffer)
   if(Math.abs(buf.duration-t.duration)>.05||buf.numberOfChannels!==t.channels||buf.sampleRate!==t.sampleRate)
    throw Error(t.title+' • original stereo master unavailable')
   return buf
  })()
  decoded.set(i,task)
  task.catch(()=>{if(decoded.get(i)===task)decoded.delete(i)})
 }
 const {data,...metadata}=t
 return {...metadata,buffer:await decoded.get(i)}
}
let selection14=null
function meta14(n){
 const {data,...info}=crate[n];return info
}
function trim14(ids){for(const k of decoded.keys())if(!ids.includes(k))decoded.delete(k)}
function start14(ids,kind='marathon'){
 selection14={indices:ids.slice(0,2),pool:ids};sound();openDeck(kind)
}
function reboot14(next){
 if(selection14)trim14(selection14.indices)
 const n=next||frame.name
 frame.contentWindow?.retire19?.();frame.remove();frame=document.createElement('iframe');frame.name=n;frame.title='DJ controller';frame.allow='fullscreen';frame.srcdoc=deckHTML;booth.append(frame)
}
