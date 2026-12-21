"""Exercise the shipped CUE, pause and display with simulated audio time, analyser and canvas."""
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
    require(digest=='fa5379b87bef0001a4411a24fe433e36e4a581ae1706e571db9e10d0e576c8d0','wrong R19')
deck=json.JSONDecoder().raw_decode(raw.decode().split('const deckHTML=',1)[1])[0]
def cut(a,b):
    require(deck.count(a)==1 and deck.count(b)==1,a)
    return deck[deck.index(a):deck.index(b)]
records=json.JSONDecoder().raw_decode(raw.decode().split('const crate=',1)[1])[0]
catalogue=[{k:r[k] for k in ('bpm','cue','offset','loopBeats','gridZero','duration','composition','markers') if k in r} for r in records]
require(len(catalogue)==6,'missing deck metadata')
parts={
    'deck':cut('const filterHz=v=>','const outputGate=')+cut('function deck(i){','function page(eq)'),
    'dial':cut('function write(node,text){','let previousEnergy='),
 }
here=Path(__file__).resolve().parent
host=(here.parent/'qa-r18/events.js').read_text()
js=host[:host.index("  const lesson=")]+(here/'paint.js').read_text()
js=js.replace("catalogue.slice(2,4)","catalogue.slice(slot,slot+2)").replace("for(const name", "for(const slot of [0,2,4])for(const name")
for name,source in parts.items():
    token='/*'+name+'*/'
    require(js.count(token)==1,name)
    js=js.replace(token,source)
code='const catalogue='+json.dumps(catalogue)+';'+js
result=node(code,b'')
if args.jsc:require(jsc(code,b'')==result,'engines disagree')
print(json.dumps(dict(html=digest,**result)))
expected=120 if args.baseline else 0
require(result==dict(cue=180,stale=expected,level=expected,redraw=expected,pause=180,tail=60 if args.baseline else 0,late=60 if args.baseline else 0),'deck paint regression')
