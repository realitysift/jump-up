function exercise(){
 const result={trials:0,volume:0,other:0,falseReset:0,recovered:0}
 const need=(x,id)=>{if(!x)throw Error(id)}
 for(const name of ['live','duel','clinic','tempo','lesson']){
  const hub={addEventListener(){},removeEventListener(){}}
  const window={name,...hub},sections=[],controls={}
  const element=()=>{
   const kids={},g={clears:0,clearRect(){this.clears++},drawImage(){},
    fillRect(x,y,w){if(y===62&&w===3)this.cursor=x}}
   const captured=new Set()
   return {isConnected:true,setPointerCapture:id=>captured.add(id),releasePointerCapture:id=>captured.delete(id),
    hasPointerCapture:id=>captured.has(id),setAttribute(){},firstChild:{style:{setProperty(){}}},lastChild:{},
    addEventListener(k,f){this[k]=f},style:{setProperty(k,v){this[k]=v}},classList:{contains:()=>false,toggle(){},add(){},remove(){}},
    getContext:()=>g,querySelector:k=>kids[k]??=element(),
    querySelectorAll:k=>kids[k]??=Array.from({length:4},element),
    append(child){this.child=child},insertAdjacentElement(pos,el){sections.push(el)}}
  }
  window.parent=window
  const document={...hub,createElement:element,hidden:false,querySelector:()=>null},$=k=>controls[k]??=element()
  $('#xf').value=50
  const node=()=>({connect:next=>next,gain:{cancelScheduledValues(){},setTargetAtTime(v){this.target=v}},
   playbackRate:{},delayTime:{},Q:{},frequency:{setTargetAtTime(){}},start(){},stop(){},
   getFloatTimeDomainData(s){s.fill(signal)}})
  const ctx={state:'running',currentTime:1,sampleRate:48000,resume(){},
   createGain:node,createDelay:node,createBufferSource:node,createBiquadFilter:node,createAnalyser:node}
  const track=m=>({...m,buffer:{duration:m.duration,numberOfChannels:2,getChannelData:()=>new Float32Array(32)}})
  const pair=catalogue.slice(2,4).map(track),master=node(),run=null
  let last=0,signal=0,scheduled=null
  const tick18=()=>{},shadow9={frame(){}},selected18=true,frozen=false,school=null,host=null,
   performance18=false,guided=true,requestAnimationFrame=f=>{scheduled=f}

  /*deck*/
  /*dial*/
  const lesson=name==='lesson',clinic=name==='clinic',tempoLab=name==='tempo',duel=name==='duel',live=name==='live'||duel
  const config={},xf=$('#xf'),help={},align=()=>{},energy=()=>{},hint=()=>{},button=()=>{},finish=()=>{}
  const otherObserver=()=>{}
  if(!lesson)window.observeDeck18=otherObserver
  /*events*/
  /*paired*/
  /*lesson*/
  /*frame*/
  if(!lesson){
   need(window.observeDeck18===otherObserver,'observer replaced in '+name)
   part=2;attempted=true;xf.value=90;xf.input()
   need(lastCross!==null,'missed crossover')
   xf.value=50;xf.input();need(lastCross===null,'stuck crossover')
   continue
  }
  const beat=60/174
  for(const i of [0,1]){
   const d=decks[i],knob=dial('VOL',i,0),play=sections[i].querySelectorAll('button')[1]
   const point=v=>({pointerId:7,button:0,clientX:0,clientY:100+(80-v)/.95})
   function trial(kind,v,span,draw,interrupt){
    part=4;paired(50)
    const start=ctx.currentTime+.1
    const at=n=>{ctx.currentTime=start+n*beat}
    at(0);frame();at(3);frame()
    need(part===4&&Math.abs(streak-3)<1e-6,'start '+kind)
    at(3.1)
    const original=d.position()
    if(kind==='volume'){
     knob.onpointerdown(point(80));knob.onpointermove(point(v))
     need(values[i][0]===v&&d.volume.gain.target===v/100,'volume target')
    }else if(kind==='keyboard'){
     for(let j=0;j<11;j++)knob.onkeydown({key:'ArrowDown'})
     need(values[i][0]===25,'keyboard')
    }else if(kind==='tempo')d.tempo(v)
    else if(kind==='pause')play.onclick()
    else if(kind==='seek')d.seek(original+2*beat,true)
    else if(kind==='fader'){xf.value=v;xf.input()}
    if(draw)frame()
    at(3.1+span)
    if(kind==='volume'){
     knob.onpointermove(point(80));knob.onpointerup(point(80))
     need(values[i][0]===80&&!knob.hasPointerCapture(7),'restore')
    }else if(kind==='keyboard')knob.ondblclick()
    else if(kind==='tempo')d.tempo(174)
    else if(kind==='pause'||kind==='seek')d.seek(original+span*beat*174/d.original.bpm,true)
    else if(kind==='fader'){xf.value=50;xf.input()}
    at(4.01);frame()
    result.trials++
    if(interrupt){
     if(part===5){result[kind==='volume'?'volume':'other']++;return}
     need(part===4&&streak===0,'restart '+kind)
     at(7.95);frame();need(part===4,'early '+kind)
     at(8.02);frame();need(part===5,'recovery '+kind)
     result.recovered++
    }else if(part!==5)result.falseReset++
   }
   for(const v of [0,25,26,80])for(const span of [.1,.7])for(const draw of [false,true])
    trial('volume',v,span,draw,v<=25)
   for(const span of [.1,.7]){
    for(const action of ['pause','seek','keyboard'])trial(action,0,span,false,true)
    for(const v of [174.1,175])trial('tempo',v,span,false,v>174.1)
    for(const v of [37,38,62,63])trial('fader',v,span,false,v<38||v>62)
   }
  }
 }
 return JSON.stringify(result)
}
