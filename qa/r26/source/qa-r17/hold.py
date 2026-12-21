"""Exercise the embedded lesson across card transitions and real input callbacks with simulated controls."""
import argparse, hashlib, json, sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'qa-r12'))
from engines import node,jsc,require

p=argparse.ArgumentParser()
p.add_argument('html',type=Path)
p.add_argument('--baseline',action='store_true')
p.add_argument('--jsc',action='store_true')
args=p.parse_args()
raw=args.html.read_bytes()
digest=hashlib.sha256(raw).hexdigest()
if args.baseline:
    require(digest in ('0c6f278e0d2559643a22bbfb55cd2b445f48b12a57d8553580361921b92e992a',
                       '1ae935487e6a3d5302d7b1fa1112b4ecf95edcb2a17b34797bfae78ccbb5ec4c'),'wrong control')
deck=json.JSONDecoder().raw_decode(raw.decode().split('const deckHTML=',1)[1])[0]
def cut(a,b):
    require(deck.count(a)==1 and deck.count(b)==1,a)
    return deck[deck.index(a):deck.index(b)]
loop=deck.index('function lessonFrame(')
code=r"""
function exercise(){
 let listener,next,checks=0,cardLeaks=0,interruptLeaks=0,earlyStarts=0
 let lesson=true
 const guided=true,clinic=false,tempoLab=false,duel=false,live=false,config={},ctx={currentTime:100,state:'running'}
 const xf={value:50,addEventListener(k,fn){if(k==='input')listener=fn}}
 const $=k=>k==='#xf'?xf:{classList:{contains:()=>false}}
 const values=[[80,50,100,0,50],[80,50,100,0,50]]
 const make=()=>({bpm:174,running:true,cue:0,tempo(v){this.bpm=v},seek(t,r,start){this.running=r;this.start=start},atBeat:n=>n,beat:()=>1})
 const a=make(),b=make(),decks=[a,b],noop=()=>{},mix=noop,page=noop,button=noop,energy=noop,align=noop,write=noop,finish=noop,help={}
 let stage=0,held=0,attempt=0,lastHint=''
 function hint(t){lastHint=t}
 function card(i,go){blocked=true;next=go}
""" + cut('let part=0,streak=0','// Visibility stops') + cut('function reset(){',"$('#reset').onclick=reset")+cut('function paired(mid=0','function finish(){\n   blocked=true;ctx.close();parent.deckFinish')+deck[loop:deck.index('\n}',loop)+2]+r"""
 function test(x,id){if(!x)throw Error(id+' part='+part+' streak='+streak);checks++}
 function input(x){xf.value=String(x);listener()}
 function tick(t,locked=true){ctx.currentTime=t;lessonFrame(.016,locked,locked,a.running&&b.running,+xf.value)}
 const beat=60/174
 function enter(x,wait){
   inMiddle=null;part=3;streak=0;blocked=false;next=null;a.running=b.running=true
   input(x);tick(100);test(part===4&&blocked&&next,'speed card')
   ctx.currentTime+=wait;blocked=false;next()
   test(+xf.value===0&&a.start===b.start,'paired left')
   return a.start
 }
 for(const x of [38,50,62])for(const seconds of [2,5,30]){
   const start=enter(x,seconds)+.04
   input(50);tick(start)
   if(part!==4||streak!==0){cardLeaks++;continue}
   tick(start+beat*3.99);test(part===4,'card early')
   tick(start+beat*4.01);test(part===5,'card complete')
 }
 for(const exit of [0,37,63,90,100])for(const back of [38,50,62]){
   const t=enter(0,5)+.04
   input(50);tick(t);tick(t+beat*3)
   ctx.currentTime=t+beat*3.1;input(exit)
   ctx.currentTime=t+beat*3.8;input(back)
   const again=t+beat*4.01;tick(again)
   if(part!==4||streak!==0){interruptLeaks++;continue}
   tick(again+beat*3.99);test(part===4,'interrupted early')
   tick(again+beat*4.01);test(part===5,'interrupted complete')
   input(90);tick(again+beat*5);test(part===6&&help.onclick===finish,'send')
 }
 for(const x of [38,50,62]){
   const t=enter(0,0)
   input(x);tick(t-.049);tick(t);tick(t+3.99*beat)
   if(part!==4){earlyStarts++;continue}
   tick(t+4.01*beat);test(part===5,'paired start')
 }
 const t=enter(0,3)+.07
 input(38);tick(t);input(62);tick(t+3*beat);input(50);tick(t+4.01*beat)
 test(part===5,'inside jitter')
 const u=enter(0,3)+.07
 input(50);tick(u);tick(u+3*beat,false);tick(u+4.01*beat)
 test(part===4&&streak===0,'sync break')
 lesson=false;part=2;attempted=true;inMiddle=42;input(89)
 test(lastCross===1&&inMiddle===42,'gig capture')
 input(50);test(lastCross===null&&inMiddle===42,'gig clear')
 return JSON.stringify({checks,cardLeaks,interruptLeaks,earlyStarts})
}
"""
result=node(code,b'')
if args.jsc:require(jsc(code,b'')==result,'engines disagree')
print(json.dumps(dict(html=digest,**result)))
require([result[k] for k in ('cardLeaks','interruptLeaks','earlyStarts')]==([9,15,3] if args.baseline else [0,0,0]),'hold regression')
