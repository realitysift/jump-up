function exercise(){
 const key='jump-up-first-night-03', need=(ok,msg)=>{if(!ok)throw Error(msg)}
 function disk(dj,step){
  const values=new Map(),writes=[]
  if(step!=null)values.set(key,JSON.stringify({dj,step,best:2,credit:1,drink:false,rep:8,usb:true,extra:{keep:1}}))
  for(let i=1;i<=3;i++)values.set(key+'-slot'+i,JSON.stringify({dj,step:i+3}))
  values.set(key+'-crate14',JSON.stringify({ids:['protected'],pending:['school']}))
  return {values,writes,getItem(k){if(this.denied)throw Error('denied');return values.get(k)??null},
   setItem(k,v){if(this.denied||this.quota)throw Error('quota');writes.push(k);values.set(k,v)},
   career(){return JSON.stringify([...values])}}
 }
 function tab(){
  const data=new Map(),writes=[]
  return {data,writes,getItem(k){if(this.denied)throw Error('blocked');return data.get(k)??null},
   setItem(k,v){if(this.denied||this.quota)throw Error('quota');writes.push(k);if(!this.silent)data.set(k,v)},
   removeItem(k){if(this.denied)throw Error('blocked');data.delete(k)}}
 }
 function session(localStorage,sessionStorage,sandbox=false){
  /*host*/
  /*save*/
  let dj=save?.dj??0,actions=[],last
  const structuredClone=x=>JSON.parse(JSON.stringify(x)),library14={ids:[],pending:[]}
  const sound=()=>{},volume=()=>{},ui={append(){}},setPlace=()=>{},clear=()=>district?.close()
  const title=()=>{endVisit();clear()},scene=(name,shots,done)=>done()
  const modal=(name,body,...list)=>{actions=list}
  /*guest*/
  panel.replaceChildren=()=>{actions=[]}
  function enter(){
   exploreStreet()
  }
  function position(){
   const {x,y}=district?.lead||last
   return {x,y}
  }
  function stop(i,choice){
   const end=district.places[i]
   district.go(end)
   for(let n=0;n<1800&&district.stats().path;n++)district.update(1/60)
   last=position()
   need(last.x===end.x&&last.y===end.y&&pavement(last.x,last.y),'route '+i)
   actions=[];streetStop(i,last)
   if(choice){
    const action=actions.find(([label])=>label===choice)
    need(action,'missing '+choice)
    action[1]()
   }
  }
  function exit(event){
   if(event==='hidden'){document.hidden=true;send('visibilitychange')}
   if(event==='pagehide')send('pagehide')
   if(event==='leave')title()
  }
  return {enter,stop,exit,position,read:()=>({dj,credit:save?.credit||0,byline:save?.byline||'',drink:!!save?.drink,...position()}),
   walk(){district.go(district.places[4]);for(let n=0;n<16;n++)district.update(.016)},
   normal(){checkpoint(7)},save:()=>save,notice:()=>hud.previousElementSibling.textContent,
   restart(confirm){restartVisit();actions[confirm?1:0][1]()},
   listeners:()=>listeners.get('pagehide')?.size||0}
 }
 const baseline=/*baseline*/
 const slot=dj=>key+'-visit-v1-'+dj
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
 const open=(disk,store)=>{const s=session(disk,store);s.enter();return s}
 const totals={runs:0,questLost:0,positionLost:0,protected:0}
 // Simulate a return via title, suspension, pagehide or recreation without callbacks.
 for(const [dj,step] of [[0,null],[0,10],[1,2],[2,11]])for(const event of ['leave','hidden','pagehide','kill'])for(const branch of ['Name Mal','Send the invoice'])for(const progress of [1,2,3]){
  const d=disk(dj,step),t=tab(),before=d.career(),a=session(d,t),start=JSON.stringify(a.save())
  a.enter();a.stop(5)
  if(progress>=2)a.stop(1,'Collect the print')
  if(progress===3)a.stop(2,branch)
  const expected=a.read()
  need(expected.credit===progress&&expected.dj===dj,'setup')
  a.exit(event)
  if(event==='leave')need(JSON.stringify(a.save())===start&&!a.listeners(),'career object or listener leak')
  const b=event==='leave'?a:session(d,t)
  b.enter();const result=b.read()
  if(result.credit!==expected.credit||result.byline!==expected.byline)totals.questLost++
  if(result.x!==expected.x||result.y!==expected.y)totals.positionLost++
  need(d.career()===before&&d.writes.length===0&&t.writes.every(k=>k===slot(dj)),'career write')
  totals.protected++;totals.runs++
 }
 need(totals.runs===96&&totals.questLost===(baseline?96:0)&&totals.positionLost===(baseline?96:0),'resume mismatch')
 if(baseline)return JSON.stringify(totals)
 let extra=0
 function check(ok,label){need(ok,label);extra++}
 for(const dj of [0,1,2]){
  for(const ev of ['leave','hidden','pagehide','kill']){
   const d=disk(dj,10),t=tab(),before=d.career(),a=open(d,t)
   a.stop(5);a.stop(1,'Collect the print');a.stop(2,'Send the invoice');a.stop(6,'Back outside')
   const saved=a.read(),n=t.writes.length
   check(saved.drink&&saved.credit===3&&saved.byline==='bill'&&a.listeners()===1,'state')
   a.walk();const moved=a.read()
   check(!equal(saved,moved)&&t.writes.length===n,'writes during walking')
   a.exit(ev)
   const b=open(d,t)
   check(equal(b.read(),ev==='kill'?saved:moved)&&before===d.career(),'movement '+ev)
   check(b.save().best===0&&b.save().rep===0&&b.save().step===2,'career leak')
  }
  const d=disk(dj,10),t=tab(),other=tab(),before=d.career(),a=open(d,t)
  a.stop(5);a.stop(1,'Collect the print')
  const b=open(d,other)
  check(!b.read().credit,'separate tab')
  b.stop(5);a.stop(2,'Name Mal');b.exit('leave')
  check(open(d,t).read().byline==='air'&&open(d,other).read().credit===1,'cross tab rollback')
  const old=t.data.get(slot(dj))
  const dev=session(d,t,true);dev.enter();dev.stop(5);dev.walk();dev.exit('leave')
  check(t.data.get(slot(dj))===old&&before===d.career(),'sandbox')
  const history=tab(),past=open(d,history),present=open(d,history)
  present.stop(5);present.stop(1,'Collect the print')
  past.walk();past.exit('pagehide')
  check(past.notice().includes('SAVE OFF')&&open(d,history).read().credit===2,'history rollback')
  history.denied=true;present.restart(true)
  check(present.notice().includes('SAVE OFF')&&present.read().credit===2,'denied restart')
  a.restart(false)
  check(a.read().credit===3&&t.data.get(slot(dj))===old,'cancel restart')
  a.restart(true)
  check(!a.read().credit&&a.read().x===326&&!t.data.has(slot(dj))&&before===d.career(),'restart')
  a.exit('leave');a.normal()
  const career=JSON.parse(d.values.get(key))
  check(career.step===7&&career.dj===dj&&career.extra.keep===1&&d.writes.length===1,'normal checkpoint')
  for(const failure of ['quota','denied','silent']){
   const t=tab();t[failure]=true
   const f=open(d,t);f.stop(5)
   check(f.notice().includes('SAVE OFF')&&f.read().credit===1&&!t.data.size,'false acknowledgement')
   t[failure]=false;f.exit('pagehide')
   check(open(d,t).read().credit===(failure==='denied'?0:1),'unconfirmed read/retry')
  }
 }
 const d=disk(0,10),seed=tab(),s=open(d,seed);s.stop(5)
 const valid=JSON.parse(seed.data.get(slot(0)))
 for(const invalid of ['{','null','[]',...[
  {version:2},{dj:3},{dj:1},{credit:4},{credit:-1},{credit:1.2},{credit:'1'},{drink:1},{byline:'air'},
  {credit:3,byline:''},{x:null},{x:'326'},{x:-3},{y:1200},{x:100,y:300}].map(p=>JSON.stringify({...valid,...p}))]){
  const t=tab();t.data.set(slot(0),invalid)
  const a=open(d,t)
  check(a.notice().includes('SAVE OFF')&&a.read().credit===0&&a.read().x===326,'invalid accepted')
  a.stop(5);a.exit('leave')
  check(!t.writes.length&&t.data.get(slot(0))===invalid&&!d.writes.length,'bad data overwritten')
 }
 return JSON.stringify({...totals,extra})
}
