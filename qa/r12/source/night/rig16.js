// Planar two-link IK. Bend sign distinguishes knees from elbows.
// Clamp unreachable goals, including a small flexion margin at full extension.
function joint16(x,y,u,v,a,b,sign){
 const dx=u-x,dy=v-y,len=Math.hypot(dx,dy)||1,d=clamp(len,Math.abs(a-b)+4,a+b-1)
 const l=(d*d+a*a-b*b)/(2*d),h=sign*Math.sqrt(Math.max(0,a*a-l*l))
 return [x+(l*dx+h*dy)/len,y+(l*dy-h*dx)/len,x+d*dx/len,y+d*dy/len]
}
// A single bent silhouette around the joint. Highlights follow the bend.
function limb16(c,x,y,j,k,u,v,width,col,shadow,lit){
 const a=lerp11(x,j,.78),b=lerp11(y,k,.78),d=lerp11(u,j,.74),e=lerp11(v,k,.74)
 c.save();c.lineCap='round';c.lineJoin='round'
 function pass(w,ink,off){
  c.beginPath();c.moveTo(x+off,y);c.lineTo(a+off,b)
  c.quadraticCurveTo(j+off,k,d+off,e);c.lineTo(u+off,v)
  c.strokeStyle=ink;c.lineWidth=w;c.stroke()
 }
 pass(width+5,'#121522',0);pass(width,shadow,0)
 pass(width*.86,col,-width*.055);pass(width*.32,lit,-width*.23)
 pass(width*.06,'#ffffff14',-width*.36)
 c.restore()
}
function stance16(c,id,paint,sit,walk,step,hips){
 for(const s of [1,-1]){
  const phase=step+(s<0?1:0),q=phase%2
  // During stance the ankle travels backwards at the same speed as the hips.
  const swing=Math.max(0,q-1),lift=Math.sin(Math.PI*swing)**2
  const dx=.5-q+2*ease(swing)
  const foot=lerp11(48*s,dx*202+15*s,walk)+sit*(151-27*s)
  const y=-52-53*lift*walk
  const x=s*40,top=hips+4
  const [kx,ky,ax,ay]=joint16(x,top,foot,y,209,214,1)
  limb16(c,x,top,kx,ky,ax,ay,81,'#212130','#121323','#302e3a')
  line11(c,kx-17,ky-10,kx+20,ky-16,4,'#10132480')
  c.save();c.translate(ax,ay);c.rotate(.29*Math.sin(swing*2*Math.PI)*lift*walk)
  paint([179,178,163,219][id],[896,877,909,882][id],116,103,-41,-50,116,105);c.restore()
 }
}
function sleeve16(c,id,far,o,paint,t){
 const dir=id===3?-1:1,sign=far?dir:-dir
 const {sit=0,reach=0,gesture=0,walking=0,step=0}=o
 const g=gesture*(far?1:.23),r=far?reach:0
 const sw=-sign*walking*Math.cos(Math.PI*step)
 const x=192+sign*91+dir*(r*22+g*12),y=247-r*22-g*14+sw*4
 let u=x+dir*(40+sit*89+g*125)+sw*64
 let v=y+249-sit*94-g*163-sw*sw*16
 if(r&&o.target){
  const pt=c.getTransform().inverse().transformPoint(o.target)
  u=lerp11(u,pt.x-38,r);v=lerp11(v,pt.y+14,r)
 }
 const [jx,jy,hx,hy]=joint16(x,y,u,v,142,128,-dir)
 const orange=id===3,green=id===0,ink=features[id][6],skin=features[id][5]
 const dark=orange?'#8f420e':green?'#06261e':'#171825'
 const mid=orange?'#cb7118':green?'#0c432f':ink
 const light=orange?'#e98e28':green?'#14583b':'#ffffff14'
 const w=orange?84:72
 limb16(c,x,y,jx,jy,hx,hy,w,mid,dark,light)
 // Drape the original cloth along the IK centreline. Cross sections turn
 // gradually through the elbow. Keep the rounded outer contour underneath.
 const upper=Math.atan2(x-jx,jy-y),lower=Math.atan2(jx-hx,hy-jy)
 const bend=Math.atan2(Math.sin(lower-upper),Math.cos(lower-upper))
 c.save();c.globalAlpha*=.79
 for(let b=0;b<12;b++){
  const z=(b+.5)/12,along=z*270
  const p=Math.min(1,along/142),q=Math.max(0,(along-142)/128)
  const width=w*(1-.12*z)
  c.save()
  c.translate(lerp11(x,jx,p)+(hx-jx)*q,lerp11(y,jy,p)+(hy-jy)*q)
  c.rotate(upper+bend*phase11(z,.36,.68))
  paint(orange?43:45,210+22*b,61,24,-.5*width,-12,width,25)
  c.restore()
 }
 c.restore()
 // Articulated forearm, knitted cuff and relaxed fingers all share a wrist.
 c.save();c.translate(hx,hy)
 const angle=Math.atan2(jx-hx,hy-jy)
 c.rotate(angle)
 for(const z of [-100,-85,-68,-29]){
  c.beginPath();c.moveTo(-w*.4,z);c.quadraticCurveTo(-3,z+11,w*.36,z-3)
  c.strokeStyle=dark;c.lineWidth=3.5;c.stroke()
 }
 c.translate(0,12);c.rotate(-.27*angle-dir*(g*.29+r*.34))
 oval11(c,0,21,18,27,skin)
 for(let n=0;n<4;n++){
  const px=(n-1.5)*8
  line11(c,px,29,px+dir*(3+g*n),45+6*Math.sin(n)-n,7,skin)
  if(n<3)line11(c,px+4,32,px+5,44,1.3,'#451d2288')
 }
 line11(c,dir*14,12,dir*22,29,10,skin)
 line11(c,-23,0,23,0,19,dark)
 c.restore()
}
