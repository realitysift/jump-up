const opponent=()=>dj===1?0:1
function later(){
 const s=save.step
 const [n,label,run]=[
  [0,'Prepare for the Depot',prepareStory],
  [3,'Check running order',stolen],
  [3,'Read the messages',evidence],
  [4,'Take the decks',showdown],
  [4,'After the set',ending]
 ][s-7]
 if(place!==n)setPlace(n,n===3?.42:.17)
 if(n>2){
  person(nia,opponent());nia.firstChild.style.transform='scaleX(-1)'
  if(n===3)nia.style.left='64%'
  nia.hidden=s===9||s===11
 }
 ui.innerHTML='<div class="hud"><div class="kicker">'+['Week three · 02:14','The Depot · 23:45','Service corridor · 00:08','Bank holiday · Depot','Lights up · 04:00'][s-7]+'</div><p>'+label+'</p></div><div class="hint">Rep '+(save.rep||0)+' · Booth monitor</div>'
 btn(ui,'Menu',options,'corner link')
 pin(label,s===8?.36:s===9?.53:.72,.47,s===8?.44:.6,run,true)
 if(s===7){windowPin();sleevePin()}
 if(s===9)pin('Unmarked door',.88,.5,.82,radio)
}
function scene(title,shots,done){
 clear();mode='cinema';let i=0
 function take(){
  const [speaker,line,action,cue]=shots[i]

  const side=speaker!==dj
  zoom=side?1.18:1.42;focus=side?.32:.62
  const actor=speaker===4?'<div class="message"><b>Mal</b><span>Bookings</span><em>•••</em></div>':portrait(speaker)
  panel.innerHTML='<div class="take '+(side?'reverse':'')+'">'+actor+'<div class="slate kicker">'+title+' &nbsp; / &nbsp; '+(i+1)+' · '+shots.length+'</div><article><small>'+action+'</small><div class="kicker">'+(names[speaker]||'Mal · Promoter')+'</div><p>'+line+'</p><div class="row"></div></article></div>'
  const row=panel.querySelector('.row')
  if(i)btn(row,'Back',()=>{i--;take()})
  btn(row,i===shots.length-1?'Continue':'Next',()=>{if(++i===shots.length)finish();else take()},'primary')
  if(place===0&&save.step===0&&i===1)btn(row,'Watch first',()=>{remember(title,shots);openDeck('firstlook')})
  btn(panel.firstChild,'Skip',finish,'corner')
  stopRail()
  if(cue){
   if(Number.isInteger(cue.sound))playPress(cue.sound,2)
  }
  if(save.tape&&place===4&&save.step===10&&i===shots.length-1)playPress(2,4)
  directShot(speaker,i,action,cue)
  const spoken=voiceCue(cue?.voice,panel.firstChild)
  if(!reduce){
   const face=panel.querySelector('.crop .art')
   face?.animate([{transform:'scale(.94) rotate(-3deg)'},{transform:'scale(1.02) rotate(1deg)'},{transform:'scale(1.04)'}],{duration:2200,easing:'ease-out',fill:'forwards'})
   panel.firstChild.animate([{opacity:.4},{opacity:1}],{duration:220})
  }
  if(speaker===4){note(860,.14,.08);note(670,.14,.07,ac.currentTime+.12)}
  else if(!spoken)note(i?110:74,.9,.13,ac.currentTime,42)
 }
 const finish=()=>{remember(title,shots);clear();zoom=1;done()}
 take()
}
function prepareStory(){
 room.classList.add('awake')
 scene('21 nights · 19 takes',[
  [3,'Midnight at the Depot. Mal wants you to shift forty tickets. Get your time in writing.','Voice message · Nia'],
  [dj,['Mum’s swapped her shift. She thinks I can put her handbag under the decks.','Dad used to unload vans there. Now he’s asked me to put his name on the door. Twice.','I sent the lighting desk a cue sheet. They’ve sent back a thumbs up and a photo of a single bulb.'][dj],'Booking confirmed · 00:00'],
  [dj,'Last rehearsal. If the link cable’s dead, I need to match the speed myself.','Take 20 · headphones on']
 ],()=>openDeck('tempo'))
}
function stolen(){
 const aj=[
  [4,'You’re on standby. Ortizem’s doing twelve.','New running order · 23:57'],
  [0,'Standby? I’ve just walked my mum past a poster with my name on it.','Forty wristbands. One left on his arm.'],
  [1,save.sleeve==='sent'?'Mal said you’d pulled out. I thought that photo was you making peace.':'He said you’d pulled out.','Seven missed calls from Mum.'],
  [0,'You’ve had three weeks to ask me. You knew where I was.','Their old intro leaks through the door.'],
  [1,'You put our first night on sale under your name. I found out from a flyer. I wasn’t ringing you after that.','He stops at the latch.'],
  [0,'I printed two hundred with both our names. Who gave you yours?','The stage door shuts.']
 ]
 scene('00:00 · Running order',dj===0?aj:dj===1?[
  [4,'AJ’s out. Cover midnight and I’ll settle the radio money too.','Outstanding · £180'],
  [1,'That’s two months’ rent on the studio. Send it first.','Payment received · £90'],
  [0,save.sleeve==='sent'?'That photo this morning. Was that your way of telling me?':'You knew my mum was coming.','AJ blocks the stage door.'],
  [1,'You knew I helped put that first night on. Didn’t see my name on the flyer.','One hand on the latch.'],
  [0,'You didn’t see the ones I printed then.','The MC calls Ortizem twice.']
 ]:[
  [4,'Ortizem on at midnight. You can have the last ten minutes if they stay.','The lighting tech unplugs the desk.'],
  [2,'You sold my set to forty people. They’re still on the coach.','Forty unread messages.'],
  [1,save.sleeve==='sent'?'I saw your photo. I’d have called if I’d known the coach was still coming.':'He said the coach was cancelled. He told AJ the same thing.','Ortizem turns the phone round.']
 ],()=>{checkpoint(9);world()})
}
function radio(){
 setPlace(5,.2);nia.hidden=true
 scene('87.6 · Off air',[[3,'Mind the kettle. It knocks us off air.','A red bulb blinks behind the glass.'],[3,'I kept the tape from that first night. Listen to the MC. Both names. Mal reprinted the flyer after the split.','Archive · Side B'],[dj,'Can I play this at the Depot? Just the bit where the mic cuts out and the room says it for him.','Unlocked · archive intro']],()=>{
  if(!save.tape){save.tape=true;save.rep=(save.rep||0)+1;checkpoint()}
  world()
 })
}
function evidence(){
 scene('Two receipts',[
  [3,'Two ticket links. Same set time. Forty sales on yours, forty on his. Look at the account number.','Nia forwards two statements.'],
  [opponent(),dj===1?'He sent me the other link on Monday. I thought it was an old one.':'I saw both links on Monday. He owed me for the radio show. I kept quiet.','Read at 00:11'],
  [4,'Bank holiday. You both get twenty minutes. Keep this between us and yours is paid up front.','Mal is typing…']
 ],()=>modal('Who gets the receipts?','Nia can put the night on herself if she has proof. Mal can pay your travel tonight.',
 ['Send to Nia',()=>deal(false),'primary'],['Take the fee',()=>deal(true)]))
}
function deal(paid){
 save.paid=paid;save.receipt=true;save.rep??=0;save.rep+=paid?0:2;checkpoint(10);world()
}
function showdown(){
 scene('The Depot · Changeover',[
  [save.paid?4:3,save.paid?'There’s your envelope. No guest list this time.':'We hired the room direct. Everyone’s been paid. Even the bloke with the smoke machine.','Two slots · one return booking'],
  ...photoBeat(),
  [opponent(),'Two stars to beat. Don’t wait for me to leave you a nice easy intro.','The last tune is running.'],
  [dj,save.tape?'That’s Half Fare. Listen. Both sides on the same tape.':'Leave it running. I’ll come in underneath.','Match the speed. Blend. Swap the bass. Hit the new phrase.']
 ],()=>openDeck('duel'))
}
function ending(){
 const won=save.duel===3,retained=!won&&save.record===3
 scene('House lights · '+save.duel+' / 3',[
  [opponent(),retained?'I got you that time. You can keep your Saturday. I want the rematch.':won?'You got the Saturday. I’m still not sharing a billing with you.':'Saturday’s mine. I heard that last changeover.',save.lastDuel?readTiming(save.lastDuel):'The engineer pulls the faders down.'],
  [3,save.paid?'Mal’s short on the support fees again. Did you get yours?':'The crew want you back for the next one. Your call who opens.','A taxi waits outside.'],
  [dj,won?['Mum’s sent a video. Three minutes of her coat pocket. You can hear every word.','Dad says the bass still rattles the shutters out back. Reckons he can fix that Sunday.','The lighting tech just texted. Apparently I owe him a bulb.'][dj]:'Send me the recording. I want to hear where I lost it.','First train in twelve minutes.']
 ],duelResult)
 function duelResult(){
  modal(retained?'Saturday retained':won?'Saturday resident':'Another round','Rep '+save.rep+' · '+(save.paid?'Paid booking':'Independent crew')+(save.tape?' · Archive tape':''),...(Number.isFinite(save.lastDuel?.offsetMS)?[['Hear timing',()=>soundReview(duelResult)]]:[]),['Replay duel',()=>{checkpoint(10);world()},'primary'],['Title',title])
 }
}
