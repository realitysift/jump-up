// Isolated review shot. No code in this file runs in the shipped game.
()=>{
 const row=speech11.slot3,clip=row.directed||row,lead=.54
 const scene={shot:0,t:0},list=[{...clip,key:'slot',actor:3,start:lead,end:lead+clip.duration,buffer:true}],ready=true
 /* ORIGINAL DIRECTION */
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.width=1280;canvas.height=720
 const art=()=>Object.assign(document.createElement('canvas'),{width:384,height:800})
 const base=art(),arm=art()
 const path=new Path2D('M119 210 Q134 260 111 370 L113 415 Q129 457 120 520 L0 520 L0 232 Q76 204 119 210')
 let g=arm.getContext('2d')
 g.clip(path);g.drawImage(atlas,1152,0,384,800,0,0,384,800)
 g=base.getContext('2d')
 // Restore the hidden seam and denim behind the raised sleeve.
 g.save();g.clip(new Path2D('M145 219 L145 408 L160 424 L150 575 L132 660 L104 660 L111 418 Q83 341 119 219Z'))
 g.drawImage(atlas,1284,229,37,187,78,229,65,187)
 g.drawImage(atlas,1290,421,41,230,98,415,68,230)
 g.restore()
 g.save();g.clip(new Path2D('M0 0 H384 V800 H88 L132 422 L125 388 L130 239 L0 188Z'))
 g.drawImage(atlas,1152,0,384,800,0,0,384,800);g.restore()
 const rot=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
 function offer(t,o){
  const pulse=(a,b,d,e)=>phase11(t,a,b)*(1-phase11(t,d,e))
  const lean=pulse(1.7,2.63,3.22,4.27),settle=pulse(.15,.83,1.58,2.37)
  const ask=pulse(1.87,2.6,3.12,3.98),lift=pulse(1.95,2.74,3.02,4.25)
  const wrist=pulse(2.18,2.78,3.12,4.05),me=pulse(3.21,3.68,3.87,4.59)
  const shift=12*settle-28*lean+9*me
  const head=.055*settle-.105*lean+.09*me+.018*Math.sin(t*4)
  c.save();c.translate(185,464);c.rotate(shift/480);c.translate(-185,-464)
  // Vary displacement across the spine so the belt stays over the supporting leg.
  const dx=y=>shift*.22*phase11(y,535,230)
  for(let y=213;y<760;y++)c.drawImage(base,0,y,384,1,dx(y),y,384,1.2)
  for(let y=0;y<213;y++){
   const a=head*(1-phase11(y,137,213))
   c.save();c.translate(191+dx(y),154);c.rotate(a)
   c.drawImage(base,0,y,384,1,-191,y-154,384,1.9);c.restore()
  }
  c.save();c.translate(191+dx(121),154);c.rotate(head);c.translate(-191,-154)

  if(o.jaw>.1){c.save();c.translate(168,121);c.rotate(-.23);oval11(c,0,0,8,o.jaw,'#321017');if(o.jaw>2)oval11(c,0,-1.7,6,1,'#eee1ce');c.restore()}
  if(pulse(.96,1.03,1.06,1.13)>.52||pulse(3.23,3.29,3.31,3.39)>.55){
   for(let [x,y] of [[182,85],[148,92]]){oval11(c,x,y,9,5,'#9b4c29');line11(c,x-7,y+2,x+7,y-1,2.6,'#25131a')}
  }
  c.restore()
  // Bend a continuous sleeve around the elbow. Transport the weave with
  // the tangent, then rotate the palm separately from the closing fingers.
  const upper=.018+.12*ask-.26*me,lower=.03+1.98*lift-1.44*me
  let x=101+dx(220),y=210-10*ask-6*me
  for(let h=210;h<520;h++){
   const a=lerp11(upper,lower,phase11(h,333,409))
   const centre=101-31*phase11(h,210,367)+19*phase11(h,424,520)
   const drift=centre-(101-31*phase11(h-1,210,367)+19*phase11(h-1,424,520))
   const [u,v]=rot(drift,1,a);x+=u;y+=v
   c.save();c.translate(x,y);c.rotate(a)
   c.drawImage(arm,0,h,150,1,-centre,-1,150,2.8);c.restore()
  }
  c.save();c.translate(x,y);c.rotate(lower-.17*wrist-.19*me)
  const skin='#9e4b2b',rim='#361820'
  for(let i=0;i<4;i++){
   let x=(i-1.5)*8,tip=x+(i-1.5)*wrist*1.6,hy=[60,67,65,56][i]-me*8
   for(let [w,col] of [[10,rim],[7,skin],[2,'#d78956']]){
    c.beginPath();c.moveTo(x,24);c.quadraticCurveTo(x,45,tip,hy-8);c.lineTo(tip+3-6*wrist,hy)
    c.lineWidth=w;c.lineCap='round';c.strokeStyle=col;c.stroke()
   }
  }
  oval11(c,0,15,20,25,rim);oval11(c,0,16,18,24,skin)
  line11(c,10,11,23+5*wrist,31,13,rim);line11(c,10,11,23+5*wrist,31,10,'#b9633b')
  line11(c,-17,-3,17,-3,8,'#623615');c.restore();c.restore()
 }
 window.take17=t=>{
  scene.t=t;const pose=direction15(3)
  for(let i=0;i<2;i++){
   c.save();c.translate(i*640,0);c.beginPath();c.rect(0,0,640,720);c.clip()
   const bg=c.createLinearGradient(0,0,640,650);bg.addColorStop(0,'#1a2636');bg.addColorStop(.62,'#451b36');bg.addColorStop(1,'#0c1022');c.fillStyle=bg;c.fillRect(0,0,640,720)
   for(let n=0;n<16;n++){c.fillStyle='#0f0b212e';c.fillRect(0,45*n,640,4)}
   glow11(c,530,320,380,'#f0376144');glow11(c,28,400,320,'#26c8e32a')
   c.save();c.translate(212,68);c.scale(.93,.93)
   if(i)offer(t,pose);else perform(c,3,192,985,1,t,pose)
   c.restore()
   c.fillStyle='#0b1021';c.fillRect(0,0,640,55);c.fillRect(0,659,640,61)
   c.fillStyle=i?'#bafa99':'#e0e6f4';c.font='bold 21px sans-serif';c.fillText(i?'B    /    POSE STUDY':'A    /    BUILD 16',34,36)
   c.restore()
  }
  c.fillStyle='#f8f6f1';c.font='23px sans-serif';c.textAlign='center'
  c.fillText(t<.5||t>4.65?'NIA    /    REWIND':t<2.55?'I’ve got ten minutes spare at the Cellar.':t<3.36?'You want them?':'Or shall I go first?',640,696)
  c.textAlign='left';c.fillStyle='#8893ad';c.fillRect(639,0,2,659)
  return canvas.toDataURL('image/jpeg',.95).split(',')[1]
 }
}
