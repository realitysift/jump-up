"""Extend the R14 guest replay in memory with stale Reset confirmation cases."""
import json,sys
from pathlib import Path
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent/'qa-r12'))
from test import sections, node, jsc, need
raw=Path(sys.argv[1]).read_bytes()
src=raw.decode().split('const deckHTML=',1)[1].split(';\n',1)[1]
def cut(a,b):
    need(src.count(a)==1,a)
    i=src.index(a)
    return src[i:src.index(b,i)]
parts=sections(raw)
host=(here.parent/'qa-r12/cases.js').read_text()
def grab(a,b):
    return host[host.index(a):host.index(b,host.index(a))]
setup=grab(' function target()', ' const point=')+grab(' let innerWidth=',' /*movement*/')+parts['movement']+parts['blocks']+grab(' const canvas=target(),hud=', ' const title=')+grab(' const decodedLine=', ' /*district*/')
guest=cut('let district=null','let streetReturn=null')+'let streetReturn=null\n'
intro=cut('const names=[','let actorWidth=')+cut('function checkpoint(','function person(')
store=cut('function read14(','function valid14(')
program=(here.parent/'qa-r14/cases.js').read_text()
program=program.replace('restart(confirm){','ask(){restartVisit()},confirm(){actions[1][1]()},restart(confirm){')
program=program.replace('  a.restart(false)',(here/'history.js').read_text()+'  a.restart(false)')
for label,value in [('host',setup),('save',intro+store),('guest',guest),('baseline','false')]:
    need(program.count('/*'+label+'*/')==1,label)
    program=program.replace('/*'+label+'*/',value)
res=node(program,b'')
if '--jsc' in sys.argv:need(res==jsc(program,b''),'engine disagreement')
need(res['extra']==132,'expected 126 plus six new assertions')
print(json.dumps(res))
