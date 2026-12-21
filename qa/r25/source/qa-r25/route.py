"""Drive the embedded demo, deck and lesson through mocked buttons, cards and audio time."""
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
    require(digest=='8ee61da3e40191562636b44bafca62ff92eb6fe1e62485862e000c74681302ad','wrong R24')
deck=json.JSONDecoder().raw_decode(raw.decode().split('const deckHTML=',1)[1])[0]
def cut(a,b):
    require(deck.count(a)==1 and deck.count(b)==1,a)
    return deck[deck.index(a):deck.index(b)]
records=json.JSONDecoder().raw_decode(raw.decode().split('const crate=',1)[1])[0]
catalogue=[{k:r[k] for k in ('bpm','cue','offset','loopBeats','gridZero','duration','composition','markers') if k in r} for r in records]
require(len(catalogue)==6,'missing deck metadata')
loop=deck.index('function lessonFrame(')
parts={
    'deck':cut('const filterHz=v=>','const outputGate=')+cut('function deck(i){','function page(eq)'),
    'dial':cut('function write(node,text){','let previousEnergy='),
    'listen':cut('if(lesson)button(0,1).addEventListener(', "if(guided&&!live){") if "if(lesson)button(0,1).addEventListener(" in deck else '',
    'drive':cut('let drillAt18=0','// Keep the sound examples')+cut('function flash14(el){','function turn14(')+cut('const ramp18=','function knob18('),
    'reset':cut('function reset(){',"$('#reset').onclick=reset"),
    'events':cut('let part=0,streak=0','// Visibility stops')+cut('function showHelp(){','const align=alignment()'),
    'paired':cut('function paired(mid=0','function finish(){\n   blocked=true;ctx.close();parent.deckFinish'),
    'lesson':deck[loop:deck.index('\n}',loop)+2],
    'frame':cut('function frame(){','\nframe()\n// Compare pitch-class')
}
here=Path(__file__).resolve().parent
host=(here.parent/'qa-r18/events.js').read_text().split('  const config=')[0]
host=host.replace("for(const name of ['live','duel','clinic','tempo','lesson']){","for(const slot of [0,2,4])for(const hz of [15,30,60,90,120,144])for(const gap of [0,.139,2]){const name='lesson'")
host=host.replace('tick18=()=>{},','')
require('const sec18=60/174' in deck,'driver tempo')
js=host.replace('catalogue.slice(2,4)','catalogue.slice(slot,slot+2)')+(here/'route.js').read_text()
for name,source in parts.items():
    token='/*'+name+'*/'
    require(js.count(token)==1,name)
    js=js.replace(token,source)
code='const catalogue='+json.dumps(catalogue)+';'+js
result=node(code,b'')
if args.jsc:require(jsc(code,b'')==result,'engines disagree')
print(json.dumps(dict(html=digest,**result)))

expected={'trials':54,'pass':0,'stuck':54,'repeat':45,'initial':18,'visible':0,'failures':[]} if args.baseline else {
    'trials':54,'pass':54,'stuck':0,'repeat':0,'initial':0,'visible':54,'failures':[]}
require(result==expected,'unexpected simulated lesson route')
