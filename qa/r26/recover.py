"""Reassemble and verify the complete R26 bundle, then test a fresh checkout."""
import argparse, hashlib, json, os, struct, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
PIN = json.loads((HERE/'manifest.json').read_text())
def check(ok, message):
    if not ok:
        raise ValueError(message)
def sha(data):
    return hashlib.sha256(data).hexdigest()

def assemble(base, delta, head, branch):
    # Both Git pack v2 streams keep their internal offsets. The incremental
    # pack references objects in the pinned base by ID. Git checks all objects.
    def records(bundle):
        pack = bundle.split(b'\n\n',1)[1]
        check(pack[:8] == b'PACK\0\0\0\2', 'unexpected pack format')
        return int.from_bytes(pack[8:12], 'big'), pack[12:-20]
    n, first = records(base)
    m, second = records(delta)
    data = struct.pack('>4sII', b'PACK',2,n+m)+first+second
    header = f'# v2 git bundle\n{head} refs/heads/{branch}\n\n'.encode('ascii')
    return header + data + hashlib.sha1(data).digest()

def main(args):
    dest = args.dest.resolve()
    check(not dest.exists(), 'destination already exists')
    old = (HERE.parent/'r12/manifest.json').read_bytes()
    check(sha(old)==PIN['base_manifest_sha256'],'wrong base manifest')
    mirror = json.loads(old)['mirror']
    delta = (HERE/'R26.delta.bundle').read_bytes()
    check(sha(delta)==PIN['delta_sha256'],'wrong delta')
    with tempfile.TemporaryDirectory(dir=dest.parent) as work:
        root = Path(work)
        env = {k:v for k,v in os.environ.items() if k in
               ['PATH','LANG','LC_ALL','SSL_CERT_FILE','SSL_CERT_DIR','HTTPS_PROXY','https_proxy','NO_PROXY','no_proxy']}
        env.update(HOME=work, GIT_CONFIG_NOSYSTEM='1', GIT_CONFIG_GLOBAL=os.devnull,
                   GIT_TERMINAL_PROMPT='0', GIT_ALLOW_PROTOCOL='https:file')
        def run(*cmd, cwd=root, binary=False):
            result = subprocess.run(cmd, cwd=cwd, env=env, stdout=subprocess.PIPE, timeout=150, check=True)
            return result.stdout if binary else result.stdout.decode().strip()
        def git(*cmd, **kw):
            return run('git','-c','credential.helper=',*cmd,**kw)
        git('init','-q')
        if not args.parts:
            git('fetch','--quiet','--no-tags','--depth=1',mirror['url'],'refs/heads/'+mirror['branch'])
            check(git('rev-parse','FETCH_HEAD')==mirror['commit'],'unexpected remote head')
        base = bytearray()
        for i,digest in enumerate(mirror['parts']):
            name=f'chunk{i:02d}'
            data=(args.parts/name).read_bytes() if args.parts else git('show',mirror['commit']+':Jump-Up/R12/'+name,binary=True)
            check(sha(data)==digest,'wrong '+name)
            base.extend(data)
        check(sha(base)==PIN['base_sha256'],'base mismatch')
        parent=bytes(base)
        for item in PIN['chain']:
            increment=(HERE.parent/item['path']).read_bytes()
            check(sha(increment)==item['sha256'],'increment mismatch')
            parent=assemble(parent,increment,item['game'],item['branch'])
            check(sha(parent)==item['bundle'],'parent bundle mismatch')
        full = assemble(parent,delta,PIN['game_commit'],PIN['game_branch'])
        check(sha(full)==PIN['bundle_sha256'],'full bundle mismatch')
        bundle = root/'R26.bundle'
        bundle.write_bytes(full)
        git('bundle','verify',str(bundle))
        clone=root/'review'
        git('clone','-q','-b',PIN['game_branch'],str(bundle),str(clone))
        git('remote','remove','origin',cwd=clone)
        git('fsck','--full',cwd=clone)
        identity=git('log','-1','--format=%H %P',cwd=clone)
        check(identity==PIN['game_commit']+' '+PIN['parent'],'wrong game or parent')
        changes=git('diff','--name-only','HEAD^','HEAD',cwd=clone).splitlines()
        check(sorted(changes)==sorted(PIN['changed']),'unexpected scope')
        for name,digest in PIN['changed'].items():
            check(sha((clone/name).read_bytes())==digest,'source mismatch '+name)
            if name!='night/SESSION.md':
                check(sha((HERE/'source'/name).read_bytes())==digest,'review mismatch '+name)
        run(sys.executable,'-B','night/build.py',cwd=clone)
        html=sha((clone/'JumpUp-CPU19.html').read_bytes())
        check(html==PIN['html_sha256'],'rebuild mismatch')
        smoke=run(sys.executable,'-B','qa-r13/test.py','JumpUp-CPU19.html',cwd=clone)
        checks=json.loads(smoke.split(' ',2)[2])
        check(checks['checks']==60 and not checks['failures'],'district failed')
        visit=json.loads(run(sys.executable,'-B','qa-r14/visit.py','JumpUp-CPU19.html',cwd=clone))
        check(visit['html']==html and visit['results']==dict(runs=96,protected=96,questLost=0,positionLost=0,extra=126),'visit failed')
        career=json.loads(run(sys.executable,'-B','qa-r15/check.py','JumpUp-CPU19.html',cwd=clone))
        check(career['html']==html and career['results']==dict(rollback=0,double=0,lost=0,staleSlot=0,checks=284),'career failed')
        history=json.loads(run(sys.executable,'-B','qa-r15/history.py','JumpUp-CPU19.html',cwd=clone))
        check(history['extra']==132,'stale reset failed')
        lesson=json.loads(run(sys.executable,'-B','qa-r16/lesson.py','JumpUp-CPU19.html',cwd=clone))
        check(lesson==dict(html=html,faults=[],checks=62),'lesson failed')
        hold=json.loads(run(sys.executable,'-B','qa-r17/hold.py','JumpUp-CPU19.html',cwd=clone))
        check(hold==dict(html=html,checks=128,cardLeaks=0,interruptLeaks=0,earlyStarts=0),'hold failed')
        continuity=json.loads(run(sys.executable,'-B','qa-r18/continuity.py','JumpUp-CPU19.html',cwd=clone))
        check(continuity==dict(html=html,trials=68,volume=0,other=0,falseReset=0,recovered=40),'continuity failed')
        platter=json.loads(run(sys.executable,'-B','qa-r19/platter.py','JumpUp-CPU19.html',cwd=clone))
        check(platter['html']==html and platter['trials']==184 and platter['missed']==0 and platter['recovered']==96 and platter['falseReset']==0 and not any(platter['leaks'].values()),'platter failed')
        paint=json.loads(run(sys.executable,'-B','qa-r20/paint.py','JumpUp-CPU19.html',cwd=clone))
        check(paint==dict(html=html,cue=180,stale=0,level=0,redraw=0,pause=180,tail=0,late=0),'display failed')
        levels=json.loads(run(sys.executable,'-B','qa-r21/levels.py','JumpUp-CPU19.html',cwd=clone))
        check(levels==dict(html=html,releases=192,missed=0,guards=176,pairs=16),'levels failed')
        lift=json.loads(run(sys.executable,'-B','qa-r21/lift.py','JumpUp-CPU19.html',cwd=clone))
        check(lift==dict(html=html,missed=0,trials=68,volume=0,other=0,falseReset=0,recovered=40),'lift failed')
        room=json.loads(run(sys.executable,'-B','qa-r22/room.py','JumpUp-CPU19.html',cwd=clone))
        check(room['html']==html and sum(room['counts'].values())==280 and not room['failures'],'room movement failed')
        scrub=json.loads(run(sys.executable,'-B','qa-r23/scrub.py','JumpUp-CPU19.html',cwd=clone))
        check(scrub==dict(html=html,lifts=420,missed=0,guards=330,stale=0,replacements=240),'scrub failed')
        wave=json.loads(run(sys.executable,'-B','qa-r24/wave.py','JumpUp-CPU19.html',cwd=clone))
        check(wave==dict(html=html,trials=108,early=0,complete=108,guards=36),'wave preview failed')
        route=json.loads(run(sys.executable,'-B','qa-r25/route.py','JumpUp-CPU19.html',cwd=clone))
        check(route==dict(html=html,trials=54,stuck=0,repeat=0,initial=0,visible=54,failures=[],**{'pass':54}),'lesson route failed')
        resume=json.loads(run(sys.executable,'-B','qa-r26/resume.py','JumpUp-CPU19.html',cwd=clone))
        check(resume==dict(html=html,trials=126,early=0,recovered=126,controls=18,pending=18),'interrupted blend failed')
        lines=run('node','night/stage2_m2.cjs',cwd=clone).splitlines()
        check(all(v+' 139 meter-gap' in lines for v in ('live','duel')),'missing smoke result')
        check(not git('status','--porcelain','--untracked-files=no',cwd=clone),'source modified')
        bundle.rename(clone/'R26.bundle')
        check(not dest.exists(),'destination changed')
        clone.rename(dest)
        print(json.dumps(dict(transport='supplied parts' if args.parts else 'credential-disabled HTTPS',
              mirror=mirror['commit'],game=identity.split()[0],parent=identity.split()[1],
              delta=sha(delta),bundle=sha(full),html=html,district=checks,visit=visit['results'],career=career['results'],history=history,lesson=lesson,hold=hold,continuity=continuity,platter=platter,paint=paint,levels=levels,lift=lift,room=room,resume=resume,route=route,wave=wave,scrub=scrub,
              stage2_m2='live and duel 139 meter-gap',exit_code=0,verdict='SMOKE_ONLY')))
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('dest',type=Path,help='New folder under an existing directory')
    parser.add_argument('--parts',type=Path,help='Offline mirror folder containing chunk00 through chunk30')
    try:
        main(parser.parse_args())
    except (OSError, ValueError, subprocess.SubprocessError) as exc:
        sys.exit('BLOCKED: '+str(exc))
