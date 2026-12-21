// Device-wide earned records survive older slot restores and new stories.
// A pending choice survives a reload. DEV and guest visits never write career data.
const collectionKey=key+'-crate14',slots14=[1,2,3].map(n=>key+'-slot'+n)
function read14(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}
function write14(k,v){
 return !sandbox&&!visitSession&&career15.write(k,v)
}
function valid14(v){return v&&Number.isInteger(v.dj)&&v.dj>=0&&v.dj<3&&Number.isInteger(v.step)&&v.step>=0&&v.step<=11}
const roomNames={school:'Sound School',cellar:'The Cellar',depot:'The Depot'}
const pairIds=r=>crate.slice(rooms[r],rooms[r]+2).map(t=>t.id)
const empty14=()=>({ids:[],pending:[]})
let library14=empty14(),mock14=empty14()
function merge14(src,target=library14){
 for(const [k,list] of [['ids',crate.map(t=>t.id)],['pending',Object.keys(rooms)]]){
  if(Array.isArray(src?.[k]))for(const x of src[k])if(list.includes(x)&&!target[k].includes(x))target[k].push(x)
 }
 target.pending=target.pending.filter(r=>!pairIds(r).some(x=>target.ids.includes(x)))
}
function book14(){return sandbox?mock14:library14}
function owned14(){return crate.flatMap((t,i)=>book14().ids.includes(t.id)?[i]:[])}
function persist14(){
 if(sandbox||visitSession||!career15.ready())return
 merge14(read14(collectionKey));if(!write14(collectionKey,library14))return
 if(save){save.collection=structuredClone(library14);checkpoint()}
}
function award14(room,stars){
 if(visitSession||(!sandbox&&!career15.ready()&&!career15.temporary())||!Object.hasOwn(rooms,room)||![1,2,3].includes(stars))return
 merge14(stars===3?{ids:pairIds(room)}:{pending:[room]},book14());persist14()
}
function claim14(room,id){
 if(visitSession||(!sandbox&&!career15.ready()&&!career15.temporary()))return
 const book=book14()
 if(!book.pending.includes(room)||!pairIds(room).includes(id))return
 merge14({ids:[id]},book);persist14()
}
function offer14(room,back){
 if(!book14().pending.includes(room))return
 modal('Pick one record','Keep one now. Earn three stars to collect both.',
  ...pairIds(room).map((id,j)=>['Track '+'AB'[j],()=>{claim14(room,id);panel.replaceChildren();back()}]),['Later',()=>{panel.replaceChildren();back()}])
}
merge14(read14(collectionKey));merge14(save?.collection)
for(const k of slots14){const v=read14(k);if(valid14(v))merge14(v.collection)}
for(const [r,n] of [['cellar',save?.best],['depot',save?.record]])if(n>0)merge14(n>=3?{ids:pairIds(r)}:{pending:[r]})
function saveSlots14(message=''){
 if(sandbox||visitSession)return
 if(!career15.ready())return modal('Story saves paused',career15.message(),['Back',options],['Reload',()=>location.reload()])
 const list=slots14.map((k,i)=>{
  const v=read14(k),ok=valid14(v),label='Slot '+(i+1)
  return [label+' · '+(ok?names[v.dj]+' / '+storySteps[v.step]:'Empty'),()=>{
   const actions=[['Back',()=>saveSlots14()]]
   if(save)actions.push([ok?'Overwrite slot':'Save here',()=>{
    const saved=write14(k,{...save,collection:library14})
    saveSlots14(saved?label+' saved':'Storage unavailable')
   }])
   if(ok)actions.push(['Load slot',()=>{
    if(!career15.ready())return saveSlots14()
    const book=structuredClone(library14)
    merge14(v.collection,book)
    const restored={...v,collection:book}
    if(!write14(key,restored))return saveSlots14()
    merge14(book);save=restored;dj=v.dj
    write14(collectionKey,library14);sound();resume()
   },'primary'])
   modal(label,ok?'Load replaces your current story checkpoint. Earned records stay in your crate.':save?'Save your story checkpoint here.':'Start a story before saving.',...actions)
  }]
 })
 modal('Story saves',message||'Automatic checkpoints · three manual slots · one permanent crate',...list,['Back',options])
}
let preview14,previewToken=0
function stopPreview14(){
 previewToken++
 if(preview14){preview14.stop();preview14=null}
}
async function previewRecord14(n,el){
 const was=preview14&&el.dataset.play==='yes'
 stopPreview14()
 for(const b of document.querySelectorAll('[data-play]')){b.dataset.play='';b.textContent='Listen'}
 if(was||!owned14().includes(n))return
 sound();const token=previewToken
 trim14([n]);el.textContent='…'
 try{
  const t=await fetch14(n)
  if(token!==previewToken)return
  const src=preview14=ac.createBufferSource(),gain=ac.createGain(),now=ac.currentTime
  src.buffer=t.buffer;src.connect(gain).connect(ac.destination)
  gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.68,now+.03)
  gain.gain.setValueAtTime(.68,now+14.7);gain.gain.linearRampToValueAtTime(0,now+15)
  src.onended=()=>{if(token===previewToken){preview14=null;el.textContent='Listen';el.dataset.play=''}}
  src.start(now,t.cue,15);el.textContent='Stop';el.dataset.play='yes'
 }catch{el.textContent='Retry'}
}
function recordBox(){
 clear();mode='records'
 const ids=owned14(),picks=[],shelf=document.createElement('div')
 shelf.className='records vault'
 shelf.innerHTML='<header><strong>Record Crate</strong><span>'+ids.length+' / '+crate.length+' owned</span></header><div></div><footer></footer>'
 ui.append(shelf);btn(shelf.firstChild,'Back',title)
 const grid=shelf.children[1],foot=shelf.lastChild
 for(const [room,label] of Object.entries(roomNames)){
  const card=document.createElement('article');grid.append(card)
  card.innerHTML='<h3>'+label+'</h3>'
  for(const j of [0,1]){
   const n=rooms[room]+j,track=crate[n],line=document.createElement('div')
   card.append(line)
   if(!ids.includes(n)){line.innerHTML='<span>▣ &nbsp; Track '+'AB'[j]+'<small>Locked</small></span>';continue}
   const select=btn(line,'',()=>{
    if(picks.includes(n))picks.splice(picks.indexOf(n),1)
    else{if(picks.length===2)picks.shift();picks.push(n)}
    for(const b of grid.querySelectorAll('[data-track]')){
     const i=picks.indexOf(+b.dataset.track);b.setAttribute('aria-pressed',i>=0);b.querySelector('b').textContent='AB'[i]||'+'
    }
    mix.disabled=picks.length!==2
   })
   select.dataset.track=n;select.innerHTML='<b>+</b> '+(track.name||track.title)+'<small>'+track.bpm+' · '+track.key+'</small>'
   btn(line,'Listen',e=>previewRecord14(n,e.currentTarget)).dataset.play=''
  }
  if(book14().pending.includes(room))btn(card,'Choose record',()=>offer14(room,recordBox))
  else if(room==='school')btn(card,'Call & reply',()=>{sound();openDeck('reply')})
  else if(save&&(room==='cellar'?save.best:save.record))btn(card,'Replay set',()=>{sound();replay14=true;openDeck(room==='cellar'?'live':'duel')})
  else card.insertAdjacentHTML('beforeend','<small>Earn stars in story</small>')
 }
 const note=document.createElement('span');note.textContent=ids.length>=2?'Select two titles in deck order.':'Earn ★ to choose one · ★★★ for both';foot.append(note)
 btn(foot,'Sound School',()=>{sound();openDeck('school')})
 const mix=btn(foot,'Mix A + B',()=>start14([...picks,...ids.filter(n=>!picks.includes(n))],'practice'),'primary');mix.disabled=true
}
let replay14=false
