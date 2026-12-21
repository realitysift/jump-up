function exercise(){
 const counts={},failures={}
 function check(kind,ok){
  counts[kind]=(counts[kind]||0)+1
  if(!ok)failures[kind]=(failures[kind]||0)+1
 }
 function roomTest(w,h,portrait){
  let innerWidth=portrait?h:w,innerHeight=portrait?w:h
  const handlers={}
  const window={addEventListener(k,f){handlers[k]=f}},document={...window,hidden:false}
  const addEventListener=window.addEventListener,removeEventListener=(k,f)=>{if(handlers[k]===f)delete handlers[k]}
  const panel={childElementCount:0},stage={clientHeight:h},pin={},hero={classList:{add(){},remove(){}}}
  const stick={hidden:true,style:{},firstChild:{style:{}}},ids=new Set()
  let mode='world',walk=null,x=.32,y=.89,lead=0,face=1,place=0,focus=x,ratio=1
  const nia={hidden:true},npcX=()=>.52,position=()=>{}
  const room={getBoundingClientRect:()=>({top:0,left:0,width:innerWidth,height:innerHeight,right:innerWidth})}
  let failure=''
  const scene={isConnected:true,hasPointerCapture:id=>ids.has(id),releasePointerCapture:id=>ids.delete(id),
   setPointerCapture(id){
    if(failure==='throw')throw Error('pointer ended')
    if(!failure)ids.add(id)
   }}
  const $=()=>scene
  const stopRail=()=>{},muted=false,low=false,sandbox=true,save=null,hasResult=()=>false
  const career15={message:()=>''},title=()=>{},full=()=>{},modal=()=>{panel.childElementCount=1}
  /*ROOM*/
  /*MENU*/
  const point=(u,id=1,onPin=false)=>({pointerId:id,clientX:portrait?h-120:u,clientY:portrait?u:120,
    target:{closest:()=>onPin?pin:null},button:0})
  const down=(onPin=false,id=1)=>ground.onpointerdown(point(100,id,onPin))
  const drag=(id=1)=>ground.onpointermove(point(175,id))
  const up=(u=175,id=1)=>ground.onpointerup(point(u,id))
  const frame=()=>analog(.016)
  function fresh(){
   resetMotion();walk=null;x=.32;y=.89;ids.clear();failure=''
   innerWidth=portrait?h:w;innerHeight=portrait?w:h
   panel.childElementCount=0;document.hidden=false;mode='world'
  }
  for(const cause of ['rotate','resize','lost','hidden','menu']){
   function interrupt(){
    // Delay notifications so the next frame, movement or release occurs first.
    if(cause==='rotate')[innerWidth,innerHeight]=[innerHeight,innerWidth]
    if(cause==='resize')innerHeight-=14
    if(cause==='lost')ids.clear()
    if(cause==='hidden')document.hidden=true
    if(cause==='menu')panel.childElementCount=1
   }
   for(const fromPin of [false,true]){
    fresh();down(fromPin);drag();frame()
    check('start',x>.32&&!stick.hidden&&ids.has(1))
    const before=x
    interrupt();frame()
    check('drift',x===before&&touch===null&&stick.hidden&&vx===0&&vy===0)
    up();check('noRoute',walk===null)
    fresh();down(fromPin);drag();interrupt();drag()
    check('move',touch===null&&stick.hidden)
   }
   fresh();down();interrupt();up(100)
   check('ghostTap',walk===null&&touch===null&&stick.hidden)
   if(cause!=='hidden'&&cause!=='menu'){
    fresh();down();drag();interrupt();down(false,2);drag(2)
    check('reacquire',touch?.id===2&&ids.has(2))
   }
  }
  for(const fail of ['throw','ignore']){
   fresh();move(.56,.91);const route=walk
   failure=fail
   let threw=false
   try{down()}catch{threw=true}
   check('failedCapture',!threw&&walk===route&&touch===null&&stick.hidden)
   failure='';down(false,2);drag(2);frame()
   check('retry',touch?.id===2&&x>.32)
   fresh();down(true);failure=fail;threw=false
   try{drag()}catch{threw=true}
   check('pinFailure',!threw&&stick.hidden&&touch===null)
  }
  // The game skips its movement tick while the story menu is open.
  fresh();down();drag();frame()
  const beforeMenu=x
  options();panel.childElementCount=0;frame()
  check('resume',touch===null&&x===beforeMenu&&stick.hidden&&vx===0)
  fresh();down();options();up(101);check('panelTap',!walk)
  fresh();down();up(165);check('flick',!walk&&stick.hidden)
  fresh();down();up(102);check('tap',walk?.route.length===1&&!handlers.pagehide)
  fresh();down(true);up(100);check('pin',!walk&&stick.hidden)
  fresh();down(true);drag();ground.onlostpointercapture(point(175));frame()
  check('handoff',x>.32&&touch?.id===1)
  ground.onpointercancel(point(175,3));up(175,2);check('foreign',touch?.id===1)
  ground.onpointercancel(point(175));check('cancel',touch===null&&stick.hidden&&!handlers.pagehide)
  // The change must not alter scripted routes or normal movement around Nia.
  for(const dir of [1,-1]){
   fresh();nia.hidden=false;x=dir>0?.23:.78
   let reached=0
   const dest=dir>0?.8:.22
   move(dest,.89,()=>reached++)
   let collision=false
   for(let i=0;i<600&&walk;i++){
    follow(.016)
    if(blocked(x,y))collision=true
   }
   check('route',!collision&&reached===1&&x===dest&&y===.89)
   fresh();x=dir>0?.40:.64
   down();ground.onpointermove(point(100+70*dir))
   for(let i=0;i<80;i++)frame()
   check('collision',!blocked(x,y)&&Math.abs(x-.52)<.09)
   nia.hidden=true
  }
  for(const event of ['blur','resize','visibilitychange','pagehide']){
   fresh();down();drag();frame()
   if(event==='visibilitychange')document.hidden=true
   handlers[event]?.()
   check('cleanup',touch===null&&vx===0&&stick.hidden&&!handlers.pagehide)
  }
 }
 for(const [w,h] of [[844,390],[568,320]])for(const portrait of [false,true])roomTest(w,h,portrait)
 return JSON.stringify({counts,failures})
}
