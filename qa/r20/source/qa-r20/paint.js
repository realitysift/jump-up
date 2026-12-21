  result.cue??=0;result.stale??=0;result.level??=0;result.tail??=0;result.redraw??=0;result.pause??=0
  for(const i of [0,1]){
   const d=decks[i],el=sections[i],led=el.querySelector('.disc').child.style
   const g=el.querySelector('canvas').getContext(),wheel=el.querySelector('.wheel').style
   const [,play,cue]=el.querySelectorAll('button')
   const state=()=>[g.cursor,wheel.transform,wheel.borderColor,el.querySelector('small').textContent,el.querySelector('.disc').querySelector('span').textContent].join('|')
   const level=()=>parseFloat(led['--level'])
   const step=(gap,value)=>{ctx.currentTime+=gap;signal=value;d.draw()}
   let reads=0
   const sample=d.meter.getFloatTimeDomainData.bind(d.meter)
   d.meter.getFloatTimeDomainData=s=>{reads++;sample(s)}
   step(2,0)
   const start=state(),pos=d.position()
   for(const gap of [.016,.139,.161,.25,.5,2]){
    play.onclick();step(2.137,.25)
    need(d.running&&state()!==start&&level()===55,'playing')
    cue.onclick();step(gap,0)
    need(!d.running&&d.position()===pos&&play.textContent==='PLAY','cue transport')
    result.cue++
    if(state()!==start)result.stale++
    if(level()!==0)result.level++
    const before=g.clears
    step(.003,0);step(.003,0)
    result.redraw+=g.clears-before
    step(2,0)
    play.onclick();step(1.325,.25)
    const here=d.position(),cursor=g.cursor,rotation=wheel.transform
    play.onclick();step(gap,0)
    need(!d.running&&here===d.position()&&g.cursor===cursor&&rotation===wheel.transform,'pause drift')
    result.pause++
    cue.onclick();step(2,0)
    need(state()===start,'return')
   }
   // Simulated post-fader echo after a silent interval. Also test a play/stop with no draw.
   for(const painted of [false,true]){
    play.onclick()
    if(painted)step(.65,.25)
    cue.onclick();step(.02,0);step(.26,.25)
    if(level()!==55)result.tail++
    step(.5,0)
    ctx.state='suspended'
    step(0,0)
    ctx.state='running'
    step(.12,.25)
    if(level()!==55)result.late=(result.late||0)+1
    step(1.5,0)
    need(level()===0&&state()===start,'settle')
    const before=g.clears
    const count=reads
    step(1,0);need(g.clears===before&&reads===count,'idle repaint or meter read')
   }
  }
 }
 return JSON.stringify({cue:result.cue,stale:result.stale,level:result.level,redraw:result.redraw,pause:result.pause,tail:result.tail,late:result.late||0})
}
