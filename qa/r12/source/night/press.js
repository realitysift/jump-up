// First Press. Optional object in the week-three bedroom. No change to gig scores.
const pressSides=[
 {dj:'AJ',mix:'Shutters',bar:[41,164,97],detail:'The thick marker’s gone through the sleeve. Under it, two names in biro.'},
 {dj:'Ortizem',mix:'First light',bar:[149,66,17],detail:'On the back, a date and a bus fare. Someone’s worked out how far they could walk for £1.75.'}
]
function sleevePin(){
 const b=pin('White label',.245,.52,.3,()=>sleeve())
 b.innerHTML='<i>◎</i><b>White label</b>';b.classList.add('sleevePin')
}
function sleeve(side=0){
 clear();mode='sleeve';zoom=1.27;focus=.27
 const cut=pressSides[side],letter=side?'B':'A'
 panel.innerHTML='<section class="sleeve side'+side+'"><div class="disc"><div class="label"><small>JU &nbsp; 001 &nbsp; / &nbsp; '+letter+'</small><b>Half Fare</b><em>AJ + Ortizem</em></div></div><article><div class="kicker">First pressing &nbsp; / &nbsp; Side '+letter+'</div><h2>'+cut.mix+'</h2><strong>'+cut.dj+'’s mix</strong><p>'+cut.detail+'</p><div class="row"></div><div class="decision"></div></article></section>'
 const row=$('.sleeve .row'),disc=$('.disc')
 const play=btn(row,muted?'Unmute & play':'Play '+letter,()=>{
  if(railPlayer){stopRail();return}
  if(muted){muted=false;volume()}
  ac.resume();disc.classList.add('spin');play.textContent='Stop'
  playPress(side,8,()=>{disc.classList.remove('spin');play.textContent='Play '+letter})
 })
 btn(row,'Flip',()=>sleeve(1-side))
 btn(row,save.sleeve?'Replay':'Remember',memory,'primary')
 btn($('.sleeve'),'Back',world,'corner link')
 $('.decision').textContent=save.sleeve==='sent'?'Photo sent · Both names visible':save.sleeve==='kept'?'Photo kept in the sleeve':''
}
function memory(){
 setPlace(5,.35);nia.hidden=true
 // Voltrix took the photo. Frame the same two people from every perspective.
 scene('87.6 FM · Last winter',[
  [1,'Don’t lean on that.','A mug creeps towards the edge of the desk.',{angle:'wide',act:'warn'}],
  [0,'I’m nowhere near it.','The bass comes back in. The mug moves again.',{angle:'near',act:'look',sound:0}],
  [1,'That’s your kick doing that. Leave it.','Ortizem marks the spot with a strip of tape.',{angle:'reverse',act:'smile'}],
  [0,'What do we call it then?','One blank label. Two mixes.',{angle:'wide',act:'look'}],
  [1,'Half Fare. You got the bus here, we’re walking back.','The record turns over. The same notes come back softer.',{angle:'reverse',act:'look',sound:1}],
  [0,'Go on, put yours first. I’ve got the whole A-side.','Voltrix takes a photo before the ink dries.',{angle:'near',act:'smile'}]
 ],()=>{
  setPlace(0,.3)
  if(save.sleeve){sleeve();return}
  const recipient=['Ortizem','AJ','both of them'][dj]
  snapshotChoice(recipient)
 })
}
function filePhoto(choice){
 if(save.sleeve)return
 save.sleeve=choice;checkpoint()
 const lines=choice==='sent'?
 [[dj,['Found this. I’d forgotten about that mug.','You still owe me half a bus fare.','Found the photo. You two were good together.'][dj],'Photo attached · Half Fare'],
  [opponent(),['It’s still there. They keep the spare needles in it.','I walked back as well, you cheeky sod.','Five minutes between takes. That’s when we were good.'][dj],'Read · 02:17']]:
 [[dj,['I’ll give it to him after the set.','If he wants to talk he knows where I am.','That’s theirs to sort out.'][dj],'The photo slips back inside the sleeve.']]
 scene('02:17 · Half Fare',lines,world)
}
function photoBeat(){
 if(!save.sleeve)return []
 if(save.sleeve==='sent')return [[opponent(),[
  'I kept that photo. Doesn’t mean I’m going easy on you.',
  'I’ll buy you a day pass if you win. You can ride round on it all Sunday.',
  'AJ asked for a print. Don’t tell him I did too.'
 ][dj],'Half Fare · Two names in biro.']]
 return [[dj,[
  'Nearly sent you a photo the other night. I’ll show you after.',
  'I found our first white label. Nearly brought it down.',
  'I’ve still got the photo from the radio. I’ll bring it next time.'
 ][dj],'A folded corner in the record bag.']]
}

// Staged takes. A leaves room for a broken bass response. B holds the chords.
// The off-air cassette switches sides after two bars, before the duel loads.
function playPress(side,bars,onStop=null){
 runRail(null,null,onStop,bars,side)
}
function pressBeat(bus,side,k,t){
 const col=k%8,bar=(k>>3)%8
 const take=side===2?Number(bar>=2):side
 const z=(layer,col,v=1,b=0)=>fireHit(bus,layer,col,t+trainStep*b,v)
 const pattern=pressSides[take].bar
 const pickup=!take&&bar%4===3&&col>4
 if(!pickup){
  if(col===0||col===5)z(3,col,take?.76:.95)
  if(col===2||col===6)z(4,col,take?.74:1)
  if(col===3&&bar%2)z(4,col,.22,.49)
  z(5,col,col%2?1:.56)
  if(take||bar%4===2)z(5,col,col%2?.39:.23,.54)
 }
 if(take){
  if(col===0||col===5){z(6,bar%4,col===0?.91:.61);z(6,bar%4,.22,1.52)}
  if((pattern[0]>>col)&1){z(0,(col+bar%2)%8,.67);z(0,(col+bar%2)%8,.28,1.5)}
  if((pattern[2]>>col)&1||col===1||col===5)z(2,col,.84)
 }else{
  if(col===7&&bar%2){z(4,0,.55);z(4,0,.37,.5)}
  if(pattern[1]>>col&1)z(1,col,.75)
  if(bar%2===0&&(pattern[0]>>col&1))z(0,col,.78)
  if(!pickup&&([99,181,105,13][bar%4]>>col&1))z(7,col===7?5:col,.96)
 }
}
function snapshotChoice(recipient){
 const view=document.createElement('div')
 view.className='printShot'
 view.innerHTML='<figure><div class="instant"><div class="art"></div><div class="art"></div><div class="whiteLabel">½</div></div><figcaption>AJ + ORTIZEM &nbsp; / &nbsp; 87.6</figcaption></figure><article><small class="kicker">Bedroom &nbsp; / &nbsp; 02:17</small><h2>Both names</h2><p>Voltrix caught the pair of them just before the first play. Send the photo to '+recipient+'?</p><div class="row"></div></article>'
 panel.replaceChildren(view)
 const row=view.querySelector('.row')
 btn(row,'Keep it here',()=>filePhoto('kept'))
 btn(row,'Send photo',()=>filePhoto('sent'),'primary')
}
