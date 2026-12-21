 let releases=0,missed=0,guards=0,pairs=0
 for(const i of [0,1])for(let k=0;k<4;k++){
  const make=()=>{
   const h=fixture();h.page(false)
   const el=h.get(i,k);el.setValue(50)
   fire(el,'down',7)
   return {h,el}
  }
  for(const s of [-1,1])for(const [dy,dx] of [[20,0],[0,20],[12,8],[70,0]]){
   for(const first of [null,7,-7]){
    const {h,el}=make(),ref=make()
    if(first!==null)for(const knob of [el,ref.el])fire(knob,'move',7,first*s)
    // Reference delivers the final coordinate in a move before release.
    fire(ref.el,'move',7,dy*s,dx*s)
    fire(ref.el,'up',7,dy*s,dx*s)
    fire(el,'up',7,dy*s,dx*s)
    const expected=Math.min(100,Math.max(0,Math.round(50+(dy+dx)*s*.95)))
    need(ref.h.values[i][k]===expected,'reference law')
    releases++
    if(h.snapshot()!==ref.h.snapshot()||el.attrs['aria-valuenow']!==String(expected))missed++
    need(!h.listeners()&&!el.hasPointerCapture(7),'release leak')
   }
  }
  for(const moved of [false,true]){
   for(const action of ['cancel','lost','other','rotate','blur','hidden','detached','retire','same','keyboard','switch']){
    const {h,el}=make()
    if(moved)fire(el,'move',7,8)
    if(action==='lost')el.releasePointerCapture(7)
    if(action==='rotate')h.parent.innerHeight=900
    if(action==='blur')h.window.emit('blur')
    if(action==='hidden')h.document.hidden=true
    if(action==='detached')el.isConnected=false
    if(action==='retire')h.window.retire19()
    if(action==='switch')h.page(true)
    if(action==='keyboard')el.onkeydown({key:'ArrowUp'})
    const before=h.snapshot()
    const same=action==='same'||action==='keyboard'
    fire(el,action==='cancel'?'cancel':'up',action==='other'?9:7,same?(moved?8:0):30)
    if(action==='other'){need(el.hasPointerCapture(7),'other stole capture');fire(el,'cancel',7)}
    need(before===h.snapshot()&&!h.listeners(),action)
    guards++
   }
  }
 }
 for(let k=0;k<4;k++)for(let j=0;j<4;j++){
  const h=fixture();h.page(false)
  const a=h.get(0,k),b=h.get(1,j)
  a.setValue(50);b.setValue(50)
  fire(a,'down',1);fire(b,'down',2);fire(a,'move',1,-20);fire(a,'up',1,-20)
  need(b.hasPointerCapture(2),'other capture dropped')
  fire(b,'move',2,20);fire(b,'up',2,20)
  need(!h.listeners()&&h.values[0][k]===31&&h.values[1][j]===69,'dual')
  pairs++
 }
 return JSON.stringify({releases,missed,guards,pairs})
}
