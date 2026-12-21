  let timer
  function setTimeout(f){timer=f;return 1}
  function clearTimeout(){timer=null}
  result.lifts??=0;result.missed??=0;result.guards??=0;result.stale??=0;result.replacements??=0
  const orientation={matches:false,addEventListener(){},removeEventListener(){}}
  window.matchMedia=()=>orientation
  const near=(a,b)=>Math.abs(a-b)<1e-8
  for(const i of [0,1]){
   const d=decks[i],el=sections[i],pad=el.querySelector('.disc')
   const g=el.querySelector('canvas').getContext(),[,play,cue]=el.querySelectorAll('button')
   const send=(type,x,pointerId=7)=>pad['on'+type]({type,pointerId,button:0,clientX:x+100})
   const down=()=>{d.seek(3,false);send('pointerdown',0);need(pad.hasPointerCapture(7),'capture')}
   const done=()=>need(!pad.hasPointerCapture(7)&&!heldPlatters.size,'leaked ownership')
   const view=()=>{d.draw();return g.cursor*pair[i].duration/500}
   for(const end of [-32,-4.5,4.5,32,0])for(const mid of [null,12,-12]){
    if(mid===null&&end===0)continue
    down()
    if(mid!==null)send('pointermove',mid)
    send('pointerup',end)
    done()
    const actual=d.position(),paint=view(),target=3+end*.004
    down()
    if(mid!==null)send('pointermove',mid)
    send('pointermove',end)
    const stamp=d.generation
    send('pointerup',end)
    done()
    need(near(d.position(),target)&&near(view(),target)&&stamp===d.generation,'reference or duplicate seek')
    result.lifts++
    if(!near(actual,target)||!near(paint,target))result.missed++
   }
   for(const mode of ['cancel','lost','hidden','foreign','detached','nocapture','idle','rotate','invalid']){
    down();send('pointermove',6)
    const stamp=d.generation
    if(mode==='foreign'){
     send('pointerup',40,11)
     need(pad.hasPointerCapture(7),'foreign release')
    }
    if(mode==='rotate')orientation.matches=true
    if(mode==='hidden')document.hidden=true
    if(mode==='detached')pad.isConnected=false
    if(mode==='lost'||mode==='nocapture')pad.releasePointerCapture(7)
    send(mode==='lost'?'lostpointercapture':mode==='cancel'?'pointercancel':'pointerup',
         mode==='foreign'||mode==='idle'?6:mode==='invalid'?NaN:40)
    orientation.matches=false;document.hidden=false;pad.isConnected=true
    done()
    need(stamp===d.generation&&near(d.position(),3.024),'guard '+mode)
    result.guards++
   }
   for(const action of ['cue','seek','load','pause'])for(const move of [false,true]){
    down();send('pointermove',8)
    if(action==='cue')cue.onclick()
    if(action==='seek')d.seek(1,false)
    if(action==='load')d.install(pair[i])
    if(action==='pause'){play.onclick();play.onclick()}
    const stamp=d.generation,pos=d.position()
    if(move)send('pointermove',12)
    send('pointerup',20)
    done()
    result.replacements++
    if(d.generation!==stamp||!near(d.position(),pos))result.stale++
   }
   // Two simultaneous owners. A tap on CUE on the other deck cannot cancel this one.
   const other=sections[1-i].querySelector('.disc')
   down()
   other.onpointerdown({pointerId:9,button:0,clientX:80})
   sections[1-i].querySelectorAll('button')[2].onclick()
   send('pointermove',6)
   send('pointerup',6)
   need(near(d.position(),3.024)&&other.hasPointerCapture(9),'deck isolation')
   other.onpointercancel({type:'pointercancel',pointerId:9})
   done()
   result.guards++
   play.onclick()
   const stamp=d.generation,start=d.position()
   send('pointerdown',0);send('pointermove',5)
   ctx.currentTime+=.1
   send('pointerup',35)
   done()
   const released=d.position()
   ctx.currentTime+=.1
   const normal=d.bpm/pair[i].bpm*.1
   need(!timer&&d.running&&d.generation===stamp&&near(released-start,normal*1.13)&&near(d.position()-released,normal),'playing bend')
   result.guards++
   cue.onclick()
  }
 }
 const {lifts,missed,guards,stale,replacements}=result
 return JSON.stringify({lifts,missed,guards,stale,replacements})
}
