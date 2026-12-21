function exercise(){
 const need=(b,s)=>{if(!b)throw Error(s)}
 function hub(){
  const handlers=new Map()
  return {addEventListener(k,f){if(!handlers.has(k))handlers.set(k,new Set());handlers.get(k).add(f)},
   removeEventListener(k,f){handlers.get(k)?.delete(f)},
   emit(k){for(const f of [...(handlers.get(k)||[])])f({type:k})},
   count(){return [...handlers.values()].reduce((v,s)=>v+s.size,0)}}
 }
 function element(){
  const ids=new Set(),classes=new Set()
  return {isConnected:true,children:[],attrs:{},dataset:{},firstChild:{style:{setProperty(){}}},lastChild:{},
   setAttribute(k,v){this.attrs[k]=String(v)},
   append(...items){this.children.push(...items)},replaceChildren(){this.children=[]},
   classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),toggle(){},contains:k=>classes.has(k)},
   setPointerCapture(id){if(this.fail==='throw')throw Error('inactive pointer');if(!this.fail)ids.add(id)},
   releasePointerCapture(id){ids.delete(id)},hasPointerCapture:id=>ids.has(id)}
 }
 function fixture(){
  const parent={...hub(),innerWidth:844,innerHeight:390}
  parent.matchMedia=query=>{
   need(query==='(orientation: portrait)','unexpected query')
   return {get matches(){return parent.innerHeight>=parent.innerWidth}}
  }
  let observed=0,controls=0,targetsChanged=0
  const window={...hub(),parent,innerWidth:844,innerHeight:390,observeDeck18(){observed++},r9Watch:{transport(){},controls(){controls++}}}
  const document={...hub(),hidden:false,createElement:element}
  const nodes={'#xf':{value:50},'#bands':element(),'#page':element(),'#eq':element()},$=id=>nodes[id]
  const ctx={currentTime:1,sampleRate:48000,state:'running',close(){this.state='closed'}},outputGate={gain:{}}
  const param=()=>({setTargetAtTime(v,t,c){need(Number.isFinite(v)&&t===1&&c===.009,'automation');this.v=+v.toFixed(6);targetsChanged++}})
  const node=()=>({gain:param(),frequency:param()})
  const decks=[0,1].map(()=>({fade:node(),volume:node(),trim:node(),wet:node(),nodes:[node(),node(),node(),node()]}))
  const run={eq:[],filt:[]}
  /*SOURCE*/
  return {parent,window,document,values,page,run,
   get:(i,k)=>nodes['#bands'].children[k%4].children[i*2],
   listeners:()=>window.count()+parent.count()+document.count(),
   snapshot:()=>JSON.stringify([values,run,observed,controls,targetsChanged,decks.map(d=>[d.volume.gain.v,d.trim.gain.v,d.nodes[3].frequency.v,d.wet.gain.v,...d.nodes.slice(0,3).map(n=>n.gain.v)])])}
 }
 function fire(el,type,id=1,dy=0,dx=0,button=0){
  el['onpointer'+type]({type:'pointer'+type,pointerId:id,clientX:100+dx,clientY:100-dy,button})
  if(type==='up'||type==='cancel')el.releasePointerCapture(id)
 }
 const faults={},normal=[],examples={}
 function count(k,ok){faults[k]=(faults[k]||0)+Number(!ok)}
 for(const i of [0,1])for(let k=0;k<7;k++){
  const start=[80,50,100,0,50,50,50][k],dy=start>70?-10:10
  function init(){
   const h=fixture();h.page(k>=4)
   const el=h.get(i,k)
   return {h,el,val:()=>h.values[i][k]}
  }
  for(const fail of ['throw','ignore']){
   const {h,el,val}=init()
   el.fail=fail
   try{fire(el,'down');count('exceptions',true)}catch{count('exceptions',false)}
   el.fail=null
   fire(el,'down',2);fire(el,'move',2,dy)
   count('unresponsive',val()!==start)
   fire(el,'up',2,dy)
   count('leakedAfterFailure',h.listeners()===0)
  }
  // Mouse IDs can be reused. A failed capture must not leave unset start coordinates.
  {
   const {h,el,val}=init()
   el.fail='throw'
   try{fire(el,'down',1)}catch(e){need(e.message==='inactive pointer','unexpected failure')}
   el.fail=null
   let rejected=false
   try{fire(el,'down',1);fire(el,'move',1,dy)}
   catch(e){need(e.message==='automation','unexpected error');rejected=true}
   count('nonFiniteAfterReuse',Number.isFinite(val()))
   count('invalidParameter',!rejected)
   if(Number.isFinite(val()))need(val()!==start,'did not reacquire')
   fire(el,'cancel',1)
  }
  for(const event of ['early','rotate','resize','blur','hide','pagehide','switch','retire','lost']){
   const {h,el,val}=init()
   fire(el,'down')
   if(event==='early'){h.parent.innerWidth=390;h.parent.innerHeight=844}
   if(event==='rotate'){h.parent.innerWidth=390;h.parent.innerHeight=844;h.parent.emit('resize')}
   if(event==='resize')h.window.emit('resize')
   if(event==='blur')h.window.emit('blur')
   if(event==='hide'){h.document.hidden=true;h.document.emit('visibilitychange')}
   if(event==='pagehide')h.window.emit('pagehide')
   if(event==='switch')h.page(k<4)
   if(event==='retire')h.window.retire19()
   if(event==='lost')el.releasePointerCapture(1)
   if(event!=='early'&&event!=='lost'){
    count('notReleased',h.listeners()===0&&!el.classList.contains('touching')&&!el.hasPointerCapture(1))
   }
   const before=h.snapshot()
   fire(el,'move',1,dy*12);fire(el,'up',1,dy*12)
   count(event,h.snapshot()===before)
   if(i===0&&k===4)examples[event]=[start,val()]
   count('cleanup',!el.classList.contains('touching')&&h.listeners()===0)
  }
  for(const interruption of ['blur','hide','rotate']){
   const {h,el,val}=init()
   fire(el,'down',1)
   if(interruption==='blur')h.window.emit('blur')
   if(interruption==='hide'){h.document.hidden=true;h.document.emit('visibilitychange');h.document.hidden=false}
   if(interruption==='rotate')h.parent.emit('resize')
   fire(el,'down',2);fire(el,'cancel',1);fire(el,'move',2,dy)
   count('nextGestureBlocked',val()!==start)
   fire(el,'up',2,dy)
   need(!h.listeners(),'restart leak')
  }
  for(const ending of ['cancel','up','lost']){
   const {h,el,val}=init()
   fire(el,'down',4)
   if(ending==='lost'){
    el.releasePointerCapture(4);el.onlostpointercapture({pointerId:4,type:'lostpointercapture'})
   }else fire(el,ending,4)
   fire(el,'down',4)
   el.onlostpointercapture({pointerId:4,type:'lostpointercapture'})
   fire(el,'move',4,dy)
   count('lostAfterReuse',val()!==start)
   fire(el,'cancel',4)
   need(!h.listeners(),'reuse listener')
  }
  for(const fine of [false,true])for(const v of [0,19,20,50,80,100]){
   const {h,el,val}=init()
   el.setValue(v)
   fire(el,'down');fire(el,'down',2);fire(el,'move',2,-40);fire(el,'cancel',2)
   need(val()===v,'foreign touch')
   if(fine)fire(el,'move',1,0,21)
   const seq=[]
   for(const y of [-47,-10,-1,0,1,9,26,55]){
    fire(el,'move',1,y)
    seq.push([val(),el.attrs['aria-valuenow'],el.attrs['aria-valuetext'],h.snapshot()])
   }
   fire(el,'up',1,55)
   el.onkeydown({key:'ArrowDown'});el.ondblclick()
   need(!el.classList.contains('touching')&&!h.listeners(),'leaked drag')
   normal.push([i,k,v,fine,seq,h.snapshot()])
  }
 }
 const pairs=[]
 for(const eq of [false,true])for(let k=eq?4:0;k<(eq?7:4);k++)for(let j=eq?4:0;j<(eq?7:4);j++){
  const h=fixture();h.page(eq)
  const a=h.get(0,k),b=h.get(1,j)
  fire(a,'down',1);fire(b,'down',2)
  fire(a,'move',1,k===2||k===0?-9:9)
  const step1=h.snapshot()
  fire(a,'cancel',1);fire(b,'move',2,j===2||j===0?-9:9)
  const step2=h.snapshot()
  need(step1!==step2,'second deck stuck')
  fire(b,'up',2,j===2||j===0?-9:9)
  need(!h.listeners(),'two-finger leak')
  pairs.push([k,j,step1,step2,h.snapshot()])
 }
 const h=fixture()
 for(let t=0;t<100;t++){
  const eq=t%2===0;h.page(eq)
  const keys=eq?[4,5,6]:[0,1,2,3]
  for(const i of [0,1])for(const k of keys)fire(h.get(i,k),'down',i*10+k)
  need(h.listeners()<=5,'multiple listener sets')
  if(t%3===0)h.page(!eq)
  else if(t%3===1)h.parent.emit('resize')
  else h.window.emit('blur')
  need(h.listeners()===0,'retained window references')
 }
 return JSON.stringify({faults,examples,normal,pairs})
}
