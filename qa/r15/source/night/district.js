const sheets=CAST_10
let district=null
// A visit is temporary and belongs to this tab. Never write a career key.
let visitSession=null
function openVisit(){
 const visit=visitSession
 if(sandbox||!Number.isInteger(dj)||dj<0||dj>2)return
 visit.slot=key+'-visit-v1-'+dj
 try{
  const raw=sessionStorage.getItem(visit.slot)
  visit.last=raw
  if(raw===null)return
  const v=JSON.parse(raw)
  if(v?.version!==1||v.dj!==dj||!Number.isInteger(v.credit)||v.credit<0||v.credit>3||
    typeof v.drink!=='boolean'||(v.credit===3?!['air','bill'].includes(v.byline):v.byline!=='')||
    !Number.isFinite(v.x)||!Number.isFinite(v.y)||!pavement(v.x,v.y)||
    !route(v,{x:326,y:506}).length)throw Error('Invalid visit')
  save.credit=v.credit;save.drink=v.drink
  if(v.byline)save.byline=v.byline
  return {x:v.x,y:v.y}
 }catch{visit.blocked=true}
}
function keepVisit(point){
 const visit=visitSession
 if(!visit?.slot||visit.blocked||sandbox||!point||!pavement(point.x,point.y))return
 const raw=JSON.stringify({version:1,dj,credit:save.credit||0,byline:save.byline||'',drink:save.drink,x:point.x,y:point.y})
 if(raw===visit.last&&!visit.failed)return
 try{
  // History navigation can restore an older page in the same tab.
  if(sessionStorage.getItem(visit.slot)!==(visit.last??null)){
   visit.blocked=true;visit.status?.();return
  }
  sessionStorage.setItem(visit.slot,raw)
  if(sessionStorage.getItem(visit.slot)!==raw)throw Error('Visit not stored')
  visit.last=raw;visit.failed=false
 }catch{visit.failed=true}
 visit.status?.()
}
function exploreStreet(){
 sound()
 visitSession={save,dj}
 save={...initial(),dj,step:2,usb:true,rep:0}
 const start=openVisit()
 setPlace(1,.17);street(start)
}
function endVisit(){
 if(!visitSession)return
 keepVisit(district?.lead)
 save=visitSession.save;dj=visitSession.dj;visitSession=null
}
function restartVisit(){
 district.reset()
 modal('Restart Free Roam?','Start this walk again in this tab. Your story and records stay safe.',
  ['Keep walking',()=>panel.replaceChildren(),'primary'],
  ['Restart',()=>{
   const visit=visitSession
   if(!visit)return
   if(visit.slot){
    try{
     if(sessionStorage.getItem(visit.slot)!==(visit.last??null)){
      visit.blocked=true;visit.status?.()
      return modal('Walk changed','A different walk is saved in this tab. Leave and return to Free Roam to load it.',['Back',()=>panel.replaceChildren()])
     }
     sessionStorage.removeItem(visit.slot)
     if(sessionStorage.getItem(visit.slot)!==null)throw Error('Reset failed')
     visit.blocked=false;visit.failed=false;visit.last=null
    }catch{
     visit.blocked=true;visit.status?.()
     return modal('Reset unavailable','This tab cannot clear its save. Your walk is still here.',['Back',()=>panel.replaceChildren()])
    }
   }
   save={...initial(),dj,step:2,usb:true,rep:0}
   street()
  }])
}
const walls=blocks.map(([x,y,w,d])=>[x-15,y-9,x+w+15,y+d+8])
function pavement(x,y){
 return x>=20&&x<=1900&&y>=75&&y<=1116&&!walls.some(([l,t,r,b])=>x>l&&x<r&&y>t&&y<b)
}
function visibleRoute(a,b){
 // Intersect the full swept segment. Sampling every few pixels misses narrow corners.
 const dx=b.x-a.x,dy=b.y-a.y
 return !walls.some(([l,t,r,bottom])=>{
  if(!dx&&(a.x<=l||a.x>=r)||!dy&&(a.y<=t||a.y>=bottom))return false
  const u=dx?(l-a.x)/dx:-Infinity,v=dx?(r-a.x)/dx:Infinity
  const s=dy?(t-a.y)/dy:-Infinity,e=dy?(bottom-a.y)/dy:Infinity
  return Math.max(0,Math.min(u,v),Math.min(s,e))<Math.min(1,Math.max(u,v),Math.max(s,e))
 })
}
const turns=blocks.flatMap(([x,y,w,d])=>[x-23,x+w+23].flatMap(x=>[y-16,y+d+16].map(y=>({x,y})))).filter(p=>pavement(p.x,p.y))
function walkPoint(p){
 const x=clamp(p.x,20,1900),y=clamp(p.y,75,1116)
 if(pavement(x,y))return {x,y}
 const edges=walls.flatMap(([l,t,r,b])=>[{x,y:b+9},{x:l-9,y},{x:r+9,y},{x,y:t-9}])
 const distance=q=>Math.hypot(q.x-x,q.y-y)
 return edges.filter(q=>pavement(q.x,q.y)).concat(turns).sort((a,b)=>distance(a)-distance(b))[0]
}
function route(a,b){
 if(!pavement(b.x,b.y))return []
 if(visibleRoute(a,b))return [b]
 const v=[a,b,...turns],cost=v.map(()=>Infinity),via=[],done=[]
 cost[0]=0
 for(;;){
  let i=-1
  v.forEach((p,k)=>{if(!done[k]&&cost[k]<(cost[i]??Infinity))i=k})
  if(i===-1)return []
  if(i===1)break
  done[i]=true
  v.forEach((p,k)=>{
   if(done[k])return
   let d=cost[i]+Math.hypot(p.x-v[i].x,(p.y-v[i].y)*1.45)
   if(d<cost[k]&&visibleRoute(v[i],p)){cost[k]=d;via[k]=i}
  })
 }
 const path=[]
 for(let j=1;j;j=via[j])path.unshift(v[j])
 return path
}
function street(start){
 clear();mode='district';volume()
 const lead={x:start?.x??(save.step===3?772:326),y:start?.y??(save.step===3?462:506),a:0,cycle:0,speed:0,id:dj}
 const cam={x:lead.x,y:lead.y}
 // One loop follows the physical shop. The camera can move without restarting it.
 let streetSource,streetVolume,lastMix=-1
 decodedLine('shop').then(buf=>{
  if(!buf||district?.close!==close)return
  streetSource=ac.createBufferSource();streetSource.buffer=buf;streetSource.loop=true
  streetVolume=ac.createGain();streetVolume.gain.value=0
  const wall=ac.createBiquadFilter();wall.type='lowpass';wall.frequency.value=590
  streetSource.connect(wall).connect(streetVolume).connect(master);streetSource.start()
 })
 const places=[
  {x:772,y:454,label:'Rewind'},
  {x:1270,y:175,label:'Night Print'},
  {x:1390,y:475,label:'Vale FM'},
  {x:1202,y:975,label:'Cellar'},
  {x:212,y:486,label:'Pub'},
  {x:1010,y:389,label:'Small print'},
  {x:1803,y:460,label:'Tea'}
 ]
 const goal=()=>places[visitSession?[5,1,2,3][save.credit||0]:save.step===3?3:0]
 const mentor={...places[0],x:823,a:2,id:3},map=buildStreet(),people=[lead,{...places[5],x:1054,a:1,id:opponent()},mentor]
 const passers=[[4,352,518,73],[5,1010,504,-62],[5,1520,705,-77],[4,683,998,57],[4,1592,193,-53]].map(([id,from,y,v])=>({id,x:from,from,y,v}))
 people.push(...passers)
 const imgs={}
 for(const id of new Set(people.map(p=>p.id))){imgs[id]=new Image();imgs[id].src=sheets[id]}
 const section=document.createElement('section');section.className='district'
 section.innerHTML='<canvas></canvas><div class="here"><small>MARE STREET &nbsp; / &nbsp; 20:46</small><b></b></div><aside></aside><div class="guide10">Drag to walk or run · tap a pavement to move</div>'
 ui.append(section)
 const canvas=section.firstChild,c=canvas.getContext('2d',{alpha:false})
 const hud=section.querySelector('b'),nav=section.querySelector('aside'),tip=section.querySelector('.guide10')
 let mapRelease=-Infinity
 const radar=btn(nav,'Map',e=>{
  if(e.detail&&e.timeStamp-mapRelease<650&&e.pointerType!=='mouse')return
  releaseStick();large=!large;radar.textContent=large?'Close map':'Map'
  visit.hidden=large;tip.hidden=large||!!path.length
 })
 // A flick can suppress the next native click. Act on touch release and ignore its duplicate.
 radar.onpointerup=e=>{
  if(e.pointerType!=='touch'||document.elementFromPoint(e.clientX,e.clientY)!==radar)return
  mapRelease=e.timeStamp;radar.click()
 }
 if(visitSession){
  btn(nav,'Reset',restartVisit)
  btn(nav,'Leave',title)
 }
 else btn(nav,'Menu',()=>{reset();options()})
 const visit=btn(section,'',null,'primary visit')
 let allow=true
 function showVisit(){
  hud.previousElementSibling.textContent=!visitSession.slot||visitSession.blocked||visitSession.failed?'FREE ROAM · SAVE OFF':'FREE ROAM · THIS TAB'
 }
 function unlock(){
  allow=false;reset()
  if(visitSession)showVisit()
  hud.textContent=visitSession?['Find Small print','Find Night Print','Visit Vale FM','Mix at the Cellar'][save.credit||0]:save.step===2?'Meet Nia at Rewind':'Walk to the Cellar'
  hud.parentElement.setAttribute('aria-label',hud.textContent)
  tip.textContent=save.credit===1?'Small print · Find Night Print':save.credit===2?'Small print · Take the proof to Vale FM':'Tap the objective to walk there · drag to explore'
  if(visitSession)tip.textContent='Drag to explore · story unchanged'
  tip.hidden=false
 }

 const objective=hud.parentElement
 objective.setAttribute('role','button');objective.tabIndex=0
 objective.onclick=()=>{if(large)radar.click();go(goal())}
 objective.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')objective.click()}
 let W,H,scale,pixel,last=0,clock=0,drag=null,path=[],large=false,nearest
 let dx=0,dy=0,frames=0,raf
 function releaseStick(){drag=null;stick.hidden=true;dx=dy=0;lead.speed=lead.vx=lead.vy=0}
 function reset(){releaseStick();path=[]}
 function close(){
  if(streetSource){streetVolume.gain.setTargetAtTime(0,ac.currentTime,.015);streetSource.stop(ac.currentTime+.09);streetSource.onended=()=>{streetSource.disconnect();streetVolume.disconnect()}}
  reset();cancelAnimationFrame(raf);removeEventListener('blur',reset);document.removeEventListener('visibilitychange',reset)
  removeEventListener('resize',releaseStick)
  removeEventListener('pagehide',remember)
  document.removeEventListener('visibilitychange',hideVisit)
  if(visitSession?.status===showVisit)visitSession.status=null
  if(district?.close===close)district=null
 }
 addEventListener('blur',reset);document.addEventListener('visibilitychange',reset)
 // The rotated stage can keep its size while pointer coordinates change.
 addEventListener('resize',releaseStick)
 function remember(){keepVisit(lead)}
 function hideVisit(){if(document.hidden)remember()}
 if(visitSession?.slot){
  visitSession.status=showVisit
  addEventListener('pagehide',remember)
  document.addEventListener('visibilitychange',hideVisit)
 }
 unlock();allow=true
 district={lead,unlock,cam,places,close,reset,go,update,stats:()=>({frames,clock,path:path.length,large})}
 function go(point){
  releaseStick()
  path=route(lead,point)
  if(path.length){dx=dy=0;tip.hidden=true}
  else{tip.textContent='That’s a building. Tap the pavement or open the map.';tip.hidden=false}
 }
 function mapBox(){
  const k=large?Math.min((W-74)/1920,(H-108)/1150):.082
  return {k,x:large?(W-1920*k)/2:W-1920*k-20,y:large?(H-1150*k)/2+19:H-1150*k-18}
 }
 district.mapBox=mapBox
 function point(e){
  const [x,y]=axis(e)
  return {x:x/scale,y:y/scale}
 }
 // A frame or a pointer event can arrive before resize or lostpointercapture.
 function activeDrag(){
  if(drag&&(drag.width!==innerWidth||drag.height!==innerHeight||!canvas.hasPointerCapture(drag.id)))releaseStick()
  return drag
 }
 canvas.onpointerdown=e=>{
  if(mode!=='district'||activeDrag())return
  try{canvas.setPointerCapture(e.pointerId)}catch{return}
  if(canvas.hasPointerCapture(e.pointerId))drag={id:e.pointerId,width:innerWidth,height:innerHeight,...point(e),moved:false}
 }
 canvas.onpointermove=e=>{
  if(e.pointerId!==activeDrag()?.id||large)return
  const p=point(e),vx=p.x-drag.x,vy=p.y-drag.y,r=Math.hypot(vx,vy)
  if(r<7&&!drag.moved)return
  drag.moved=true;path=[];tip.hidden=true
  const k=clamp((r-6)/60,0,1)/Math.max(1,r)
  dx=vx*k;dy=vy*k
  stick.style.cssText='left:'+drag.x*scale+'px;top:'+drag.y*scale+'px;width:'+132*scale+'px'
  stick.firstChild.style.transform='translate('+dx*66*scale+'px,'+dy*66*scale+'px)';stick.hidden=false
 }
 canvas.onpointerup=e=>{
  if(e.pointerId!==activeDrag()?.id)return
  let click=!drag.moved
  stick.hidden=true;drag=null;dx=dy=0
  if(!click)return
  let p=point(e),m=mapBox()
  if(large){
   p.x=(p.x-m.x)/m.k;p.y=(p.y-m.y)/m.k
   c.font='bold 16px Arial'
   const target=places.find(t=>{
    const u=(p.x-t.x)*m.k,v=(p.y-t.y)*m.k
    return Math.hypot(u,v)<13||v>=-28&&v<=0&&Math.abs(u)<c.measureText(t.label).width/2+10
   })
   if(target||p.x>=0&&p.x<=1920&&p.y>=0&&p.y<=1150){radar.click();go(target||walkPoint(p))}
   return
  }
  if(p.x>m.x-8&&p.y>m.y-8){radar.click();return}
  p.x+=cam.x-W/2;p.y+=cam.y-H/2
  const target=places.find(t=>Math.abs(t.x-p.x)<58&&t.y-p.y<145&&t.y-p.y>-15)
  go(target||walkPoint(p))
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(e.pointerId!==drag?.id)return
  if(e.type==='lostpointercapture'&&canvas.hasPointerCapture(e.pointerId))return
  releaseStick()
 }
 function update(dt){
  activeDrag()
  if(large)return
  clock+=dt
  let vx=dx,vy=dy
  if(path.length){
   const p=path[0],ax=p.x-lead.x,ay=(p.y-lead.y)*1.45,r=Math.hypot(ax,ay)
   if(r<Math.max(dt*330,1)){
    lead.x=p.x;lead.y=p.y;path.shift()
    if(!path.length)reset()
    return
   }
   vx=ax/r;vy=ay/r
  }
  const response=1-Math.exp(-dt*15)
  lead.vx=(lead.vx||0)+(vx-(lead.vx||0))*response
  lead.vy=(lead.vy||0)+(vy-(lead.vy||0))*response
  if(path.length){lead.vx=vx;lead.vy=vy}
  if(!vx&&!vy&&Math.hypot(lead.vx,lead.vy)<.022)lead.vx=lead.vy=0
  const sx=lead.vx*dt*324,sy=lead.vy*dt*324/1.45
  const ox=lead.x,oy=lead.y
  if(pavement(ox+sx,oy+sy)&&visibleRoute(lead,{x:ox+sx,y:oy+sy})){lead.x+=sx;lead.y+=sy}
  else{
   if(pavement(ox+sx,oy))lead.x+=sx
   if(pavement(lead.x,oy+sy))lead.y+=sy
  }
  const dist=Math.hypot(lead.x-ox,(lead.y-oy)*1.45)
  lead.speed+=((dist/dt)-lead.speed)*response
  if(dist>.05){
   const a=Math.atan2(-lead.vx,lead.vy)*4/Math.PI,delta=((a-lead.a+12)%8+8)%8-4
   lead.a=(lead.a+delta*(1-Math.exp(-dt*19))+8)%8
   lead.cycle=(lead.cycle+dist/(lead.speed>196?171:102))%1
  }
  const k=reduce?1:1-Math.exp(-dt*7)
  cam.x+=(lead.x+(reduce?0:lead.vx*66)-cam.x)*k
  cam.y+=(lead.y+(reduce?0:lead.vy*40)-cam.y)*k
  cam.x=clamp(cam.x,W/2,1920-W/2);cam.y=clamp(cam.y,H/2-100,1150-H/2+57)
 }
 function actor(p){
  const pic=imgs[p.id]
  if(!pic.complete||!pic.naturalWidth)return
  const {x,y}=p,active=p===lead
  c.fillStyle='#0607138c';c.beginPath();c.ellipse(x+4,y-1,21,6,0,0,Math.PI*2);c.fill()
  if(active){c.strokeStyle='#c2ff85';c.lineWidth=1.8;c.beginPath();c.ellipse(x,y,22,8,0,0,Math.PI*2);c.stroke()}
  if(p.v){
   const frame=Math.floor((clock*Math.abs(p.v)/79%1)*10)
   c.drawImage(pic,p.v>0?96:0,frame*128,96,128,x-35,y-76,70,94)
   if(p.id===5){
    c.fillStyle='#090f1ccc';c.fillRect(x+4,y-79,1.5,45)
    c.fillStyle='#192a44';c.beginPath();c.ellipse(x+5,y-67,32,18,0,0,Math.PI*2);c.fill()
    c.strokeStyle='#7395b7';c.lineWidth=1;c.stroke()
    c.beginPath()
    for(let i=0;i<8;i++){c.moveTo(x+5,y-72);c.lineTo(x+5+31*Math.cos(i*.785),y-67+17*Math.sin(i*.785))}
    c.strokeStyle='#6588ab66';c.stroke()
   }
   return
  }
  const row=p.speed>16?(p.speed>196?12:2)+Math.floor(p.cycle*10):0
  const h=(active?112:104)+(row||reduce?0:1.4*Math.sin(clock*2.6+p.id))
  c.drawImage(pic,Math.round(p.a)%8*96,row*128,96,128,x-h*.375,y-h*.81,h*.75,h)
 }
 function label(t,x,y,color,font){
  c.textAlign='center';c.font=font||'bold 14px Arial'
  const width=c.measureText(t).width+19
  c.fillStyle='#081223ed';c.beginPath();c.roundRect(x-width/2,y-17,width,25,6);c.fill()
  c.fillStyle=color;c.fillText(t,x,y)
 }
 function draw(){
  c.setTransform(pixel,0,0,pixel,0,0)
  c.fillStyle='#0c1525';c.fillRect(0,0,W,H)
  const shot=film?.outside?film:null,f=shot?.amount||0
  if(shot?.row)shot.speaker15=shot.row.actor
  const side=(shot?.original?shot.row?.actor:shot?.speaker15)===3?1:-1
  const near=shot&&shot.shot>1&&!shot.over
  const close=near?1:0
  if(shot){
   shot.close=lerp11(shot.close||0,close,.075)
   shot.look=lerp11(shot.look||0,near?side:0,shot.original?.085:.047)
  }
  const framing=shot?.close||0
  const zoom=lerp11(1,Math.min(W/138,5.9)+framing*2.35,f)
  const targetX=lerp11(cam.x,792+(shot?.look||0)*16,f),targetY=lerp11(cam.y,390-framing*9,f)
  c.save();c.translate(W/2,H/2);c.scale(zoom,zoom);c.translate(-targetX,-targetY);c.drawImage(map.floor,0,0)
  if(path.length){
   c.lineWidth=3;c.setLineDash([4,9]);c.strokeStyle='#dbff98';c.beginPath();c.moveTo(lead.x,lead.y)
   for(let node of path)c.lineTo(node.x,node.y)
   c.stroke();c.setLineDash([])
   const end=path.at(-1)
   c.beginPath();c.ellipse(end.x,end.y,14,8,0,0,Math.PI*2);c.stroke()
  }
  for(let i=0;i<blocks.length;i++){
   const [x,y,w,d,h]=blocks[i]
   if(x>cam.x+W/2||x+w<cam.x-W/2||y+d<cam.y-H/2||y-h>cam.y+H/2)continue
   if(lead.y<y&&lead.y>y-h-24&&lead.x>x-42&&lead.x<x+w+42)
    c.globalAlpha=.18+.82*clamp(Math.max(y-h+20-lead.y,x-lead.x-10,lead.x-x-w-10)/32,0,1)
   c.drawImage(map.walls[i],x-8,y-h-24);c.globalAlpha=1
  }
  for(let x of [73,395,840,1280,1785])for(let y of [511,696]){
   c.fillStyle='#0b1221';c.fillRect(x-2,y-82,5,82);c.fillRect(x-5,y-14,11,14);c.fillRect(x-2,y-84,22,4)
   c.fillStyle='#ffda91';c.fillRect(x+10,y-80,15,4)
   c.fillStyle='#ffc77a16';c.beginPath();c.moveTo(x+9,y-76);c.lineTo(x-37,y);c.lineTo(x+52,y);c.lineTo(x+24,y-76);c.fill()
  }
  for(let p of passers)p.x=reduce?p.from:(p.from+clock*p.v%2040+2100)%2040-60
  if(f>0){
   c.save();c.globalAlpha=f
   for(const u of [738,859]){
    c.fillStyle='#100e24';c.fillRect(u-11,362,22,25)
    oval11(c,u,373,9,9,'#292039');oval11(c,u,373,3,3,u===738?'#feaf61':'#89efeb')
    c.fillStyle='#ffecc7';c.font='bold 2px monospace';c.textAlign='center';c.fillText(u===738?'LAST BUS':'PRESSURE PLATE',u,385)
   }
   c.restore()
   glow11(c,792,380,95,'rgba(250,79,111,'+(.34*f)+')')
   glow11(c,745,421,48,'rgba(92,225,230,'+(.26*f)+')')
  }
  people.sort((a,b)=>a.y-b.y).forEach(p=>{
   if(f>.01&&(p===lead||p===mentor)){
    const right=p===mentor
    const px=lerp11(p.x,right?820:762,f),py=lerp11(p.y,455,f)
    if(f<.48){c.globalAlpha=1-phase11(f,.14,.48);actor({...p,x:px,y:py,a:right?2:6});c.globalAlpha=1}
    c.globalAlpha=phase11(f,.14,.48)
    perform(c,p.id,px,py,.093,clock,{...shot.pose(p.id),turn:1})
    c.globalAlpha=1;return
   }
   if(p!==lead&&Math.abs(p.x-lead.x)<30&&Math.abs(p.y-lead.y)<63)c.globalAlpha=.35
   actor(p);c.globalAlpha=1
  })
  if(!shot)for(let p of places){
   if(Math.abs(p.x-lead.x)<56&&p.y-lead.y>20&&p.y-lead.y<100)continue
   const on=p===goal()
   label((on?'◆  ':'')+p.label,p.x,p.y-88,on?'#c0ff72':'#ebf2ff')
  }
  c.restore()
  if(!reduce&&!low){
   c.strokeStyle='#c4e7ff39';c.lineWidth=1;c.beginPath()
   for(let i=0;i<96;i++){let y=(clock*383+i*311)%H,x=((i*317-clock*86)%W+W)%W;c.moveTo(x,y);c.lineTo(x-2,y+9)}
   c.stroke()
  }
  if(shot)return
  const {k,x,y}=mapBox()
  if(large){c.fillStyle='#020918d9';c.fillRect(0,0,W,H)}
  c.fillStyle='#0a1629f2';c.strokeStyle='#7bb8ca8f';c.lineWidth=1
  c.beginPath();c.roundRect(x-7,y-7,1920*k+14,1150*k+14,8);c.fill();c.stroke()
  c.fillStyle='#47586e'
  for(let [l,t,w,d] of blocks)c.fillRect(x+l*k,y+Math.max(0,t)*k,w*k,(Math.min(t+d,1150)-Math.max(0,t))*k)
  if(path.length){
   const end=path.at(-1)
   c.strokeStyle='#dbff98';c.lineWidth=large?2.5:1.6;c.setLineDash(large?[5,5]:[3,3])
   c.beginPath();c.moveTo(x+lead.x*k,y+lead.y*k)
   for(const node of path)c.lineTo(x+node.x*k,y+node.y*k)
   c.stroke();c.setLineDash([])
   c.beginPath();c.arc(x+end.x*k,y+end.y*k,large?9:5,0,Math.PI*2);c.stroke()
  }
  for(let p of places){
   let col=p===goal()?'#c0ff72':'#ff9979',a=x+p.x*k,b=y+p.y*k
   c.fillStyle=col;c.beginPath();c.arc(a,b,large?5:3,0,Math.PI*2);c.fill()
   if(large)label(p.label,a,b-9,col,'bold 16px Arial')
  }
  c.fillStyle='#fff';c.beginPath();c.arc(x+lead.x*k,y+lead.y*k,large?6:3.6,0,Math.PI*2);c.fill()
  if(large)label('Tap a street or a name to walk there',W/2,H-14,'#fff')
  nearest=places.find(p=>Math.hypot(lead.x-p.x,lead.y-p.y)<68)
  visit.hidden=large||!nearest
  if(nearest&&visit.textContent!==nearest.label)visit.textContent=nearest.label
 }
 visit.onclick=()=>{if(nearest)streetStop(places.indexOf(nearest),{x:lead.x,y:lead.y})}
 function step(t){
  raf=requestAnimationFrame(step)
  let dt=Math.min(.05,(t-last)/1000);last=t
  if(streetVolume&&t-lastMix>90){
   const distance=Math.min(Math.hypot(lead.x-775,lead.y-425),Math.hypot(lead.x-1190,lead.y-957))
   streetVolume.gain.setTargetAtTime(labPanel?.hidden===false||film?.paused?0:(film?.outside ? .16 : .26)*Math.exp(-distance/225),ac.currentTime,.08)
   lastMix=t
  }
  if(document.hidden||labPanel?.hidden===false||!dt)return
  if(section.clientWidth!==Math.round(W*scale)||section.clientHeight!==Math.round(H*scale)){
   releaseStick()
   scale=Math.max(section.clientHeight/460,section.clientWidth/1250);W=section.clientWidth/scale;H=section.clientHeight/scale
   pixel=clamp(scale*devicePixelRatio,1,1.6)
   canvas.width=Math.round(W*pixel);canvas.height=Math.round(H*pixel)
  }
  if(panel.childElementCount&&!film)return
  frames++
  if(film?.outside){if(!film.paused)clock+=dt}
  else{
   update(dt)
   const gap=Math.hypot(lead.x-places[0].x,lead.y-places[0].y)
   if(gap>84)allow=true
   if(!visitSession&&!large&&save.step===2&&allow&&gap<39&&(!path.length||path.at(-1)===places[0])){
    allow=false;lead.a=6;mentor.a=2;reset();meetFilm()
   }
  }
  draw()
 }
 raf=requestAnimationFrame(step)
}
// Optional, independent of the booking. The proof survives leaving or reloading.
function smallPrint(done){
 const other=opponent()
 const shots=[
  [other,'See that photo? Maz took it. She stayed till four, then went straight to work.','A strip of tape covers the bottom of the flyer.'],
  [dj,['That’s her on the front row. Who took the photo, then?','He’s put his dog on the guest list and left her off.','Hang on. That’s her reflection in the fire exit.'][dj],'The flash has caught a face in the glass.'],
  [other,dj===0?'That’s a mirror, AJ. You were looking in it most of the night.':'Mal cropped her name off. Says it wouldn’t fit.','A thumb lifts the tape.'],
  [dj,'He’s found room for three phone numbers and a fax.','The bottom edge is blank.'],
  [other,'She’s still owed sixty quid. Night Print have the original. They’ll give you a copy.','A shutter starts to come down.'],
  [dj,['Why me?','You could ask nicely. Just once.','You do know you can go yourself?'][dj],'Neither of you moves.'],
  [other,'I’ve got to hold this up. The motor’s gone.','Two hands on the shutter.']
 ]
 for(const [i,s] of shots.entries())s.push({pair:[dj,other],angle:i===0||i===6?'wide':s[0]===dj?'near':'reverse',act:i===4?'warn':'look',voice:'rewind-'+dj+'-'+i})
 scene('Small print · Rewind',shots,done)
}
function streetStop(i,p){
 keepVisit(p)
 if(i===0&&!visitSession&&save.step===2)return meetFilm()
 const back=()=>street(p),state=save.credit||0
 function advance(n){save.credit=Math.max(state,n);checkpoint();keepVisit(p);back()}
 clear();mode='yard'
 if(visitSession&&(i===0||i===3)){
  const school=i===0
  return modal(school?'Rewind':'The Cellar',school?'Try a changeover with Nia. Leave the lesson to come back here.':'The booth is yours. Practise a set without a score.',
   [school?'Sound school':'Free mix',()=>{streetReturn=p;openDeck(school?'school':'free',school?'school':'cellar')},'primary'],
   ...(!school?[['10 min set',()=>{const ids=owned14();if(ids.length<2)return modal('Record Crate','Earn two records in Sound School or story gigs first.',['Back outside',back]);streetReturn=p;start14(ids)}]]:[]),['Back outside',back])
 }
 if(i===5)return smallPrint(()=>advance(1))
 if(i===0)return modal('Rewind','Nia is heading downstairs. Your place at the Cellar is safe.',['Back outside',back])
 if(i===6){save.drink=true;checkpoint();keepVisit(p);return modal('Two teas','One for Nia. No sugar.',['Back outside',back])}
 if(i===1){
  if(!state)return modal('Last orders','“Printer’s cooling down. Someone at Rewind’s after a favour.”',['Back',back])
  if(state>1)return modal('Collected','The original has Maz’s name across the bottom. Vale FM are still on air.',['Back',back])
  return modal('One uncropped proof','“Maz paid for these herself. She’s at Vale FM round the corner. Take her the big one. It’ll wind Mal up.”',['Collect the print',()=>advance(2),'primary'],['Later',back])
 }
 if(i===2){
  if(state===2)return modal('Red light on','Maz mouths “thank you” through the glass. Her phone lights up. “Can I name him on air, or will it cost you the slot?”',
   ['Name Mal',()=>{save.byline='air';advance(3)},'primary'],['Send the invoice',()=>{save.byline='bill';advance(3)}],['Later',back])
  return modal('Vale FM',state===3?(save.byline==='air'?'“Mal, if you’re listening, that picture will cost you sixty quid.”':'“Invoice sent. Kept the bit where he says he’ll pay double next week.”')+' Maz cues the next record.':'“I’ll turn the count off for the last two bars. Can you feel when the bass comes back?”',
   ['Try by ear',()=>{streetReturn=p;openDeck('aircheck')},'primary'],['Back',back])
 }
 if(i===3){
  if(save.step===3)return toClub()
  return modal('Doors at nine','Nia is still outside Rewind. Catch her before soundcheck.',['Back outside',back])
 }
 modal('The Coach & Bell',state===3?'A lad at the window holds up his phone. Maz has posted the whole photo. You can just see Nia, asleep on a flight case.':'“I know you! You’re the one off that mix.” He turns his phone round. It’s a photo of Nia.',['Back outside',back])
}
let streetReturn=null
