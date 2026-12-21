  const coach={},config={},xf=$('#xf'),help={},align=()=>{},energy=()=>{},finish=()=>{}
  const button=(i,n)=>sections[i].querySelectorAll('button')[n]
  let shown,go,message,mark,progress
  function hint(t,el=null,p=0){message=t;mark=el;progress=p}
  function card(i,cb){shown=i;go=cb;blocked=true}
  const outputGate={gain:{}},point=()=>{},box={firstChild:{after(){}}},pauseButton={}
  const material=[[],[],[],[],['','demo']]
  let back
  function sheet(title,options){back=options[0][1]}
  document.body={hasAttribute:()=>false}
  const done={then(f){f();return this},catch(){return this}}
  ctx.suspend=()=>{ctx.state='suspended';return done}
  ctx.resume=()=>{ctx.state='running';return done}
  let stateChange
  ctx.addEventListener=(name,f)=>{if(name==='statechange')stateChange=f}
  /*events*/
  /*paired*/
  /*lesson*/
  /*frame*/
  const driving=false
  const tick=seconds=>{ctx.currentTime+=seconds;frame()}
  const beat=60/174
  result.early??=0;result.recovered??=0;result.controls??=0;result.pending??=0
  for(const x of [38,50,62])for(const gap of [.139,2]){
   for(const kind of ['hidden','parent','pilot','nested','help','os','osFrame','draw']){
    const tag=[slot,x,gap,kind].join('/')
    let frozenPilot=false
    window.simHold14=()=>frozenPilot
    // Model audio time advancing before the asynchronous suspend takes effect.
    ctx.suspend=()=>{if(ctx.state==='running')ctx.currentTime+=gap;ctx.state='suspended';return done}
    part=4;blocked=paused=false;paired(x)
    tick(.1);tick(3.9*beat)
    need(part===4&&Math.abs(progress-.975)<1e-6,'setup '+tag)
    if(kind==='draw'){
     tick(gap);need(part===5,'valid audio lost '+tag);result.controls++;continue
    }
    result.trials++
    if(kind==='help'){showHelp();back()}
    else if(kind.startsWith('os')){
     ctx.state='interrupted';stateChange()
     if(kind==='osFrame'){
      tick(0)
      if(inMiddle===null)need(mark===help&&message.includes('Back to decks'),'recovery hint '+tag)
     }
     ctx.state='running';stateChange()
    }else{
     document.hidden=kind==='hidden'||kind==='nested'
     frozenPilot=kind==='pilot';paused=kind==='parent'
     interruptAudio()
     need(outputGate.gain.value===0,'gate '+tag)
     if(kind==='nested'){
      paused=true;interruptAudio();document.hidden=false;interruptAudio()
      need(ctx.state==='suspended'&&outputGate.gain.value===0,'nested '+tag)
     }
     document.hidden=paused=frozenPilot=false;interruptAudio()
     need(outputGate.gain.value===1,'reopen '+tag)
    }
    tick(.05)
    need(ctx.state==='running'&&a.running&&b.running&&+xf.value===x,'transport '+tag)
    if(part===5){result.early++;continue}
    need(part===4&&progress===0&&message.includes('beat 1'),'restart '+tag)
    tick(3.99*beat);need(part===4&&message.includes('beat 4'),'short '+tag)
    tick(.02);need(part===5,'late '+tag)
    tick(.02);need(message.includes('right'),'prompt '+tag)
    result.recovered++
    if(kind==='parent'){
     // The context can report running before the gate reopens.
     part=4;paired(x);tick(.1);tick(3.9*beat)
     const resume=ctx.resume
     let release
     ctx.resume=()=>{ctx.state='running';return {then(fn){release=fn;return done}}}
     paused=true;interruptAudio();paused=false;interruptAudio()
     tick(2)
     need(outputGate.gain.value===0&&part===4&&inMiddle===null&&message.includes('Waiting'),'pending '+tag)
     ctx.resume=resume;release();tick(.05)
     need(outputGate.gain.value===1&&progress===0,'release '+tag)
     tick(4.01*beat);need(part===5,'post-resume '+tag)
     result.pending++
    }
   }
  }
 }
 const {trials,early,recovered,controls,pending}=result
 return JSON.stringify({trials,early,recovered,controls,pending})
}
