  if(!result.leaks)result.leaks={reverse:0,pointerup:0,pointercancel:0,lostpointercapture:0,expiry:0,seek:0}
  result.missed??=0
  let timer=null,observations=0
  const setTimeout=(fn,ms)=>timer={fn,deadline:ctx.currentTime+ms/1000}
  const clearTimeout=id=>{if(timer===id)timer=null}
  if(!lesson)window.observeDeck18=()=>observations++
  /*events*/
  /*paired*/
  /*lesson*/
  /*frame*/
  const beat=60/174
  for(const i of [0,1])for(const direction of [-1,1]){
   const disc=sections[i].querySelector('.disc'),wave=sections[i].querySelector('canvas')
   wave.getBoundingClientRect=()=>({top:0,left:0,width:500,height:80})
   const point=x=>({pointerId:4,clientX:x,button:0})
   const down=()=>disc.onpointerdown(point(100))
   const move=x=>disc.onpointermove(point(100+direction*x))
   const finish=type=>{disc['on'+type]({...point(100),type});need(!disc.hasPointerCapture(4),'capture leaked')}
   if(!lesson){
    paired(50);ctx.currentTime+=.1
    const before=observations
    down();move(14);finish('pointerup')
    need(observations===before,'observer called outside lesson')
    decks[i].seek(decks[i].position(),true)
    need(observations===before+1,'duplicate transport feedback outside lesson')
    continue
   }
   const gap=()=>decks[i].beat()-decks[1-i].beat()
   function trial(type,span,visible){
    part=4;paired(50)
    const start=ctx.currentTime+.1
    const at=n=>{ctx.currentTime=start+n*beat;need(!timer||ctx.currentTime<=timer.deadline+1e-9,'late timer')}
    at(0);frame();at(3);frame()
    need(Math.abs(streak-3)<1e-6,'initial count')
    down();move(14)
    if(type==='expiry'){
     at(3+span-.095/beat);move(28)
    }else{at(3+span/2);move(28)}
    at(3+span)
    const peak=gap(),broken=Math.abs(peak)>.1
    need(Math.abs(peak-direction*span*.32)<1e-9,'peak mismatch')
    if(visible)frame()
    function checkEvent(){
     if(!visible&&broken&&inMiddle!==null)result.missed++
     if(!broken)need(inMiddle!==null,'lost valid hold')
    }
    if(type==='reverse'){
     move(14);checkEvent();at(3+1.5*span);move(0);at(3+2*span);finish('pointerup')
    }else{
     if(type==='expiry'){
      const ticket=timer;timer=null;ticket.fn()
      finish('pointerup')
     }else if(type==='lostpointercapture'){
      disc.releasePointerCapture(4);finish(type)
     }else if(type!=='seek')finish(type)
     if(type!=='seek')checkEvent()
     // Wave tap restores alignment before the next frame.
     wave.onpointerdown({clientX:500*(.4-gap()/8),clientY:5})
     if(type==='seek'){checkEvent();finish('pointerup')}
    }
    need(!timer&&Math.abs(gap())<1e-9,'recovery mismatch')
    at(4.01);frame()
    result.trials++
    if(!broken){if(part!==5)result.falseReset++;return}
    if(part===5){result.leaks[type]++;return}
    need(part===4&&streak===0,'count not restarted')
    at(7.95);frame();need(part===4,'early advance')
    at(8.02);frame();need(part===5,'failed to recover')
    result.recovered++
   }
   for(const type of ['reverse','pointerup','pointercancel','lostpointercapture','expiry','seek']){
    for(const visible of [false,true]){
     for(const span of [.30,.32,.40])trial(type,span,visible)
     if(type!=='expiry')trial(type,.20,visible)
    }
   }
  }
 }
 return JSON.stringify({trials:result.trials,missed:result.missed,leaks:result.leaks,falseReset:result.falseReset,recovered:result.recovered})
}
