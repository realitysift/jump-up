// Keep both eye lines stable across cuts. Move the head about the base of the neck.
function bust(id,flip=false){
 return '<div class="performer '+(flip?'flipped':'')+'" style="--slot:'+id*100/3+'%"><div class="bodyArt"><div class="art coat"></div><div class="art look"></div></div></div>'
}
function directShot(speaker,index,caption,cue){
 const shot=panel.firstChild
 if(place===0&&save.step===0){
  shot.classList.add('deskShot')
  if(index===0){
   shot.querySelector('.crop').remove()
   shot.insertAdjacentHTML('afterbegin',bust(dj)+'<div class="screenGlow"></div><div class="lid"><b>JU</b></div>')
  }else{
   const crop=shot.querySelector('.crop');crop.style.transform='none'
   shot.insertAdjacentHTML('beforeend','<div class="recording"><span>●</span> NIA &nbsp; / &nbsp; 01 <div>'+Array.from({length:26},(_,i)=>'<i style="animation-delay:-'+(i*117%650)+'ms"></i>').join('')+'</div></div>')
  }
 }
 const faceOff=cue||place===3&&save.step===8||place===4&&save.step===10
 if(!faceOff||speaker===3||speaker===4)return
 shot.querySelector('.crop')?.remove()
 shot.classList.add('duet')
 const [left,right]=cue?(cue.pair||[0,1]):[dj,opponent()]
 if(cue){
  shot.classList.add('memory',cue.angle==='reverse'?'reverseShot':cue.angle)
  zoom=cue.angle==='wide'?1.09:1.48;focus=speaker===left?.35:.67
 }
 const speaking=speaker===left?'leftVoice':'rightVoice'
 shot.classList.add(speaking)
 shot.insertAdjacentHTML('afterbegin','<div class="twoShot">'+bust(left)+bust(right,true)+'</div>')
 const pair=shot.querySelectorAll('.performer')
 const turn=Number(speaker!==left),active=pair[turn],waiting=pair[1-turn]
 active.classList.add('speaking')
 const action=shot.querySelector('small')
 action.textContent=caption
 if(reduce)return
 if(cue){
  const nod=cue.act==='look'?10:cue.act==='warn'?-6:-3
  active.querySelector('.look').animate([{rotate:'0deg'},{rotate:nod+'deg',offset:.43},{rotate:(nod*.35)+'deg'}],{duration:1340,easing:'ease-in-out',fill:'forwards'})
  active.animate([{translate:'-50% 0'},{translate:'-48% 1.8cqh'},{translate:'-50% .5cqh'}],{duration:1630,easing:'ease-in-out'})
  waiting.querySelector('.look').animate([{rotate:'0deg'},{rotate:(cue.act==='look'?8:4)+'deg'},{rotate:'-1deg'}],{delay:480,duration:1250,easing:'ease-in-out'})
  if(!cue.pair&&index===5)shot.querySelector('.twoShot').animate([{opacity:1},{opacity:.55},{opacity:1}],{delay:670,duration:260})
  return
 }
 const sign=turn?-1:1
 active.animate([{marginLeft:(-sign*4)+'cqw',marginTop:'1cqh'},{marginLeft:'0px',marginTop:'0px'}],{duration:540,easing:'ease-out'})
 active.querySelector('.look').animate([{rotate:'4deg'},{rotate:'-3deg',offset:.38},{rotate:'1deg'}],{duration:980,easing:'ease-out'})
 waiting.querySelector('.look').animate([{rotate:'0deg'},{rotate:'6deg'},{rotate:'4deg'}],{delay:460,duration:830,easing:'ease-in-out',fill:'forwards'})
 if(place===3&&index===3){
  shot.querySelector('.twoShot').animate([{backgroundColor:'transparent'},{backgroundColor:'#ff8b5c48'},{backgroundColor:'transparent'}],{duration:1400})
  ;[110,164.81,220,196].forEach((f,k)=>note(f,.29,.14,ac.currentTime+k*60/174))
 }
}
function recap(){
 const log=save?.journal||[]
 const box=document.createElement('div');box.className='full'
 panel.replaceChildren(box)
 const book=document.createElement('article');book.className='book';box.append(book)
 const h=document.createElement('div');h.className='kicker';h.textContent='Saved conversations';book.append(h)
 const content=document.createElement('div');content.className='history'
 for(const [t,rows] of log.slice().reverse()){
  const h=document.createElement('h3');h.textContent=t;content.append(h)
  for(const [s,l] of rows){
   const row=document.createElement('p'),name=document.createElement('b')
   name.textContent=s+'  ';row.append(name,l);content.append(row)
  }
 }
 book.append(content);btn(book,'Back',options,'primary')
}
function remember(title,shots){
 if(!save||sandbox)return
 const log=save.journal??=[]
 const existing=log.findIndex(v=>v[0]===title)
 if(existing>=0)log.splice(existing,1)
 log.push([title,shots.map(([speaker,text])=>[names[speaker]||'Mal',text])])
 if(log.length>16)log.shift()
 checkpoint()
}
