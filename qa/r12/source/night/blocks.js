// Streets run in screen coordinates. Each footprint has its own south-facing elevation.
const blocks=[
 [0,-25,432,135,232,'FRANK’S  •  TYRES','#eb9670'],
 [432,-25,257,145,153,'THE WIRE','#ffbf66'],
 [689,-25,391,119,265,'WICK  OFFICES','#8eb4ee'],
 [1080,-25,346,163,202,'NIGHT PRINT','#ff608a'],
 [1426,-25,494,125,260,'EAST END WAREHOUSE','#a59aea'],
 [0,235,310,213,200,'THE COACH & BELL','#ffb14a'],
 [310,264,197,184,144,'BARBER','#79dcdc'],
 [610,263,324,147,178,'REWIND   /   RECORDS','#ff5680'],
 [934,263,168,86,94,'REPAIRS','#8ccbe3'],
 [1220,249,374,187,232,'VALE  FM','#6cedd7'],
 [1694,222,226,196,170,'FISH  &  CHIPS','#e5acff'],
 [0,739,387,212,190,'DUNSTON  WORKS','#89aaf1'],
 [496,718,241,146,153,'LAUNDERETTE','#ff9b65'],
 [737,718,159,225,199,'CAFE','#ffe98c'],
 [992,726,413,204,193,'THE  CELLAR','#b4f684'],
 [1405,812,128,118,110,'BOX  3','#fdb065'],
 [1621,732,299,151,218,'MARKET  STORES','#b490fc'],
 [0,1130,1920,95,120,'','#708eb5']
]
function buildStreet(){
 let seed=7081
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let c
 function canvas(w,h){
  let tile=document.createElement('canvas');tile.width=w;tile.height=h;c=tile.getContext('2d')
  return tile
 }
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 function tone(x,y,w,h,a,b){
  const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,a);g.addColorStop(1,b);rect(x,y,w,h,g)
 }
 function pool(x,y,r,col){
  c.save();c.translate(x,y);c.scale(1,.5)
  let g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,col);g.addColorStop(1,'transparent');rect(-r,-r,2*r,2*r,g);c.restore()
 }
 const floor=canvas(1920,1150)
 rect(0,0,1920,1150,'#243344')
 for(let j=0;j<1150;j+=24)for(let i=(j%48)-24;i<1920;i+=48)rect(i,j,47,23,random()<.5?'#313e50':'#303b4c')
 for(const [y,h] of [[535,142],[1010,98]]){
  tone(0,y,1920,h,'#0e1929','#22253a')
  for(let x=0;x<1920;x+=68)rect(x,y+h/2,36,3,'#b4b4b689')
  for(let i of [y-5,y+h])rect(0,i,1920,5,'#69758b')
  for(let i of [8,14,h-8,h-14])rect(0,y+i,1920,2,'#eaae5699')
  for(let x of [558,1152,1646])for(let z=y+4;z<y+h;z+=15)rect(x-29,z,58,8,'#cad7e25b')
 }
 for(let [x,y,w,d,h,name,col] of blocks){
  rect(x-18,y-10,w+36,d+18,'#04112253')
  pool(x+w/2,y+d+20,Math.min(200,w),col+'9a')
  for(let j=0;j<130;j++)rect(x+w*(.2+random()*.6),y+d+random()**2*165,random()*26,1+random()*2,col+'4a')
  for(let j=0;j<w;j+=80)rect(x+j,y+d,2,15,'#0004')
 }
 for(let j=0;j<32000;j++)rect(random()*1920,random()*1150,random()*6,random()*1.5,random()<.5?'#d6ecff17':'#02001640')
 for(let x of [73,395,840,1280,1785])for(let y of [511,696]){
  pool(x,y,112,'#ffbf6588')
  for(let j=0;j<40;j++)rect(x-15+random()*32,y+random()*100,random()*13,2,'#feb97638')
 }
 for(let [x,y,t] of [[570,392,'PRINT YARD   ↑'],[1170,398,'ECHO LANE   ↑'],[958,904,'THE CUT   ↓']]){
  c.save();c.translate(x,y);c.rotate(-Math.PI/2);c.font='bold 13px monospace';c.fillStyle='#bbcad578';c.fillText(t,0,0);c.restore()
 }
 const walls=blocks.map(([x,y,w,d,h,name,col],n)=>{
  const tile=canvas(w+16,d+h+24)
  c.translate(8,24)
  // Roof gravel, skylights, parapets, stacks and vents.
  rect(0,0,w,d,'#10182a');tone(4,4,w-8,d-8,'#334058','#18243a')
  for(let i=9;i<w;i+=36)rect(i,6,2,d-9,'#616b7a38')
  for(let i=23;i<w-48;i+=n%2?128:174){
   let j=11+random()*d*.37
   rect(i+6,j,46,30,'#0d1524');rect(i,j,44,28,'#53617a');rect(i+3,j+2,38,24,'#202c3d')
   for(let k=0;k<6;k++)rect(i+4,j+3+k*4,36,1,'#52607b')
  }
  rect(9,d-22,w-18,15,'#0c1324');rect(9,d-22,w-18,2,'#566784')
  for(let i=21;i<w-40;i+=121){rect(i,4,23,31,'#1a2130');rect(i,-2,23,11,'#63637a');rect(i+3,0,16,6,'#0f1723')}
  if(n%3===0){
   rect(w*.41,d*.38,w*.43,d*.29,'#111929')
   for(let a=0;a<4;a++)tone(w*.41+3+w*.106*a,d*.38+2,w*.1-2,d*.29-4,'#3e6684',a===1?'#9e7067':'#2c334b')
  }else{
   const u=w*.64,v=d*.63
   pool(u,v,34,'#000c')
   c.strokeStyle='#72758a';c.lineWidth=2;c.beginPath();c.moveTo(u,v);c.lineTo(u,v-38)
   for(let j=0;j<4;j++){c.moveTo(u-19+j*3,v-36+j*6);c.lineTo(u+15-j*2,v-40+j*6)}
   c.stroke()
   if(n===9){
    c.fillStyle='#ff5161';c.beginPath();c.arc(u,v-39,3,0,Math.PI*2);c.fill()
   }
  }
  c.translate(0,d)
  const brick=['#533243','#3a353d','#514452','#383349','#373249','#583138'][n%6]
  tone(0,0,w,h,brick,'#161729')
  for(let j=0;j<h;j+=6)for(let i=j%12;i<w;i+=15)rect(i,j,14,5,random()<.5?'#05031632':'#fea77510')
  for(let row=0;row<Math.floor((h-89)/54);row++){
   for(let i=16;i<w-38;i+=51){
    let y=13+row*54
    rect(i-3,y-2,36,43,'#0b1221');tone(i,y,30,37,random()<.44?'#fca469':'#445678','#182237')
    rect(i+14,y,2,38,'#121725');rect(i,y+12,31,3,'#131629')
    rect(i-5,y+39,39,3,'#736076')
   }
  }
  for(let i of [5,w-10]){rect(i,0,5,h,'#151928');rect(i,0,1,h,'#7c7182')}
  rect(-2,-4,w+4,6,'#68728a');rect(0,2,w,4,'#111726')
  if(!name)return tile
  c.translate(0,h-91)
  rect(10,0,w-20,91,'#0b121e')
  for(let i=17;i<w-50;i+=42){
   tone(i,34,38,52,col+'c5','#222034')
   for(let j=0;j<14;j++)rect(i+random()*33,54+random()*26,4+random()*6,7,'#0a1423aa')
   rect(i,49,38,3,'#0e192a');rect(i,69,38,2,'#1c192d')
   if(n%3===0)for(let k=34;k<85;k+=4)rect(i,k,38,1,'#11101c96')
  }
  let door=Math.floor(w*.49)
  rect(door-5,29,50,62,'#091527');tone(door,34,40,55,'#17253b','#0a1022');rect(door+5,38,30,22,col+'8c')
  rect(door+33,65,3,8,'#fff2ac');rect(door-5,89,48,2,col)
  rect(10,2,w-20,26,col+'21');rect(10,1,w-20,2,col);rect(10,28,w-20,2,col)
  c.save();c.textAlign='center';c.font='900 18px Arial';c.shadowBlur=9;c.shadowColor=col;c.fillStyle=col;c.fillText(name,w/2,22,w-32);c.restore()
  if(n%2&&w>200)for(let i=16;i<w-23;i+=12)rect(i,31,12,10,i%24===4?col:'#332035')
  for(let j=0;j<3;j++){rect(11+j*9,58+j*2,8,14,['#cf507a','#ddba65','#80ccd5'][j]);rect(11+j*9,60+j*2,7,3,'#152030')}
  if([0,3,5,7,9,12,14].includes(n)){
   const x=w-38
   rect(x,-31,6,37,'#0b1022');rect(x,-31,37,4,'#090d18')
   rect(x+13,-27,29,47,'#090f1e');rect(x+15,-25,25,43,col)
   rect(x+17,-23,21,39,'#201d32')
   c.fillStyle=col;c.font='bold 24px Arial';c.textAlign='center';c.fillText(n===7?'◉':n===9?'♫':n===5?'★':n===14?'↓':'✦',x+27,5)
  }
  return tile
 })
 return {floor,walls}
}
