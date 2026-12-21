  const coach={},config={},xf=$('#xf'),help={},align=()=>{},energy=()=>{},finish=()=>{}
  const button=(i,n)=>sections[i].querySelectorAll('button')[n]
  let shown,go,message,mark,progress
  function hint(t,el=null,p=0){message=t;mark=el;progress=p}
  function card(i,cb){shown=i;go=cb;blocked=true}
  const outputGate={gain:{}},point=()=>{},box={firstChild:{after(){}}},pauseButton={}
  const material=[[],[],['','demo']]
  let back
  function sheet(title,options){back=options[0][1]}
  document.body={hasAttribute:()=>false}
  const done={then(f){f();return this},catch(){return this}}
  ctx.suspend=()=>{ctx.state='suspended';return done}
  ctx.resume=()=>{ctx.state='running';return done}
  /*events*/
  /*paired*/
  /*lesson*/
  /*frame*/
  const tap=(i,n)=>button(i,n).onclick()
  const tick=seconds=>{ctx.currentTime+=seconds;frame()}
  const cursor=()=>sections[0].querySelector('canvas').getContext().cursor
  result.guards??=0;result.early??=0;result.complete??=0
  function prepare(bpm){
   shown=0;blocked=false;part=0
   a.tempo(bpm);xf.value=0;values[0][0]=80;mix()
   tap(0,2);tap(1,2);tick(.05)
   tap(0,1);tick(.05);need(part===1,'first PLAY')
   tick(.1);tap(0,2);tick(.05);need(part===2,'CUE')
   tap(0,1)
  }
  for(const bpm of [100,174,204])for(const hz of [15,30,60,120])for(const delay of [.017,.139,2]){
   prepare(bpm)
   result.trials++
   tick(delay)
   if(shown===3&&!a.running){result.early++;continue}
   const origin=ctx.currentTime,start=cursor()
   need(!blocked&&a.running&&!b.running&&!mark&&message.includes('white line'),'preview cue')
   let moved=0
   while(!shown&&ctx.currentTime-origin<4){
    tick(1/hz)
    if(!blocked&&cursor()!==start)moved++
   }
   const duration=ctx.currentTime-origin
   need(duration>=240/bpm-1e-6&&duration<240/bpm+.15&&moved>=12,'duration or static waveform '+[bpm,hz,duration,moved])
   need(shown===3&&blocked&&!a.running&&!b.running&&Math.abs(a.beat())<.001,'speed card')
   blocked=false;go();tick(.05)
   need(a.running&&mark===button(1,3),'SYNC B')
   result.complete++
  }
  if(result.early)continue
  const vol=dial('VOL',0,0),xfTo=v=>{xf.value=v;xf.input()}
  for(const kind of ['cue','seek','pause','B','volume','fade','help','hidden','suspend','gap','loop','tempo']){
   prepare(174)
   if(kind==='loop')a.seek(a.atBeat(pair[0].loopBeats-3),true)
   tick(.05)
   for(let i=0;i<8;i++)tick(15/174)
   need(Math.abs(progress-.5)<1e-6,'half '+kind)
   if(kind==='cue'){tap(0,2);tick(.05);need(mark===button(0,1),'replay');tap(0,1)}
   if(kind==='pause'){tap(0,1);tap(0,1)}
   if(kind==='seek')a.seek(a.atBeat(18),true)
   if(kind==='B'){tap(1,1);tap(1,2)}
   if(kind==='volume'){vol.setValue(25);vol.setValue(80)}
   if(kind==='fade'){xfTo(90);xfTo(0)}
   if(kind==='help'){showHelp();tick(3);back()}
   if(kind==='hidden'){document.hidden=true;interruptAudio();tick(3);document.hidden=false;interruptAudio()}
   if(kind==='suspend'){ctx.state='suspended';tick(0);need(mark===button(0,1),'audio recovery');ctx.resume()}
   if(kind==='tempo')a.tempo(125)
   tick(kind==='gap'?2:.05)
   need(!blocked&&a.running&&part===2,'early '+kind)
   if(['gap','loop','tempo'].includes(kind))need(progress>=.5&&progress<=.625001,'jump '+kind)
   else need(progress===0,'did not reset '+kind+' '+progress)
   for(let i=0;i<21&&!blocked;i++)tick(15/a.bpm)
   need(shown===3&&blocked&&!a.running,'recover '+kind)
   result.guards++
  }
 }
 const {trials,early,complete,guards}=result
 return JSON.stringify({trials,early,complete,guards})
}
