  let driving=false
  const kind=name,done14=false,sec18=60/174,config={},xf=$('#xf'),help=element()
  let firstPreview=null,speedTime=null
  function hint(message){
   if(message.includes('white line')&&a.running&&!b.running&&cards.length===1){
    if(firstPreview===null)firstPreview=ctx.currentTime
    previewFrames++
   }
  }
  const align=()=>{},energy=()=>{},page=()=>{},Event=function(type){this.type=type}
  const button=(i,n)=>sections[i].querySelectorAll('button')[n]
  let stage=0,held=0,attempt=0,finished=0,plays=0,slow=false
  const cards=[],box={hidden:true}
  function finish(){finished++}
  let firstPlays=0,previewFrames=0
  const listeners=new Map()
  function clickable(el){
   el.animate=()=>{}
   el.addEventListener=(kind,fn)=>{need(kind==='click','unexpected event');listeners.set(el,fn)}
   el.click=()=>{
    if(el===button(0,1)){if(part===0)firstPlays++;else plays++}
    el.onclick();listeners.get(el)?.()
   }
   return el
  }
  clickable(help)
  for(const i of [0,1])for(const n of [1,2,3])clickable(button(i,n))
  document.querySelectorAll=()=>sections.map(el=>el.querySelector('input'))
  for(const el of [xf,...document.querySelectorAll()])el.dispatchEvent=e=>{el.oninput?.({target:el});el[e.type]?.()}
  function card(i,cb){
   const go=clickable({textContent:'Try it',onclick(){blocked=false;box.hidden=true;cb()}})
   if(i===3)speedTime=ctx.currentTime
   blocked=true;box.hidden=false;cards.push(i)
   box.querySelector=()=>({textContent:'lesson '+i})
   box.querySelectorAll=()=>[go]
  }
  /*drive*/
  /*reset*/
  /*events*/
  /*paired*/
  /*lesson*/
  /*frame*/
  /*listen*/
  result.pass??=0;result.stuck??=0;result.repeat??=0;result.failures??=[]
  // The real post-click listener must leave the human route draw-driven.
  const play=button(0,1)
  for(const step of [0,2]){
   part=step;reset();play.click();need(a.running&&part===step,'human PLAY')
   play.click();need(!a.running&&part===step,'human PAUSE')
  }
  // An ignored, blocked or inaudible PLAY cannot advance the diagnostic.
  driving=true
  for(const reason of ['card','paused','mute','fader','B','stopped']){
   reset();part=2
   if(reason==='card')blocked=true
   if(reason==='paused')paused=true
   if(reason==='mute')values[0][0]=25
   if(reason==='fader')xf.value=90
   if(reason==='B')button(1,1).click()
   if(reason==='stopped')a.seek(a.cue,true)
   play.click();need(part===2,'invalid PLAY '+reason)
   blocked=paused=false
  }
  part=0;firstPlays=plays=0
  result.trials++
  reset();a.tempo(174);card(2,()=>{})
  for(let i=0;i<hz*30&&!finished;i++){
   ctx.currentTime+=1/hz
   if(!slow&&plays){ctx.currentTime+=gap;slow=true}
   frame()
  }
  result.initial??=0;result.visible??=0
  if(firstPlays>1)result.initial++
  if(previewFrames>=12&&speedTime!==null&&speedTime-firstPreview>=4*sec18-1e-8)result.visible++
  if(plays>1)result.repeat++
  if(part===2&&!finished&&plays>50)result.stuck++
  else if(part===0&&firstPlays>50)result.stuck++
  else if(finished===1&&part===6&&cards.join()==='2,3,4'&&+xf.value>=90)result.pass++
  else result.failures.push([slot,hz,gap,part,plays,cards.join()])
 }
 const {trials,pass,stuck,repeat,initial,visible,failures}=result
 return JSON.stringify({trials,pass,stuck,repeat,initial,visible,failures})
}
