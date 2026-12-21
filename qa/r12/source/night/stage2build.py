from profiles import bake
import json,hashlib,os
def attach(deck,catalog,root,replace):
 data=dict(tracks=bake(catalog,os.getenv('R9_ANALYSE')=='1'),contracts={p.stem:json.loads(p.read_text()) for p in sorted((root/'contracts').glob('*.json'))},cfg=json.loads((root/'scoring_config.json').read_text()))
 data['hash']=hashlib.sha256(json.dumps(data,sort_keys=True).encode()).hexdigest()
 js='const R9_DATA='+json.dumps(data,separators=(',',':'))+';\n'+'\n'.join((root/f).read_text() for f in ['ledger.js','evaluator.js','shadow.js'])
 qa=root.parent/'qa-clock-r02'
 clock=(qa/'coverage.cjs').read_text().split("if(typeof module")[0]
 clock+='\nconst probeSource9='+json.dumps((qa/'probe.js').read_text())+';\n'+(qa/'watch.js').read_text()
 js+='\n'+clock
 deck=replace(deck,'const gate18=document.createElement',js+"\nwindow.r9Watch=shadow9;\nconst gate18=document.createElement")
 for x,y in [
 (' state18.start=ctx.currentTime',' state18.start=ctx.currentTime\n shadow9.begin()'),
 (' state18.result=result',' state18.result=result\n shadow9.finish()'),
 ('tick18();if(!selected18','tick18();shadow9.frame();if(!selected18'),
 ('\n })\n}\nfunction page(eq){','\n })\n window.r9Watch?.controls()\n}\nfunction page(eq){'),
 ('  play.textContent=run?',"""  window.r9Watch?.transport(i,'seek',(pos-track.offset)*track.bpm/60,run,time,nudge,track)
  play.textContent=run?"""),
 ('  echo.delayTime.value=45/v',"""  window.r9Watch?.transport(i,'tempo',beat(),!!source,time,nudge,track)
  echo.delayTime.value=45/v"""),
 ('  if(source)source.playbackRate.value=bpm*nudge/track.bpm',"""  if(source)source.playbackRate.value=bpm*nudge/track.bpm
  window.r9Watch?.transport(i,'nudge',beat(),!!source,time,nudge,track)"""),
 (' sync.onclick=()=>{',' sync.onclick=()=>{window.r9Watch?.sync(i)')]:
  deck=replace(deck,x,y)
 return deck
