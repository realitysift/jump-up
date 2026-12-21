"""Run against a clean checkout of the frozen game with an offline build."""
import argparse,hashlib,json,sys
from pathlib import Path
here=Path(__file__).resolve().parent
p=argparse.ArgumentParser()
p.add_argument('html',type=Path)
p.add_argument('--jsc',action='store_true')
p.add_argument('--baseline',action='store_true',help='Require the original R13 failure pattern')
args=p.parse_args()
root=here.parent
def need(ok,msg):
    if not ok:raise ValueError(msg)
def sha(b):return hashlib.sha256(b).hexdigest()
raw=args.html.read_bytes()
if args.baseline:need(sha(raw)=='90a91e4116fc078b30c19fc5cea2b33eb9404462697ec1f65080fe4b9ab25bb0','wrong R13')
sys.path.insert(0,str(root/'qa-r12'))
from test import sections,node,jsc
src=raw.decode().split('const deckHTML=',1)[1].split(';\n',1)[1]
def cut(a,b):
    need(src.count(a)==1,a)
    i=src.index(a)
    return src[i:src.index(b,i)]
parts=sections(raw)
host=(root/'qa-r12/cases.js').read_text()
def grab(a,b):
    return host[host.index(a):host.index(b,host.index(a))]
setup=grab(' function target()', ' const point=')+grab(' let innerWidth=',' /*movement*/')+parts['movement']+parts['blocks']+grab(' const canvas=target(),hud=', ' const title=')+grab(' const decodedLine=', ' /*district*/')
guest=cut('let district=null','let streetReturn=null')+'let streetReturn=null\n'
intro=cut('const names=[','let actorWidth=')+cut('function checkpoint(','function person(')
store=cut('function read14(','function valid14(')
program=(here/'cases.js').read_text()
for label,value in [('host',setup),('save',intro+store),('guest',guest),('baseline',json.dumps(args.baseline))]:
    need(program.count('/*'+label+'*/')==1,label)
    program=program.replace('/*'+label+'*/',value)
res=node(program,b'')
if args.jsc:need(res==jsc(program,b''),'engine disagreement')
print(json.dumps(dict(html=sha(raw),engine='V8 and JavaScriptCore' if args.jsc else 'V8',handlers=sha((intro+store+guest).encode()),results=res),sort_keys=True,indent=2))
