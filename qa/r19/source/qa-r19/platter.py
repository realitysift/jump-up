"""Exercise the shipped platter and lesson using simulated pointer events, clock and timers."""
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
    require(digest=='a2da4a896ab3b3dac648b9cc69231233ff2a7e9b60d7d45062c0ab0cc2329958','wrong R18')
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
# Reuse the R18 simulated UI and audio nodes, then drive the real platter handlers.
here=Path(__file__).resolve().parent
host=(here.parent/'qa-r18/events.js').read_text()
js=host[:host.index('  const otherObserver')]+(here/'platter.js').read_text()
for name,source in parts.items():
    token='/*'+name+'*/'
    require(js.count(token)==1,name)
    js=js.replace(token,source)
code='const catalogue='+json.dumps(catalogue)+';'+js
result=node(code,b'')
if args.jsc:require(jsc(code,b'')==result,'engines disagree')
print(json.dumps(dict(html=digest,**result)))
expected={k:8 if args.baseline else 0 for k in ('reverse','pointerup','pointercancel','lostpointercapture','expiry','seek')}
require(result==dict(trials=184,missed=48 if args.baseline else 0,leaks=expected,falseReset=0,recovered=48 if args.baseline else 96),'platter hold mismatch')
