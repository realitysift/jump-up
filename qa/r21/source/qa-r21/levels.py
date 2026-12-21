"""Replay final LEVELS input samples against the shipped mixer in a simulated host."""
import argparse,hashlib,json,sys
from pathlib import Path
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent/'qa-r12'))
from test import sections,need
from engines import node,jsc
p=argparse.ArgumentParser()
p.add_argument('html',type=Path)
p.add_argument('--baseline',action='store_true')
p.add_argument('--jsc',action='store_true')
args=p.parse_args()
raw=args.html.read_bytes()
digest=hashlib.sha256(raw).hexdigest()
if args.baseline:need(digest=='0e7c3d1526922ee058f77ae809461487e1c26ef68eef85288f32b9b187be93cc','wrong R20')
parts=sections(raw)
host=(here.parent/'qa-r12/gestures.js').read_text().split(' const faults={}')[0]
js=host.replace('/*SOURCE*/','\n'.join(parts[k] for k in ('lifecycle','mixer','dial')))+(here/'levels.js').read_text()
out=node(js,b'')
if args.jsc:need(out==jsc(js,b''),'engine disagreement')
print(json.dumps(dict(html=digest,**out)))
need(out==dict(releases=192,missed=192 if args.baseline else 0,guards=176,pairs=16),'unexpected result')
