// Engine-neutral host. Insert exact handler slices from the verified HTML.
function exercise(){
 const need=(ok,msg)=>{if(!ok)throw Error(msg)}
 const round=x=>Math.round(x*1e6)/1e6
 function target(){
  const captures=new Set()
  return {isConnected:true,releasePointerCapture(id){captures.delete(id)},setPointerCapture(id){captures.add(id)},hasPointerCapture(id){return captures.has(id)},
   drop(id){captures.delete(id);this.onlostpointercapture?.({pointerId:id,type:'lostpointercapture'})},
   style:{setProperty(){}},classList:{toggle(){},add(){},remove(){}},setAttribute(){},
   dataset:{},firstChild:{style:{setProperty(){}}},lastChild:{},closest:()=>null}
 }
 const point=(pointerId,clientX,clientY=100)=>({pointerId,clientX,clientY,button:0})
 const hub={addEventListener(){},removeEventListener(){}}
 const window={...hub},document={...hub,hidden:false,createElement:target}
 window.parent=window
 const ctx={state:'running'},outputGate={gain:{}}
 /*lifecycle*/
 /*catalogue*/
 function platter(i,playing,kind){
  const pad=target(),q=()=>pad,track={...catalogue[(kind==='live'?4:0)+i],buffer:{duration:160}}
  const bpm=i?track.bpm:174,base=bpm/track.bpm
  let source=playing?{playbackRate:{value:base}}:null,time=0,pos=track.cue,timer
  const play=target(),ctx={currentTime:0},sameRun19=()=>true
  const clearTimeout=()=>{timer=null},setTimeout=(fn,ms)=>{timer={fn,ms};return timer}
  window.name=kind
  /*transport*/
  /*platter*/
  return {pad,pending:()=>!!timer,replaceSource:()=>{generation++;source={playbackRate:{value:.9*base}}},value:()=>round(playing?source.playbackRate.value/base:(position()-track.cue)*1000),
    timeout:()=>{need(timer?.ms===95,'unexpected reset delay');const task=timer;timer=null;task.fn()}}
 }
 const matrix={firstWrong:0,firstReversed:0,firstZero:0,firstMagnitude:0,
               secondInterfered:0,ownerTests:0,foreignTests:0}
 let foreignLoss=0,lifecycleChecks=0
 const lifecycleFailures=[]
 function check(ok,key){lifecycleChecks++;if(!ok)lifecycleFailures.push(key)}
 for(const kind of ['live','duel'])for(const playing of [false,true])for(const i of [0,1]){
  const make=()=>platter(i,playing,kind),neutral=playing?1:0
  for(const sep of [-80,-20,-4,0,4,20,80])for(const dx of [-4,4])for(const first of [true,false]){
   const t=make(),a=point(7,100),b=point(19,100+sep)
   // Model implicit touch capture for BOTH fingers, even if a handler ignores a down.
   for(const p of first?[a,b]:[b,a]){
    t.pad.setPointerCapture(p.pointerId);t.pad.onpointerdown(p)
   }
   t.pad.onpointermove(point(7,100+dx))
   const actual=t.value(),expected=playing?round(1+dx*.026):dx*4
   if(first){
    matrix.ownerTests++
    if(actual!==expected){
     matrix.firstWrong++
     if(actual===neutral)matrix.firstZero++
     else if((actual-neutral)*(expected-neutral)<0)matrix.firstReversed++
     else matrix.firstMagnitude++
    }
   }else{
    matrix.foreignTests++
    if(actual!==neutral)matrix.secondInterfered++
    t.pad.onpointermove(point(19,100+sep+dx))
    check(t.value()===expected,'first still owns after ignored gesture')
   }
  }
  const a=point(7,100),b=point(19,160),move=point(7,104)
  const left=make(),right=platter(1-i,playing,kind)
  left.pad.onpointerdown(a);right.pad.onpointerdown(b)
  left.pad.onpointermove(move);right.pad.onpointermove(point(19,156))
  need(left.value()===(playing?1.104:16)&&right.value()===(playing?.896:-16),'two separate decks')
  if(playing){
   const t=make()
   t.pad.onpointerdown(a);t.pad.onpointermove(move);t.pad.onpointerdown(b);t.pad.drop(19)
   if(t.value()!==1.104)foreignLoss++
   t.timeout();need(t.value()===1,'95 ms recovery')
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
   const t=make(),p=t.pad
   p.onpointerdown(a);p.onpointermove(move)
   const delta=t.value()
   p['on'+type]?.({...b,type})
   check(t.value()===delta,'foreign '+type)
   if(type==='lostpointercapture')p.drop(7)
   // Check cleanup at the last move. A return to the start is a separate scrub in R23.
   else p['on'+type]?.({...(type==='pointerup'&&!playing?move:a),type})
   const stopped=playing?1:16
   check(t.value()===stopped&&!t.pending(),'cleanup '+type)
   p.onpointermove(point(7,140))
   check(t.value()===stopped,'stale move '+type)
   p.onpointerdown(b);p.onpointermove(point(19,156))
   check(t.value()===(playing?.896:0),'reacquire '+type)
   p.drop(7);check(t.value()===(playing?.896:0),'late loss '+type)
  }
  for(const fail of ['throw','ignored']){
   const t=make(),p=t.pad,save=p.setPointerCapture
   p.setPointerCapture=()=>{if(fail==='throw')throw Error('capture denied')}
   try{p.onpointerdown(a);check(true,'capture error')}catch{check(false,'capture error')}
   p.setPointerCapture=save;p.onpointerdown(b);p.onpointermove(point(19,164))
   check(t.value()===(playing?1.104:16),'recovery '+fail)
  }
  const t=make()
  t.pad.onpointerdown({...a,button:2});t.pad.onpointermove(move)
  check(t.value()===neutral,'secondary button')
  if(playing){
   const s=make()
   s.pad.onpointerdown(a);s.pad.onpointermove(move)
   s.pad.onlostpointercapture({...a,type:'lostpointercapture'})
   check(s.value()===1.104,'capture still active')
   s.replaceSource();s.timeout()
   need(s.value()===.9,'stale timer modified replacement')
  }
 }
 // Seeded input sequence with implicit touch capture, pointer ID reuse and independent decks.
 // The reference uses per-finger last positions, not the handler's stored x.
 const stress={steps:0,checks:0,disagreements:0,ownerMoves:0,otherMoves:0,dual:0,
  releases:0,cancels:0,losses:0,timeouts:0}
 let seed=0x72140
 function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n}
 for(const kind of ['live','duel'])for(const playing of [false,true]){
  for(let trial=0;trial<32;trial++){
   const d=[0,1].map(i=>({t:platter(i,playing,kind),owner:null,v:playing?1:0}))
   const touches=new Map()
   for(let n=0;n<96;n++){
    const id=random(5),action=random(12),held=touches.get(id)
    stress.steps++
    if(!held){
     const deck=d[random(2)],x=60+random(121)
     touches.set(id,{deck,x})
     deck.t.pad.setPointerCapture(id);deck.t.pad.onpointerdown(point(id,x))
     if(deck.owner===null)deck.owner=id
    }else{
     const {deck}=held,t=deck.t,p=t.pad
     if(action<7){
      const dx=random(33)-16
      held.x+=dx;p.onpointermove(point(id,held.x))
      if(deck.owner===id){
       deck.v=playing?round(1+Math.max(-.32,Math.min(.32,dx*.026))):deck.v+dx*4
       stress.ownerMoves++
      }else stress.otherMoves++
     }else if(playing&&action===7){
      if(t.pending()){t.timeout();stress.timeouts++}
      deck.v=1
     }else{
      if(action===8){p.onpointercancel?.(point(id,held.x));stress.cancels++}
      else if(action===9)stress.losses++
      else {p.onpointerup?.(point(id,held.x));stress.releases++}
      p.drop(id);touches.delete(id)
      if(deck.owner===id){deck.owner=null;if(playing)deck.v=1}
     }
    }
    if(d.every(deck=>deck.owner!==null))stress.dual++
    for(const deck of d){stress.checks++;if(deck.t.value()!==deck.v)stress.disagreements++}
   }
  }
 }
 const values=[[80,50,100,0,50,50,50],[80,50,100,0,50,50,50]],mix=()=>{}
 /*dial*/
 let dials=0
 for(const i of [0,1])for(const k of [4,5,6]){
  const el=dial('EQ',i,k)
  el.onpointerdown(point(11,100));el.onpointerdown(point(12,100))
  el.onpointermove(point(12,100,80));el.onpointercancel(point(12,100,80))
  need(values[i][k]===50,'EQ moved by other')
  el.onpointermove(point(11,100,90));need(values[i][k]===71,'EQ lost owner')
  el.onpointercancel(point(11,100,90));el.onpointermove(point(11,100,70))
  need(values[i][k]===71,'EQ cancel');dials++
 }
 return JSON.stringify({stress,matrix,foreignLoss,lifecycleChecks,lifecycleFailures,dials,street:streetCases(target,point,round,need)})
}
function streetCases(target,point,round,need){
 let innerWidth=844,innerHeight=390,mode='world',next,radar
 const groundEl=target(),$=()=>groundEl,stick=target(),hero=target(),stage={clientHeight:390}
 const listeners=new Map(),addEventListener=(k,fn)=>{if(!listeners.has(k))listeners.set(k,new Set());listeners.get(k).add(fn)}
 const removeEventListener=(k,fn)=>listeners.get(k)?.delete(fn)
 const send=k=>listeners.get(k)?.forEach(fn=>fn())
 const window={addEventListener},document={addEventListener,removeEventListener,hidden:false}
 const panel={childElementCount:0}
 let walk,labPanel=null,film=null
 /*movement*/
 /*blocks*/
 const canvas=target(),hud={...target(),parentElement:target(),previousElementSibling:{}}
 const section={firstChild:canvas,clientWidth:844,clientHeight:390,querySelector:s=>s==='b'?hud:target()}
 const c=new Proxy({measureText:t=>({width:t.length*8})},{get:(o,k)=>o[k]??(()=>{})})
 canvas.getContext=()=>c;document.createElement=()=>section
 const title=()=>{},ui={append(){}},clear=()=>{},volume=()=>{},save={step:2},dj=0
 const decodedLine=()=>({then(){}}),opponent=()=>1,buildStreet=()=>({walls:[]})
 const sheets=[],Image=class{},devicePixelRatio=2,reduce=true,lerp11=(a,b,t)=>a+(b-a)*t
 const requestAnimationFrame=fn=>{next=fn;return 1},cancelAnimationFrame=()=>{}
 const btn=(el,label,fn)=>{const b={click:()=>fn({detail:0})};if(label==='Map')radar=b;return b}
 /*district*/
 const p=(id,x,y)=>({...point(id,x,y),target:ground})
 ground.onpointerdown(p(1,90,100));ground.onpointermove(p(1,160,100))
 ground.onpointercancel(p(2,90,100));need(touch?.ax>0,'world foreign cancel')
 send('resize');need(touch===null&&stick.hidden,'world resize')
 // Guest street avoids the automatic career cutscene near Rewind.
 visitSession={};street({x:550,y:600});next(16)
 const {lead,go,places,stats,update}=district
 const down=()=>{canvas.onpointerdown(p(1,100,120));canvas.onpointermove(p(1,180,120));need(!stick.hidden,'no drag')}
 const advance=()=>{const x=lead.x;for(let n=0;n<10;n++)update(.016);return round(lead.x-x)}
 const failures=[]
 let checks=0
 const check=(ok,key)=>{checks++;if(!ok)failures.push(key)}
 const fresh=()=>{district.reset();Object.assign(lead,{x:550,y:600})}
 down();const normal=advance();need(normal>0,'street control')
 canvas.onpointercancel(p(1,180,120));need(advance()===0&&stick.hidden,'owner cancel')
 let foreign
 for(const event of ['pointerup','pointercancel','lostpointercapture']){
  fresh();down();canvas.onpointerdown(p(2,210,130))
  canvas['on'+event]({...p(2,210,130),type:event})
  const movement=advance()
  if(event==='pointercancel')foreign=movement
  check(movement===normal&&!stick.hidden,'foreign '+event)
 }
 fresh();go(places[3]);const queue=stats().path;need(queue>0,'route setup')
 canvas.onpointercancel(p(99,200,140))
 const routeLost=Number(queue!==stats().path)
 fresh();go(places[3]);send('resize')
 check(stats().path===queue,'route across resize')
 canvas.onpointerdown(p(1,100,120));canvas.onpointercancel(p(1,100,120))
 check(stats().path===queue,'tap cancelled during route')
 fresh();down();[innerWidth,innerHeight]=[innerHeight,innerWidth];send('resize');next(32)
 const rotated=advance(),hidden=stick.hidden
 canvas.onpointermove(p(1,240,120));canvas.onpointerup(p(1,240,120))
 check(advance()===0&&!stats().path,'stale move or tap after resize')
 send('blur');need(advance()===0&&stick.hidden,'blur')
 down();section.clientWidth=800;next(48);need(advance()===0&&stick.hidden,'size change')
 section.clientWidth=844;next(64)
 fresh();down();canvas.drop(1);check(advance()===0&&stick.hidden,'owner capture lost')
 fresh();down();send('visibilitychange');check(advance()===0&&stick.hidden,'hidden')
 for(const kind of ['throw','ignored']){
  fresh();const saveCapture=canvas.setPointerCapture
  canvas.setPointerCapture=()=>{if(kind==='throw')throw Error('denied')}
  try{canvas.onpointerdown(p(88,110,120));check(true,'capture error')}catch{check(false,'capture error')}
  canvas.setPointerCapture=saveCapture
  canvas.onpointerdown(p(1,100,120));canvas.onpointermove(p(1,180,120))
  check(!stick.hidden,'recovery '+kind)
 }
 fresh()
 let routes=0
 for(const hz of [20,60,120])for(const a of places)for(const b of places){
  Object.assign(lead,{x:a.x,y:a.y});go(b);need(stats().path>0,'unreachable')
  for(let n=0;stats().path&&n<30*hz;n++){
   update(1/hz);need(pavement(lead.x,lead.y),'inside wall')
  }
  need(!stats().path&&lead.x===b.x&&lead.y===b.y,'stuck');routes++
 }
 let taps=0
 for(const portrait of [false,true]){
  innerWidth=portrait?390:844;innerHeight=portrait?844:390
  for(const dest of places){
   radar.click();need(stats().large,'open')
   const m=district.mapBox(),s=Math.max(390/460,844/1250)
   const u=(m.x+dest.x*m.k)*s,v=(m.y+dest.y*m.k)*s
   const tap=portrait?p(7,innerWidth-v,u):p(7,u,v)
   canvas.onpointerdown(tap);canvas.onpointerup(tap)
   need(!stats().large&&stats().path,'tap')
   for(let n=0;stats().path&&n<1800;n++)update(1/60)
   need(lead.x===dest.x&&lead.y===dest.y,'wrong map destination');taps++
  }
 }
 district.close()
 check(listeners.get('resize').size===1,'listener cleanup')
 return {normal,foreign,rotated,hidden,routeLost,checks,failures,routes,taps}
}
