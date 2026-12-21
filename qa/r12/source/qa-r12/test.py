"""Compare extracted handlers from complete offline builds in V8 and JavaScriptCore."""
from pathlib import Path
import sys,json,hashlib
from engines import require as need, node, jsc
here=Path(__file__).resolve().parent
def sha(b):return hashlib.sha256(b).hexdigest()
def sections(raw):
    pre,rest=raw.decode().split('const deckHTML=')
    deck,post=rest.split(';\n',1)
    outer=pre+post
    deck=json.loads(deck)
    def cut(src,a,b):
        need(src.count(a)==1,a)
        start=src.index(a)
        return src[start:src.index(b,start)]
    records=json.loads(pre.split('const crate=')[1].split('\n')[0]) if 'const crate=' in pre else json.loads(post.split('const crate=')[1].split('\n')[0])
    meta=[{k:r[k] for k in ('bpm','cue','offset','loopBeats')} for r in records]
    return {
        'lifecycle':cut(deck,'const filterHz=v=>','const outputGate='),
        'mixer':cut(deck,'const values=[[80','let stage=0,held='),
        'catalogue':'const catalogue='+json.dumps(meta,separators=(',',':'))+';',
        'movement':cut(outer,'const ground=$(\'#scene\')','function resetMotion'),
        'blocks':cut(outer,'const blocks=[','function buildStreet'),
        'district':cut(outer,'let district=null','function smallPrint'),
        'transport':cut(deck,'let gate,nudge=1,generation=0','function tempo(v)'),
        'platter':cut(deck,"const disc=q('.disc');let x,resetTimer","const wave=q('canvas')"),
        'dial':cut(deck,'function dial(label,i,k)','let previousEnergy=')}

def run(name,parts,script=None):
    script=script or (here/name).read_text()
    for label,value in parts.items():
        marker='/*'+label+'*/'
        need(script.count(marker)==1,marker)
        script=script.replace(marker,value)
    v=node(script,b'')
    need(v==jsc(script,b''),'engine disagreement')
    return v

def replay(raw):
    parts=sections(raw)
    mixer=parts.pop('mixer')
    cases=run('cases.js',parts)
    dials=run('gestures.js',{'SOURCE':'\n'.join((parts['lifecycle'],mixer,parts['dial']))})
    for key in ('normal','pairs'):
        data=dials[key]
        dials[key]=dict(cases=len(data),sha256=sha(json.dumps(data,separators=(',',':')).encode()))
    return dict(input=cases,mixer=dials)

if __name__=='__main__':
    expected=json.loads((here/'expected.json').read_text())
    for which,path in zip(('original','isolated'),sys.argv[1:]):
        raw=Path(path).read_bytes()
        if which=='original':need(sha(raw)=='ea8dd56acb0dfa385a91b2361752efbc6af4a5cdc83bfdb980eed731e7ae3789','wrong R02')
        got=replay(raw)
        for suite in got:
            for key,val in expected[which][suite].items():
                need(got[suite][key]==val,(suite,key,str(got[suite][key])[:200]))
        print(which,sha(raw),'V8 + JSC match',got['input']['matrix'],got['input']['stress']['disagreements'],got['mixer']['faults'])
    need(len(sys.argv)==3,'test.py R02.html R12.html')
