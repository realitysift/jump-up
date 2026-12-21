"""Exercise shipped room movement with simulated pointer delivery, dimensions and capture."""
from pathlib import Path
import argparse,json,hashlib,sys
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent/'qa-r12'))
from engines import node,jsc,require

p=argparse.ArgumentParser()
p.add_argument('html',type=Path)
p.add_argument('--jsc',action='store_true')
p.add_argument('--baseline',action='store_true')
args=p.parse_args()
raw=args.html.read_bytes()
digest=hashlib.sha256(raw).hexdigest()
if args.baseline:require(digest=='c4841c83d3ec35ed7e9e702352dd3aab2241383009df068e0fd1a063ad9ac58d','wrong R21')
outer=raw.decode().split('const deckHTML=',1)[1].split(';\n',1)[1]
start="const ground=$('#scene')"
require(outer.count(start)==1,'room controller')
movement=outer[outer.index(start):outer.index('const atlas=new Image()',outer.index(start))]
require(outer.count('function options(){')==1,'options')
menu=outer[outer.index('function options(){'):outer.index('async function full()')]
code=(here/'room.js').read_text().replace('/*ROOM*/',movement).replace('/*MENU*/',menu)
data=node(code,b'')
if args.jsc:require(jsc(code,b'')==data,'cross-engine mismatch')
print(json.dumps(dict(html=digest,**data)))
require(data['counts']==dict(start=40,drift=40,noRoute=40,move=40,ghostTap=20,reacquire=12,failedCapture=8,retry=8,pinFailure=8,resume=4,panelTap=4,flick=4,tap=4,pin=4,handoff=4,foreign=4,cancel=4,route=8,collision=8,cleanup=16),'incomplete matrix')
expected=dict(drift=32,move=40,ghostTap=20,reacquire=12,failedCapture=8,pinFailure=8,retry=4,resume=4,panelTap=4,flick=4,cleanup=4) if args.baseline else {}
require(data['failures']==expected,'room regression')
