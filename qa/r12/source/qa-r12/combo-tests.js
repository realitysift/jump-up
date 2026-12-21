 let total=0,failures=[]
 for(const action of ['rotate','parent','resize','blur','hidden','pagehide','retire','lost','page']){
  for(const portrait of [false,true])for(const first of [0,1]){
   const h=fixture()
   if(portrait){h.parent.innerHeight=844;h.parent.innerWidth=390}
   h.page(true)
   const a=h.platter(first),b=h.platter(1-first),eq=h.get(0,4)
   fire(a.pad,'down',1);fire(b.pad,'down',2);fire(eq,'down',3)
   fire(a.pad,'move',1,0,4);fire(b.pad,'move',2,0,-4)
   need(a.rate()===1.104&&b.rate()===.896,'dual bend')
   function verify(ok){total++;if(!ok)failures.push([action,portrait,first])}
   switch(action){
    case 'rotate':
     [h.parent.innerWidth,h.parent.innerHeight]=[h.parent.innerHeight,h.parent.innerWidth]
     fire(a.pad,'move',1,0,180);break
    case 'parent':h.parent.emit('resize');break
    case 'hidden':h.document.hidden=true;h.document.emit('visibilitychange');break
    case 'retire':h.window.retire19();break
    case 'lost':
     a.pad.releasePointerCapture(1);fire(a.pad,'move',1,0,5)
     verify(a.rate()===1&&!a.pending()&&b.rate()===.896&&eq.hasPointerCapture(3))
     h.window.emit('blur');break
    case 'page':
     h.page(false)
     verify(a.rate()===1.104&&b.rate()===.896&&!eq.hasPointerCapture(3))
     h.window.emit('blur');break
    default:h.window.emit(action)
   }
   fire(a.pad,'move',1,0,99);fire(b.pad,'move',2,0,99);fire(eq,'move',3,20)
   verify(!a.pending()&&!b.pending()&&a.rate()===1&&b.rate()===1&&h.values[0][4]===50&&
     !a.pad.hasPointerCapture(1)&&!b.pad.hasPointerCapture(2)&&!eq.hasPointerCapture(3)&&h.listeners()===0)
   if(action!=='retire'){
    h.document.hidden=false
    fire(a.pad,'down',1);fire(a.pad,'move',1,0,2)
    verify(a.rate()===1.052)
    fire(a.pad,'cancel',1)
    verify(h.listeners()===0&&a.rate()===1)
   }
  }
 }
 return JSON.stringify({total,failures})
