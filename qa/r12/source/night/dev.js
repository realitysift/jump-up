const DEV=true
let labPanel=null
let sandbox=false,backup=null,difficulty='Club',lessonStart=0,allGear=false
const storySteps=['Bedroom','Send demo','Meet Nia','Cellar door','First booking','Score ticket','Afterparty','Three weeks','Stolen slot','Evidence','Depot battle','Aftermath']
const lessons=['Hear the band','Count a bar','Play & cue','Beatmatch','Crossfade','Bass swap','Phrase timing','Manual tempo']
function seed(step){
 save={...initial(),dj,step,pact:true,latest:2,best:step>=5?2:0,energy:90,score:800,rep:step>=5?2:0,monitor:step>=7||allGear,usb:step>=1,trained:step>=5,receipt:step>=10,duel:step===11?3:0,record:step===11?3:0}
}
function devClose(){
 $('#lab').hidden=true
 if(film?.devHold){film.devHold=false;film.freeze(false)}
 if(frame)frame.contentWindow.postMessage('resume04','*')
}
function enterTest(fn){
 sound()
 if(frame)leaveDeck()
 endVisit()
 if(!sandbox){backup=save?structuredClone(save):null;sandbox=true}
 stage.classList.add('testing')
 devClose();clear();lessonStart=0;fn()
}
function restore(){
 readings.clear();auditions.clear()
 if(frame)leaveDeck()
 endVisit()
 mock14=empty14();sandbox=false;allGear=false;difficulty='Club';lessonStart=0
 stage.classList.remove('testing')
 save=backup;dj=save?.dj??0;backup=null
 devClose();title()
}
function lab(){
 const box=$('#lab')
 if(!box.hidden){devClose();return}
 stopRail();resetStick()
 district?.reset()
 if(film&&!film.paused&&!film.over){film.devHold=true;film.freeze(true)}
 hush()
 if(frame)frame.contentWindow.postMessage('pause04','*')
 box.hidden=false
 box.innerHTML='<header><b>DEV / 19</b><span></span></header><nav></nav><section></section>'
 const head=box.querySelector('header'),body=box.querySelector('section')
 head.querySelector('span').textContent=sandbox?'TEST · '+names[dj]+' · '+difficulty:'Choose a test · story save protected'
 if(sandbox)btn(head,'Return to story',restore,'primary')
 btn(head,'Close',devClose)
 const group=t=>{const el=document.createElement('h3');el.textContent=t;body.append(el)}
 const item=(t,fn)=>btn(body,t,()=>enterTest(fn))
 const jump=n=>{seed(n);resume()}
 function reviewTest(){
  seed(11);save.offsetMS=-142;save.misses=1;save.lastDuel={offsetMS:97,misses:0,latest:3}
  resume();soundReview(world)
 }
 const tabs={
  Chapters(){
   group('Jump with matching progress')
   storySteps.forEach((v,i)=>item((i+1)+' · '+v,()=>jump(i)))
   group('Locations')
   item('Side streets',()=>jump(2))
   ;['Bedroom','Mare Street','Cellar','Backstage','Depot','Radio'].forEach((v,i)=>item(v,()=>i===5?(seed(9),radio()):jump([0,2,4,8,10][i])))
  },
  Scenes(){
   group('Story events and cutscenes')
   for(const [label,old] of [['Bedroom · 15',true],['Bedroom · 16',false],['Nia · 15',true],['Nia · 16',false]])
    item(label,()=>{dj=0;if(label.startsWith('Bedroom')){seed(0);bedFilm(old)}else{seed(2);setPlace(1,.17);street({x:771,y:454});meetFilm(false,old)}})
   item('Bedroom exit',()=>{jump(1);exitFilm()})
   for(const [label,old] of [['Rewind · directed',false],['Rewind · original',true]]){
    item(label,()=>{dj=0;seed(2);setPlace(1,.17);street({x:771,y:454});meetFilm(old)})
   }
   item('Meet Nia at Rewind',()=>{seed(2);setPlace(1,.17);street({x:771,y:454})})
   item('After Rewind',()=>jump(3))
   item('Small print',()=>{jump(2);streetStop(5,{x:1010,y:389})})
   ;[['Opening',0,intro],['Night Line',0,nightLine],['Desk',0,()=>$('.goal').click()],['Demo reply',1,exitFilm],['Tea & Nia',2,()=>{save.drink=true;save.vinyl=true;district.go(district.places[0])}],['Soundcheck',3,toClub],['First slot',4,()=>$('.goal').click()],['Ticket',5,results],['Young fan',6,epilogue],['White label',7,()=>sleeve()],['Half Fare',7,memory],['Preparation',7,prepareStory],['AJ vs Ortizem',8,stolen],['Promoter texts',9,evidence],['Radio lead',9,radio],['Showdown',10,showdown],['Aftermath',11,ending]].forEach(([name,n,f])=>item(name,()=>{jump(n);f()}))
  },
  Decks(){
   group('Record box · free mix')
   for(const [name,room] of [['Pocket Change + Keep the Quid','school'],['Rubber Sole + Side Door','cellar'],['Last Bus + Pressure Plate','depot']])
    item(name,()=>{seed(0);openDeck('free',room)})
   group('Sound School')
   item('Call & reply',()=>{seed(0);openDeck('reply')})
   item('Vale FM · by ear',()=>{jump(2);streetReturn={x:1390,y:475};openDeck('aircheck')})
   ;[['Watch Nia','watch'],['Do it with me','assist'],['Your turn','solo'],['Compare sounds','compare']].forEach(([v,t])=>item(v,()=>{jump(t==='watch'?4:0);openDeck(t)}))
   item('Saturday practice',()=>{seed(4);save.tomorrow=true;resume()})
   item('Hear timing',reviewTest)
   group('Lessons')
   lessons.forEach((label,i)=>item(label,()=>{jump(i<5?0:i<7?4:7);lessonStart=i;openDeck(i<5?'lesson':i<7?'clinic':'tempo')}))
   item('Skip tutorial',()=>jump(1))
   group('Performances')
   item('Full crate · test',()=>{seed(11);mock14={ids:crate.map(t=>t.id),pending:[]};recordBox()})
   for(const [venue,type] of [['Cellar','live'],['Depot','duel']])item(venue+' + crate',()=>{
    jump(type==='live'?4:10);mock14={ids:crate.map(t=>t.id),pending:[]};openDeck(type)
   })
   item('10 min set',()=>{jump(4);start14([4,5,0,1,2,3])})
   item('Cellar · sandbox',()=>{jump(4);openDeck('live')})
   ;[['Cellar · long',true],['Cellar · drop',false],['Depot duel',null],['Free mix',0]].forEach(([v,soft])=>item(v,()=>{jump(soft===null?10:4);save.pact=soft;openDeck(soft===null?'duel':soft===0?'free':'live')}))
  },
  Setup(){
   group('Voice preview')
   previewAJ(body)
   rehearsal(body)
   group('Switch DJ')
   names.slice(0,3).forEach((n,i)=>item(n,()=>{dj=i;jump(save?.step??0)}))
   group('Showdown timing')
   ;['Learning','Club','Expert'].forEach(v=>item(v,()=>{difficulty=v;jump(10);lab()}))
   group('Equipment and reset')
   item('Unlock booth monitor + USB',()=>{allGear=true;jump(10);lab()})
   item('Reset test game',()=>{allGear=false;difficulty='Club';jump(0)})
   const caption=document.createElement('p');caption.textContent=allGear?'Monitor unlocked · timing readout active':'Reset only affects the test run. Reload to restore your saved story.';body.append(caption)
  }
 }
 for(const [name,fn] of Object.entries(tabs)){
  const tab=btn(box.querySelector('nav'),name,()=>{body.replaceChildren();body.scrollTop=0;fn();box.querySelectorAll('nav button').forEach(el=>el.classList.toggle('primary',el===tab))})
 }
 box.querySelector('nav button').click()
}
if(DEV){
 const drawer=document.createElement('aside');labPanel=drawer;drawer.id='lab';drawer.hidden=true;stage.append(drawer)
 btn(stage,'DEV',lab,'devKey').setAttribute('aria-label','DEV')
}
