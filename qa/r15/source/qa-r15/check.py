"""Replay edited game handlers in two simulated windows sharing a disposable store."""
import sys,argparse,json,hashlib
from pathlib import Path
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
if args.baseline:require(digest=='d0fe779fea9acecbf193e1a50b62f39a1787460ddd3c580bd6b001b0c853adf2','wrong R14')
pre,post=raw.decode().split('const deckHTML=')
src=post.split(';\n',1)[1]
def cut(a,b):
    require(src.count(a)==1,a)
    i=src.index(a)
    return src[i:src.index(b,i)]
catalog=json.loads(pre.split('const crate=')[1].split('\n')[0])
code=(here/'cases.js').read_text().replace('/*baseline*/',json.dumps(args.baseline)).replace('/*crate*/',json.dumps([{'id':t['id']} for t in catalog]))
for name,a,b in [('init','const names=[','let actorWidth='),('checkpoint','function checkpoint(','function person('),('collection','const collectionKey=','let preview14')]:
    code=code.replace('/*'+name+'*/',cut(a,b))
res=node(code,b'')
if args.jsc:require(res==jsc(code,b''),'engine mismatch')
print(json.dumps(dict(html=digest,results=res,engines='V8 + JSC' if args.jsc else 'V8')))
