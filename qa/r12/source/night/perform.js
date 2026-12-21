// Coordinates in the original 384 x 1024 cast drawings. Rotate from the neck,
// attach speech and eyelids to that local space, and use two-link limbs.
const features=[
 [247,103,236,67,140, '#c88761','#155538'],
 [233,119,213,86,151, '#a35f38','#265959'],
 [234,103,218,69,137, '#dfa47d','#714484'],
 [168,121,182,85,157, '#9d4c2b','#df8826']
]
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}
const phase11=(n,a,b)=>ease((n-a)/(b-a))
const lerp11=(a,b,t)=>a+(b-a)*t
function line11(c,x,y,u,v,r,col){
 c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=r;c.strokeStyle=col;c.lineCap='round';c.stroke()
}
function oval11(c,x,y,a,b,col){
 c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fillStyle=col;c.fill()
}
function glow11(c,x,y,r,col){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'transparent')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function perform(c,id,X,Y,k,t,o={}){
 if(!atlas.naturalWidth)return
 const {sit=0,step=0,walking=0,reach=0,nod=0,gesture=0,mouth='X',emotion=0,turn=1}=o
 const [mx,my,ex,ey,split,skin,jacket]=features[id],dir=id===3?-1:1
 c.save();c.translate(X,Y);c.scale(k*turn,k)
 const sway=Math.sin(t*2.7+id*1.1),stride=Math.cos(step),rise=Math.sin(step)
 const rig=!film?.legacy16
 const progress=o.steps||0
 const support=Math.sin(progress*Math.PI)
 const hips=rig?-465+142*sit+walking*(9-13*support*support):-(469-140*sit)-walking*21*rise*rise
 const paint=(x,y,w,h,u,v,a=w,b=h)=>c.drawImage(atlas,384*id+x,y,w,h,u,v,a,b)
 function cloth(x,y,u,v,r,sx,sy,w,h,color){
  line11(c,x,y,u,v,r+6,'#110f1b');line11(c,x,y,u,v,r,color)
  const l=Math.hypot(u-x,v-y)
  c.save();c.translate(x,y);c.rotate(Math.atan2(x-u,v-y))
  c.beginPath();c.roundRect(-r/2,-r*.36,r,l+r*.72,r*.47);c.clip()
  paint(sx,sy,w,h,-r/2,-r*.36,r,l+r*.72);c.restore()
 }
 if(rig)stance16(c,id,paint,sit,walking,progress,hips)
 else for(let s of [1,-1]){
  const foot=s*59+walking*s*stride*127+sit*163,h=-54-Math.max(s*rise,0)*walking*65
  const knee=(foot+54*s)*.5+sit*102+Math.max(0,s*rise)*walking*57+12
  const kneeY=(hips+h)/2-sit*105-walking*Math.max(0,s*rise)*52
  cloth(s*48,hips,knee,kneeY,105,s>0?206:105,564,70,178,'#201e29')
  cloth(knee,kneeY,foot,h,78,s>0?245:65,719,71,200,'#1b1b22')
  paint([179,178,163,219][id],[896,877,909,882][id],116,103,foot-41,h-50,116,105)
 }
 c.translate(0,hips);c.rotate(rig?dir*(.055*sit+.115*Math.sin(sit*Math.PI)+.054*walking+.045*reach+.018*gesture)+.006*sway+nod*.16+(o.lean||0)*dir:.098*sit+.055*walking+.016*sway+nod*.17+dir*(o.lean||0))
 c.translate(-192,-520+sway*3)
 function arm(far){
  if(rig)return sleeve16(c,id,far,{...o,step:progress},paint,t)
  const sign=far?dir:-dir
  const ox=192+sign*99,oy=254
  const r=far?reach:0,g=far?gesture:gesture*.28,sw=walking*stride*sign
  const elbow=ox+sign*22+sw*65+dir*(r*40+g*35),elbowY=390-55*r-19*g
  let hx=elbow+dir*(r*153+g*103+sit*(1-r)*70)+sw*45
  let hy=elbowY+109-r*208-g*185-sit*(1-r)*65-28*Math.abs(sw)
  if(far&&o.target){
   // Track a moving lid with the palm. Resolve against the live chest transform.
   const target=c.getTransform().inverse().transformPoint(o.target)
   hx=lerp11(hx,target.x-33,r);hy=lerp11(hy,target.y+4,r)
  }
  const sx=id===3?43:45
  cloth(ox,oy,elbow,elbowY,id===3?95:79,sx,210,61,153,jacket)
  cloth(elbow,elbowY,hx,hy,id===3?84:66,sx,357,64,126,jacket)
  c.save();c.translate(hx,hy);c.rotate(-dir*(r*1.67+g*1.3+sit*(1-r)*.45))
  oval11(c,0,26,20,35,skin);oval11(c,16,19,9,19,skin)
  for(let j=0;j<4;j++)line11(c,j*9-15,35,j*9-14,51+9*Math.sin(j),7,skin)
  for(let j=0;j<3;j++)line11(c,j*9-10,32,j*9-10,50,2,'#31131972')
  line11(c,-22,0,22,0,22,id===3?'#522312':'#171821');c.restore()
 }
 arm(true)
 // Isolate chest from the resting arms in the atlas.
 c.save();c.beginPath();c.moveTo(98,split-9);c.lineTo(284,split-9);c.lineTo(321,233);c.lineTo(291,365);c.lineTo(304,532);c.lineTo(80,532);c.lineTo(93,358);c.lineTo(68,238);c.closePath();c.clip()
 paint(46,split-10,286,544-split,46,split-10);c.restore()
 arm(false)
 c.translate(192,split);c.rotate(dir*(nod+(rig?.005*sway+.012*support*walking:.016*sway+.02*walking*rise)));c.translate(-192,-split)
 paint(34,0,317,split+6,34,0)
 const blink=((t+id*.41)%3.75)
 if(blink<.112||o.blink){
  oval11(c,ex,ey,10,5,skin);line11(c,ex-8,ey,ex+8,ey+1,2.8,'#25161a')
 }
 if(emotion>.2)line11(c,ex-9,ey-12-emotion*4,ex+6,ey-12,3,'#341d21')
 if(o.smile>.15){c.save();c.globalAlpha*=o.smile;c.beginPath();c.moveTo(mx-10,my-2);c.quadraticCurveTo(mx,my+5,mx+10,my-2);c.strokeStyle='#492927';c.lineWidth=2;c.stroke();c.restore()}
 const opening=o.jaw??({A:0,B:2,C:4,D:6,E:4,F:3,G:1,H:3,X:0}[mouth]||0)
 if(opening>.25){
  c.save();c.translate(mx,my);c.rotate(id===3?-.23:.02)
  const w='EF'.includes(mouth)?6:10
  oval11(c,0,.7,w+1,opening+1,'#452025');oval11(c,0,0,w,opening,'#1b1015')
  if('BCD'.includes(mouth))oval11(c,0,1-opening,w*.76,1.3,'#f1d0b1')
  if(opening>3)oval11(c,1,opening-1,w*.59,1.7,'#ad5551')
  c.restore()
 }
 if(o.light)glow11(c,mx+24,my+20,146,'rgba(108,229,255,'+o.light+')')
 c.restore()
}
const set11=new Image()
set11.src=getComputedStyle(room).backgroundImage.match(/url\(["']?(data:image[^"')]+)/)?.[1]||''
function bedroomFrame(c,W,H,s){
 const {exit}=s,t=s.motion??s.t,move=phase11(t,.55,4.35),sit=exit?1-phase11(t,6.9,8.2):phase11(t,4.4,5.55)
 const leave=exit?phase11(t,8,11.1):0
 const opening=exit?1-phase11(t,6.1,7.15):phase11(t,5.45,6.65)
 const glow=opening*phase11(exit?9:t,6.44,7.3)
 const push=exit?1-phase11(t,5.9,9.3):phase11(t,2.2,8.8)
 const z=Math.max(W/1024,H/512)*(1+push*1.07)
 const center=exit?661+leave*157:492+push*180
 c.save();c.translate(W/2,H/2);c.scale(z,z);c.translate(-clamp(center,W/2/z,1024-W/2/z),-lerp11(256,251,push))
 if(set11.naturalWidth)c.drawImage(set11,0,0,1024,512,0,0,1024,512)
 c.fillStyle='#06112720';c.fillRect(0,0,1024,512)
 if(!reduce)for(let i=0;i<42;i++){
  const y=30+(i*137+t*38)%142
  line11(c,351+i*75%225,y,351+i*75%225,y+6,.65,'#d7f0ff52')
 }
 // A dark speaker grille occludes the painted laptop behind the hinged prop.
 c.fillStyle='#141823';c.fillRect(714,191,91,65)
 for(let j=0;j<24;j++)line11(c,716,193+2.6*j,805,193+2.6*j,1,'#2d2932')
 line11(c,711,256,806,256,4,'#60483a')
 for(let j=0;j<14;j++){
  const y=188+4.6*j
  c.fillStyle=['#221c23','#383442','#623f32','#a17955','#484956'][j%5];c.fillRect(714+j%3*3,y,85,4)
  c.fillStyle='#161119';c.fillRect(714+j%3*3,y+3,84,1)
  c.fillStyle='#ecd8a998';c.fillRect(720+j%3*3,y+1,8+j%6*3,1)
 }
 c.fillStyle='#1f181a';c.fillRect(755,158,43,43)
 oval11(c,776,179,18,18,'#0e111a');oval11(c,776,179,7,7,'#c26441')
 c.font='bold 5px monospace';c.fillStyle='#f8cb79';c.fillText('HALF FARE',759,165)
 oval11(c,625,439,101,13,'#0b081490')
 line11(c,611,338,613,416,10,'#20222b');line11(c,581,425,650,425,8,'#15141c')
 line11(c,565,339,663,339,15,'#272534');line11(c,568,334,557,238,17,'#171924')
 const xx=(exit?615:215+400*move)+leave*312+sit*5
 const walk=s.legacy16?(exit?Math.sin(leave*Math.PI):Math.sin(move*Math.PI)):phase11(exit?leave:move,0,.11)*(1-phase11(exit?leave:move,.88,1))
 const hand=exit?phase11(t,5,6.35)*(1-phase11(t,7.05,7.65)):phase11(t,4.82,5.63)*(1-phase11(t,6.53,7.52))
 const a=s.pose(dj)
 const lidX=745-68*Math.cos(opening*1.72),lidY=259-64*Math.sin(opening*1.72)
 const target=c.getTransform().transformPoint({x:lidX-15,y:lidY+3})
 perform(c,dj,xx,434,.322,t,{...a,sit,walking:walk,steps:exit?leave*4.8:move*6.15,step:xx*.048,light:glow*.36,target,reach:hand,nod:a.nod+.12*sit})
 c.fillStyle='#392526';c.fillRect(661,265,154,10)
 line11(c,662,265,817,265,3,'#a06942')
 line11(c,667,260,766,260,6,'#656a73')
 for(let j=0;j<12;j++)line11(c,675+j*6,258,677+j*6,258,2,'#19252c')
 c.save();c.translate(745,258)
 c.transform(.9,-.05,(745-lidX)/64,(259-lidY)/64,0,0)
 c.fillStyle='#121622';c.fillRect(-28,-65,67,65)
 c.fillStyle='#253643';c.fillRect(-25,-62,61,57)
 if(glow){
  c.globalAlpha=glow
  c.fillStyle='#0c2436';c.fillRect(-25,-62,61,57)
  c.font='bold italic 9px Arial';c.fillStyle='#cbff91';c.fillText('JUMP UP',-20,-48)
  for(let j=0;j<26;j++){
   const h=3+Math.abs(Math.sin(j*.77+t*2))*15
   c.fillStyle=j%4?'#5ecadd':'#e9bd7a';c.fillRect(-19+j*1.87,-28-h/2,1.3,h)
  }
  c.fillStyle='#5ecadd';c.fillRect(-20,-12,47,1)
 }
 c.restore()
 line11(c,722,259,lidX-23,lidY,3,'#909da7')
 if(glow)glow11(c,731,232,114,'rgba(67,207,255,'+glow*.33+')')
 if(exit&&t<7.7){c.fillStyle='#c2fb73';c.fillRect(687,264,12,4);c.fillStyle='#b8c6ce';c.fillRect(699,265,5,3)}
 if(leave>.43)glow11(c,989,247,184,'rgba(253,172,80,'+leave*.4+')')
 c.restore()
}
