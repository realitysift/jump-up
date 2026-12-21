// Fixed atlas coordinates. Shoulders, elbows, hips and knees pivot independently.
const stick=document.createElement('div')
stick.id='stick';stick.innerHTML='<i></i>';stick.hidden=true;stage.append(stick)
const ground=$('#scene'),clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
let touch=null,vx=0,vy=0,distance=0,blend=0,rig=null,travel=0,pace=0,lateral=1
const axis=e=>innerHeight>innerWidth?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY]
function endStick(){
 if(touch)removeEventListener('pagehide',resetStick)
 touch=null;stick.hidden=true
}
function resetStick(){
 const id=touch?.id
 endStick();vx=vy=0
 if(id!==undefined&&ground.hasPointerCapture(id))ground.releasePointerCapture(id)
}
// A resize or loss of capture may precede its notification by a frame.
function roomPointer(){
 if(touch&&(mode!=='world'||panel.childElementCount||document.hidden||
   touch.width!==innerWidth||touch.height!==innerHeight||
   ((!touch.pin||touch.moved)&&!ground.hasPointerCapture(touch.id))))resetStick()
 return touch
}
function captureRoom(id){
 try{ground.setPointerCapture(id);return ground.hasPointerCapture(id)}catch{return false}
}
ground.onpointerdown=e=>{
 if(roomPointer()||mode!=='world'||panel.childElementCount||document.hidden)return
 const pin=e.target.closest('button')
 if(!pin&&!captureRoom(e.pointerId))return
 const [u,v]=axis(e)
 touch={id:e.pointerId,width:innerWidth,height:innerHeight,pin,u,v,ax:0,ay:0,moved:false,r:clamp(stage.clientHeight*.145,38,78)}
 addEventListener('pagehide',resetStick)
 stick.style.cssText='left:'+u+'px;top:'+v+'px;width:'+2*touch.r+'px'
 stick.firstChild.style.transform='none';stick.hidden=!!pin;walk=null;travel=0;hero.classList.remove('walk')
}
ground.onpointermove=e=>{
 if(e.pointerId!==roomPointer()?.id)return
 const [u,v]=axis(e),dx=u-touch.u,dy=v-touch.v,d=Math.hypot(dx,dy)
 if(d>7&&!touch.moved){
  // Leave taps with the button. Take over only when the finger starts dragging.
  if(touch.pin&&!captureRoom(e.pointerId))return resetStick()
  touch.moved=true;stick.hidden=false
 }
 const gain=Math.max(0,Math.min(1,(d-6)/(touch.r-6)))/Math.max(d,1)
 touch.ax=dx*gain;touch.ay=dy*gain
 stick.firstChild.style.transform='translate('+touch.ax*touch.r+'px,'+touch.ay*touch.r+'px)'
}
ground.onpointerup=e=>{
 if(roomPointer()?.id!==e.pointerId)return
 const [endX,endY]=axis(e)
 if(!touch.pin&&!touch.moved&&Math.hypot(endX-touch.u,endY-touch.v)<=7){
  const r=room.getBoundingClientRect(),rot=innerHeight>innerWidth
  const u=rot?(e.clientY-r.top)/r.height:(e.clientX-r.left)/r.width
  const v=rot?(r.right-e.clientX)/r.width:(e.clientY-r.top)/r.height
  move(u,v)
 }
 endStick()
}
ground.onlostpointercapture=e=>{if(e.pointerId===touch?.id&&!ground.hasPointerCapture(e.pointerId))resetStick()}
ground.onpointercancel=e=>{if(e.pointerId===touch?.id)resetStick()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetStick()})
window.addEventListener('blur',resetStick)
window.addEventListener('resize',resetStick)
function resetMotion(){
 resetStick();travel=pace=blend=distance=lead=0;lateral=1
}
const leftEdge=()=>place===3?.34:.085,rightEdge=()=>place===1?.88:.91
const blocked=(u,v)=>!nia.hidden&&Math.abs(u-npcX())<.078&&v<.913
function analog(dt){
 if(touch&&!roomPointer())return
 if(mode!=='world'||walk||panel.childElementCount){if(touch||vx||vy)resetStick();return}
 const a=1-Math.exp(-dt*(touch?13:23))
 vx+=((touch?.ax||0)*.39-vx)*a;vy+=((touch?.ay||0)*.39-vy)*a
 if(Math.hypot(vx,vy)<.004){vx=vy=0;return}
 if(Math.abs(vx)>.042)face=Math.sign(vx)
 const nx=clamp(x+vx*dt,leftEdge(),rightEdge()),ny=clamp(y+vy*dt/ratio,.818,.944)
 // Resolve each axis separately so a diagonal push slides along the boundary.
 if(!blocked(nx,y))x=nx
 if(!blocked(x,ny))y=ny
 position();focus=x
}
function move(tx,ty,fn){
 tx=clamp(tx,leftEdge(),rightEdge());ty=clamp(ty,.82,.94)
 const route=[],nx=npcX(),dir=Math.sign(tx-x)
 if(!nia.hidden){
  if(Math.abs(tx-nx)<.09)ty=.94
  // Cross the full width of the character in the foreground, not just their centre.
  const near=nx-dir*.085,far=nx+dir*.085
  if(dir&&(x-nx)*dir<.078&&(tx-nx)*dir>-.078){
   if((near-x)*dir>0&&y<.937)route.push([near,.94])
   if((tx-far)*dir>0&&ty<.937)route.push([far,.94])
  }
 }
 route.push([tx,ty]);walk={route,fn};travel=Math.hypot(vx,vy);resetStick()
 hero.classList.add('walk')
}
function follow(dt){
 const [tx,ty]=walk.route[0],dx=tx-x,dy=ty-y,d=Math.hypot(dx,dy*ratio)
 const speed=walk.route.length===1?Math.min(.265,Math.sqrt(4*d)):.265
 travel=Math.min(speed,travel+dt*2.4)
 if(Math.abs(dx)>.0015)face=Math.sign(dx)
 if(d<=travel*dt+.0001){
  x=tx;y=ty;position();walk.route.shift()
  if(walk.route.length)return
  const dest=walk;walk=null;travel=0;hero.classList.remove('walk');dest.fn?.()
 }else{x+=dx*travel*dt/d;y+=dy*travel*dt/d;position()}
}
function makeRig(){
 const body=hero.firstChild
 const skin=document.createElement('canvas')
 skin.width=330;skin.height=410;skin.className='skeleton';body.append(skin)
 return {body,skin,pen:skin.getContext('2d')}
}
const atlas=new Image()
atlas.src=getComputedStyle(nia.querySelector('.limb')).backgroundImage.slice(4,-1).replace(/^["']|["']$/g,'')
function stride(dx,dy,dt){
 const delta=Math.hypot(dx,dy),speed=delta/Math.max(dt,.001)
 if(!hero.firstChild||hero.hidden||!atlas.naturalWidth)return
 if(rig?.body!==hero.firstChild){rig=makeRig();blend=0}
 const {body,pen:c,skin}=rig
 const moving=speed>.004
 blend+=((moving?1:0)-blend)*(1-Math.exp(-dt*20))
 if(blend<.018&&!moving){body.classList.remove('inMotion');return}
 body.classList.add('inMotion')
 // Distance in artwork pixels after perspective. One cycle plants each heel once.
 const unit=actorWidth*(1+(y-.89)*1.6)
 pace+=(speed-pace)*(1-Math.exp(-dt*15))
 const sprint=clamp((pace-.225)/.145,0,1),cycle=495+430*clamp(pace/.39,0,1)
 if(moving)lateral+=(Math.abs(dx)/delta-lateral)*(1-Math.exp(-dt*24))
 distance=(distance+delta/Math.max(.0001,unit*cycle))%1
 const swing=Math.cos(distance*Math.PI*2),lift=Math.sin(distance*Math.PI*2)
 const q=blend,src=dj*384
 c.clearRect(0,0,330,410);c.save();c.translate(165,13);c.scale(.375,.375)
 const torsoY=(14+14*sprint-(16+32*sprint)*Math.sin((distance-.09)*Math.PI*2)**2)*q
 const [palm,cuff,shoe,top,width]=[[62,485,179,896,127],[77,506,178,877,112],[74,516,163,915,111]][dj]
 function part(x1,y1,w,h,dx,dy,dw=w,dh=h){c.drawImage(atlas,src+x1,y1,w,h,dx,dy,dw,dh)}
 function segment(x,y,x2,y2,weight,color){
  c.strokeStyle=color;c.lineCap='round';c.lineWidth=weight;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
 }
 function limbLine(x,y,u,v,w,col){
  segment(x,y,u,v,w+7,'#101117');segment(x,y,u,v,w,col)
  segment(x+w*.28,y,u+w*.28,v,w*.12,'#ffffff14')
 }
 function cloth(x,y,u,v,w,sx,sy,sw,sh){
  const length=Math.hypot(u-x,v-y)
  c.save();c.translate(x,y);c.rotate(Math.atan2(x-u,v-y))
  c.beginPath();c.roundRect(-w/2,-w*.31,w,length+w*.62,w*.42);c.clip()
  part(sx,sy,sw,sh,-w/2,-w*.31,w,length+w*.62);c.restore()
 }
 function leg(side){
  const phase=(distance+(side<0?.5:0))%1,stance=.565-.215*sprint
  const t=Math.max(0,(phase-stance)/(1-stance)),up=Math.sin(t*Math.PI)**2*q
  // During contact the heel moves backwards by exactly the distance travelled.
  // Return with a cubic swing and a tucked heel before extending the knee.
  const forward=phase<=stance?stance/2-phase:stance*(t*t*(3-2*t)-.5)
  const hx=side*38,hy=538+torsoY
  const footX=side*(57-33*q)+forward*cycle*lateral*q-up*(28+64*sprint)
  const footY=951-up*(78+96*sprint)
  const length=Math.hypot(footX-hx,footY-hy)
  const bend=Math.sqrt(Math.max(0,219**2-length**2/4))*(.34+.66*up)
  const kx=(hx+footX)/2+bend*(footY-hy)/length,ky=(hy+footY)/2-bend*(footX-hx)/length
  limbLine(hx,hy,kx,ky,110,side>0?'#181921':'#23222a')
  limbLine(kx,ky,footX,footY,79,'#1c1b21')
  cloth(hx,hy,kx,ky,112,side>0?212:78,544,92,198)
  cloth(kx,ky,footX,footY,80,side>0?245:65,719,71,209)
  c.save();c.translate(footX,footY);c.rotate(-forward*.48*q+up*(.26+.37*sprint)*(1-t))
  part(shoe,top,width,1016-top,-44,-44,126,111);c.restore()
 }
 function arm(side){
  const reach=-swing*side*q,ox=side*84+26*sprint+7*swing*q,oy=252+torsoY
  const elbowX=ox+reach*93-76*sprint,elbowY=oy+152-Math.abs(reach)*27
  const handX=elbowX+reach*58+23+88*sprint,handY=elbowY+129-82*sprint-Math.max(0,reach)*(42+42*sprint)
  const color=['#145135','#204b4d','#573779'][dj]
  limbLine(ox,oy,elbowX,elbowY,83,color)
  limbLine(elbowX,elbowY,handX,handY,67,color)
  cloth(ox,oy,elbowX,elbowY,85,40,205,64,164)
  cloth(elbowX,elbowY,handX,handY,69,32,356,64,150)
  c.save();c.translate(handX,handY);c.rotate(-reach*.55-.88*sprint)
  c.beginPath();c.moveTo(-32,-18);c.lineTo(26,-18);c.lineTo(26,48)
  c.lineTo(20,48);c.lineTo(24,67);c.lineTo(-28,49);c.closePath();c.clip()
  part(palm-29,cuff,58,586-cuff,-32,-18,64,88);c.restore()
 }
 leg(1);leg(-1);arm(1)
 c.save();c.translate(0,533+torsoY);c.rotate((.026*swing+.105*sprint)*q)
 part(86,177,195,343,-111,-356,222,363)
 c.translate(0,-328);c.rotate((-.07*sprint+.024*lift)*q)
 part(34,0,308,214,-139,-202,286,221);c.restore()
 arm(-1);c.restore()
}
