function exercise(){
 const baseline=/*baseline*/,crate=/*crate*/,rooms={depot:0,school:2,cellar:4}
 const k='jump-up-first-night-03',box=k+'-crate14',slot=k+'-slot1'
 const clone=x=>JSON.parse(JSON.stringify(x)),stats={rollback:0,double:0,lost:0,staleSlot:0,checks:0}
 function check(value,label){if(!value)throw Error(label);stats.checks++}
 function origin(){
  const data=new Map([[k,JSON.stringify({step:4,dj:0,rep:1,best:0})],[slot,JSON.stringify({step:2,dj:1})]])
  const writes=[]
  let owner=null
  const localStorage={
   getItem:key=>data.get(key)??null,
   setItem(key,value){
    if(this.quota)throw Error('quota')
    if(this.hook){const hook=this.hook;this.hook=null;hook()}
    if(!this.silent){writes.push(key);data.set(key,value)}
   }}
  function tab(locks=true){
   const listeners={},window={navigator:{},addEventListener(name,fn){listeners[name]=fn}}
   // Callback order is controlled. Token release is injected synchronously.
   const Promise=class{constructor(start){start(()=>{owner=null})}}
   if(locks)window.navigator.locks={request(name,opts,fn){
    check(opts.ifAvailable===true&&opts.mode==='exclusive','lock mode')
    if(owner)fn(null)
    else {owner=name;fn({name})}
    return {catch(){}}
   }}
   const notices=[],stage={append(n){notices.push(n)}},document={createElement(){return {style:{},setAttribute(){},remove(){}}}}
   let sandbox=false,visitSession=null,actions=[],resumes=0
   const structuredClone=clone,storySteps=Array.from({length:12},(_,i)=>'step'+i)
   const modal=(a,b,...list)=>{actions=list},sound=()=>{},options=()=>{},resume=()=>{resumes++}
   /*init*/
   let dj=save?.dj??0
   /*checkpoint*/
   /*collection*/
   function click(prefix){const item=actions.find(x=>x[0].startsWith(prefix));if(!item)throw Error(prefix);item[1]()}
   return {checkpoint,award14,claim14,saveSlots14,click,pairIds,owned14,read:()=>save,resumes:()=>resumes,
    dev(){sandbox=true},guest(){visitSession={}},hide(){listeners.pagehide?.({persisted:true})},show(){listeners.pageshow?.({persisted:true})}}
  }
  return {tab,data,writes,localStorage,get:key=>JSON.parse(data.get(key)||'null')}
 }
 {
  const o=origin(),a=o.tab(),b=o.tab()
  a.read().rep=5;a.read().trained=true;a.checkpoint(5);b.checkpoint(4)
  const after=o.get(k)
  if(after.step!==5||after.rep!==5||!after.trained)stats.rollback++
  check(stats.rollback===Number(baseline),'rollback')
 }
 for(const room in rooms)for(const stars of [1,2])for(const side of [0,1]){
  const o=origin(),a=o.tab()
  a.award14(room,stars)
  const b=o.tab(),ids=a.pairIds(room)
  a.claim14(room,ids[side]);b.claim14(room,ids[1-side])
  const stored=o.get(box).ids
  if(stored.length===2)stats.double++
  check(stored.includes(ids[side])&&stored.length===(baseline?2:1),'claim '+room)
 }
 for(const room in rooms)for(const other in rooms)if(room!==other){
  const o=origin(),a=o.tab(),b=o.tab()
  o.localStorage.hook=()=>b.award14(other,3)
  a.award14(room,3)
  if(baseline){
   if(o.get(box).ids.length!==4)stats.lost++
  }else{
   check(o.writes.length===2&&b.owned14().length===0,'secondary accepted award')
   check(o.get(box).ids.join()===a.pairIds(room).join(),'wrong owner award')
   a.hide()
   const fresh=o.tab();fresh.award14(other,3)
   check(o.get(box).ids.length===4&&fresh.owned14().length===4,'handoff union')
  }
 }
 {
  const o=origin(),a=o.tab()
  a.saveSlots14();a.click('Slot 1')
  o.data.set(slot,JSON.stringify({step:7,dj:1}));a.click('Load slot')
  if(a.read().step===2)stats.staleSlot++
  check(baseline||(!a.resumes()&&a.read().step===4&&!o.writes.length),'stale slot')
 }
 if(baseline){
  check(stats.rollback===1&&stats.double===12&&stats.lost===6&&stats.staleSlot===1,'negative control')
  return JSON.stringify(stats)
 }
 for(const locks of [true,false]){
  for(const room in rooms)for(const stars of [0,1,2,3])for(const side of [0,1]){
   const o=origin(),a=o.tab(locks),ids=a.pairIds(room)
   a.award14(room,stars);a.claim14(room,ids[side]);a.claim14(room,ids[1-side])
   check(a.owned14().length===[0,1,1,2][stars],'normal reward')
   if(stars)check(o.get(box).ids.includes(ids[side]),'selection lost')
   a.award14(room,3);a.award14(room,1)
   check(o.get(box).ids.length===2&&o.get(box).pending.length===0,'three stars')
  }
  for(const which of ['dev','guest']){
   const o=origin(),a=o.tab(locks)
   a[which]();a.checkpoint(8);a.award14('school',3);a.saveSlots14()
   check(!o.writes.length&&a.owned14().length===(which==='dev'?2:0),'guest or dev')
  }
  for(const id of [1,2,3]){
   const o=origin(),a=o.tab(locks),target=k+'-slot'+id
   a.checkpoint(6);a.saveSlots14();a.click('Slot '+id);a.click(id===1?'Overwrite':'Save here')
   a.award14('depot',3);a.checkpoint(10)
   a.saveSlots14();a.click('Slot '+id);a.click('Load slot')
   check(a.resumes()===1&&o.get(k).step===6&&o.get(k).collection.ids.length===2,'intentional restore')
   check(o.get(target).step===6&&o.get(box).ids.length===2,'slot or crate lost')
  }
  for(const target of [k,box,slot]){
   const o=origin(),a=o.tab(locks)
   a.saveSlots14();a.click('Slot 1')
   o.data.set(target,JSON.stringify({dj:2,step:10}))
   a.click('Overwrite');a.checkpoint(3);a.award14('school',3)
   check(!o.writes.length,'external replacement clobbered')
  }
  for(const failure of ['quota','silent']){
   const o=origin(),a=o.tab(locks);o.localStorage[failure]=true
   a.saveSlots14();a.click('Slot 1');a.click('Load slot')
   check(!o.writes.length&&!a.resumes()&&a.read().step===4,'failed restore changed live career')
  }
  {
   const o=origin(),a=o.tab(locks),b=o.tab(locks)
   a.award14('school',1);a.claim14('school',a.pairIds('school')[0]);b.checkpoint(3)
   check(o.get(k).step===4&&o.get(k).collection.ids.length===1,'stale snapshot')
  }
 }
 {
  const o=origin(),a=o.tab()
  a.hide();a.checkpoint(11);check(!o.writes.length,'hidden page wrote')
  const b=o.tab();b.checkpoint(9);b.hide();a.show();a.checkpoint(5)
  check(o.get(k).step===9,'cached tab rolled back')
 }
 {
  const o=origin(),a=o.tab()
  a.hide();a.show();a.checkpoint(7)
  check(o.get(k).step===7,'ordinary resume')
 }
 for(const locks of [true,false]){
  const o=origin();o.data.set(k,'{')
  const a=o.tab(locks);a.saveSlots14();a.click('Slot 1');a.click('Load slot')
  check(o.get(k).step===2&&o.get(slot).step===2,'manual recovery')
 }
 return JSON.stringify(stats)
}
