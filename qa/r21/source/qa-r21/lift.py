"""Run shipped deck, dial, mixer and lesson code with synthetic events and audio time."""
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
    require(digest=='0e7c3d1526922ee058f77ae809461487e1c26ef68eef85288f32b9b187be93cc','wrong R20')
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
    'events':cut('let part=0,streak=0','// Visibility stops')+cut('function showHelp(){','const align=alignment()'),
    'paired':cut('function paired(mid=0','function finish(){\n   blocked=true;ctx.close();parent.deckFinish'),
    'lesson':deck[loop:deck.index('\n}',loop)+2],
    'frame':cut('function frame(){','\nframe()\n// Compare pitch-class')
}
# Reuse the interruption matrix with a quick release instead of a move event.
js=(Path(__file__).resolve().parents[1]/'qa-r18/events.js').read_text()
def patch(old,new):
    global js
    require(js.count(old)==1,'fixture changed')
    js=js.replace(old,new)
patch('knob.onpointermove(point(v))',"knob.onpointerup({...point(v),type:'pointerup'})")
patch("need(values[i][0]===v&&d.volume.gain.target===v/100,'volume target')",
      "if(values[i][0]!==v||d.volume.gain.target!==v/100)result.missed++")
patch('trials:0','missed:0,trials:0')
patch('knob.onpointermove(point(80));knob.onpointerup(point(80))',
      "knob.onpointerdown(point(values[i][0]));knob.onpointerup({...point(80),type:'pointerup'})")
for name,source in parts.items():
    token='/*'+name+'*/'
    require(js.count(token)==1,name)
    js=js.replace(token,source)
code='const catalogue='+json.dumps(catalogue)+';'+js
result=node(code,b'')
if args.jsc:require(jsc(code,b'')==result,'engines disagree')
print(json.dumps(dict(html=digest,**result)))
expected=dict(trials=68,missed=24,volume=16,other=0,falseReset=0,recovered=24) if args.baseline else dict(trials=68,missed=0,volume=0,other=0,falseReset=0,recovered=40)
require(result==expected,'unexpected release hold outcome')
