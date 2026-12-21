 const shifts={}
 for(const portrait of [false,true]){
  const orient=()=>{innerWidth=portrait?390:844;innerHeight=portrait?844:390}
  const finger=(x,y)=>portrait?p(1,innerWidth-y,x):p(1,x,y)
  const start=()=>canvas.onpointerdown(finger(100,120))
  const move=()=>canvas.onpointermove(finger(180,120))
  for(const cause of ['rotate','resize','lost']){
   const key=(portrait?'portrait/':'landscape/')+cause
   const interrupt=()=>{
    if(cause==='rotate')[innerWidth,innerHeight]=[innerHeight,innerWidth]
    if(cause==='resize')innerWidth-=12
    if(cause==='lost')canvas.releasePointerCapture(1)
    // Deliberately withhold resize and lostpointercapture until after sampling.
   }
   orient();fresh();start();move();update(.016)
   check(lead.vx>0&&!stick.hidden,key+' valid drag')
   interrupt()
   const x=lead.x,y=lead.y
   advance()
   shifts[key]=round(Math.hypot(lead.x-x,lead.y-y))
   check(shifts[key]===0&&stick.hidden&&!lead.speed,key+' continued motion')
   move();canvas.onpointerup(finger(180,120))
   check(stick.hidden&&!stats().path&&advance()===0,key+' stale tail')
   orient();fresh();start();interrupt();move()
   check(stick.hidden,key+' stale move before frame')
   check(advance()===0&&!stats().path,key+' stale move drift')
   orient();fresh();go(places[3])
   const pending=stats().path
   start();interrupt();move()
   check(pending>0&&stats().path===pending,key+' route lost')
   orient();fresh();radar.click()
   const m=district.mapBox(),s=Math.max(390/460,844/1250)
   const tap=finger((m.x+places[2].x*m.k)*s,(m.y+places[2].y*m.k)*s)
   canvas.onpointerdown(tap);interrupt();canvas.onpointerup(tap)
   check(stats().large&&!stats().path,key+' stale map tap')
   if(stats().large)radar.click()
   orient();fresh();start();move()
   canvas.onlostpointercapture({...finger(100,120),type:'lostpointercapture'})
   check(!stick.hidden&&advance()>0,key+' reacquire after delayed loss')
   canvas.onpointercancel(p(2,100,120))
   check(!stick.hidden&&advance()>0,key+' other pointer')
   canvas.drop(1)
   check(stick.hidden&&advance()===0,key+' notified loss')
  }
 }
 district.close()
 return {checks,shifts,failures}
}
