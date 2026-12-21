"""Run the shipped lesson loop and mixer gain law on deterministic, simulated inputs."""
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
    require(digest=='1ae935487e6a3d5302d7b1fa1112b4ecf95edcb2a17b34797bfae78ccbb5ec4c','wrong R15')
deck=json.JSONDecoder().raw_decode(raw.decode().split('const deckHTML=',1)[1])[0]
def between(a,b):
    require(deck.count(a)==1 and deck.count(b)==1,a)
    return a+deck.split(a,1)[1].split(b,1)[0]
require(deck.count('function lessonFrame(')==1,'lesson loop')
start=deck.index('function lessonFrame(')
loop=deck[start:deck.index('\n}',start)+2]
code=r"""
function exercise(){
 const lesson=true,tempoLab=false,clinic=false,duel=false,live=false,config={},run=null,window={addEventListener(){}}
 const bank={},$=id=>bank[id]??={id,style:{},classList:{add(){},remove(){},contains(){return eqOpen}},getBoundingClientRect(){return {x:0,y:0,width:1}}}
 const document={querySelector:$},button=(i,n)=>$(('AB'[i])+n)
 const arrow=$('arrow'),coach=$('coach'),xf=$('#xf'),help=$('help'),meterBar=$('bar')
 const ctx={currentTime:0,state:"running"},a={get playing(){return this.running},running:false,beat:()=>pos,bpm:174,cue:0,seek(v,r){pos=v;this.running=r}},b={running:false}
 const decks=[a,b],values=[[80,50,100,0,50,50,50],[80,50,100,0,50,50,50]]
 for(const d of decks)Object.assign(d,{fade:{gain:{}},volume:{gain:{}},trim:{gain:{}},wet:{gain:{}},nodes:Array.from({length:4},()=>({gain:{},frequency:{}}))})
 const smooth=(p,v)=>p.value=v,filterHz=v=>v,align=()=>{},energy=()=>{},reset=()=>{},finish=()=>{},paired=()=>{}
 let eqOpen=false,pos=0,opened=0,checks=0
 function card(i){opened=i;blocked=true}
""" + between('let part=0,streak=0','// Capture the crossing')+between('let automating=false; function mix(){','function page(eq)')+between('function write(node,text){','function dial(label,i,k)')+between('function point(){','const material=[')+loop+r"""
 function tick(x=0,sync=true){
   xf.value=x;mix()
   lessonFrame(.016,sync,sync,a.running&&b.running&&values.every(v=>v[0]>25),x)
 }
 function test(ok,id){if(!ok)throw Error(id+' '+part+' '+coach.textContent);checks++}
 const mark=id=>prevMark?.id===id&&!arrow.hidden
 // Advance the real four-beat preview in quarter-beat samples when present.
 function watch(x){
   for(let i=0;i<16&&part===2;i++){pos+=.25;ctx.currentTime+=15/a.bpm;tick(x)}
 }
 const faults=[]
 for(const error of ['silent-volume','silent-fader','wrong-deck']){
   part=opened=0;blocked=false;values[0][0]=error==='silent-volume'?0:80
   b.running=error==='wrong-deck';a.running=true
   const x=error==='silent-fader'?100:0
   tick(x)
   if(!b.running)test(a.fade.gain.value*a.volume.gain.value<1e-12,'actual gain')
   a.running=false;tick(x);a.running=true;tick(x)
   if(opened===3)faults.push(error)
   else {
     test(part===0&&!opened,error)
     test(mark(b.running?'B2':x?'#xf':'[aria-label="VOL A"]'),error+' target')
   }
 }
 if(faults.length)return JSON.stringify({faults,checks})
 for(let step=0;step<3;step++){
   part=step;blocked=false;a.running=step!==1;b.running=true;values[0][0]=25;eqOpen=true
   tick(100);test(part===step&&mark('B2'),'wrong deck first')
   b.running=false;tick(100);test(part===step&&mark('#page'),'open levels')
   eqOpen=false;tick(100);test(part===step&&mark('[aria-label="VOL A"]'),'volume threshold')
   values[0][0]=26;tick(90);test(part===step&&mark('#xf'),'still on B')
   tick(89);if(step===2)watch(89);test(part===step+1,'resume at same step')
 }
 part=opened=0
 a.running=b.running=blocked=false;values[0][0]=0;eqOpen=true;tick()
 test(mark('#page'),'levels tab');eqOpen=false;tick();test(mark('[aria-label="VOL A"]'),'volume')
 values[0][0]=80
 for(const x of [100,99,90]){tick(x);test(mark('#xf')&&part===0,'fader rescue')}
 tick();test(mark('A1'),'play A')
 a.running=true;tick();test(part===1,'start')
 pos=2;a.running=false;tick();test(mark('A2')&&part===1,'pause away from cue')
 pos=0;tick();test(part===2,'cue')
 b.running=true;tick();test(mark('B2')&&part===2,'B interrupted replay')
 b.running=false;tick();test(mark('A1'),'play again')
 a.running=true;tick();watch(0);test(opened===3&&!a.running&&blocked,'speed card')
 blocked=false;a.running=true;tick();test(mark('B3'),'sync')
 b.running=true;tick(0,false);test(mark('B3')&&part===3,'off grid')
 tick();test(opened===4&&blocked&&part===4,'blend card')
 blocked=false;tick(0);test(mark('#xf')&&coach.textContent.includes('right'),'move right')
 tick(100);test(mark('#xf')&&coach.textContent.includes('left'),'move left')
 for(const x of [38,50,62]){
   for(let i=0;i<4;i++){
     ctx.currentTime+=60/a.bpm;tick(x)
     test(part===4&&coach.textContent.includes(String(i+1)),'count '+i)
   }
   tick(x===38?37:63);test(inMiddle===null,'outside centre')
 }
 tick(50);ctx.currentTime+=3.99*60/a.bpm;tick(50);test(part===4,'early')
 tick(50,false);test(inMiddle===null&&mark('B3'),'lost sync')
 tick(50);paused=true;tick(100);test(part===4,'pause');paused=false
 ctx.currentTime+=4.01*60/a.bpm;tick(50);test(part===5,'hold')
 tick(89);test(part===5,'not right yet')
 tick(90);test(part===6&&help.onclick===finish,'send clip')
 tick(100);test(mark('help'),'final target')
 return JSON.stringify({faults,checks})
}
"""
result=node(code,b'')
if args.jsc:require(jsc(code,b'')==result,'engines disagree')
print(json.dumps(dict(html=digest,**result)))
require(result['faults']==(['silent-volume','silent-fader','wrong-deck'] if args.baseline else []),'lesson regression')
