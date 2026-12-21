"""Reconstruct a disposable R12 checkout and prove its identity without GitHub credentials."""
import argparse, hashlib, json, os, shutil, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
PIN = json.loads((HERE/'manifest.json').read_text())
def check(ok, message):
    if not ok:
        raise ValueError(message)
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def main(args):
    dest = args.dest.resolve()
    check(not dest.exists(), 'destination already exists')
    with tempfile.TemporaryDirectory(dir=dest.parent) as work:
        root = Path(work)
        # Only ordinary process paths, network routing and trust stores are needed.
        env = {k:v for k,v in os.environ.items() if k in
               ['PATH','LANG','LC_ALL','SSL_CERT_FILE','SSL_CERT_DIR','HTTPS_PROXY','https_proxy','NO_PROXY','no_proxy']}
        env.update(HOME=work, GIT_CONFIG_NOSYSTEM='1', GIT_CONFIG_GLOBAL=os.devnull,
                   GIT_TERMINAL_PROMPT='0', GIT_ALLOW_PROTOCOL='https:file')
        def run(*cmd, cwd=root, binary=False):
            result = subprocess.run(cmd, cwd=cwd, env=env, stdout=subprocess.PIPE, timeout=150, check=True)
            return result.stdout if binary else result.stdout.decode().strip()
        def git(*cmd, **kw):
            return run('git','-c','credential.helper=',*cmd,**kw)
        mirror=PIN['mirror']
        if not args.parts:
            git('init','-q')
            git('fetch','--quiet','--no-tags','--depth=1',mirror['url'],'refs/heads/'+mirror['branch'])
            check(git('rev-parse','FETCH_HEAD')==mirror['commit'],'unexpected remote head')
        bundle=root/'R12.bundle'
        with bundle.open('xb') as out:
            for i,digest in enumerate(mirror['parts']):
                name=f'chunk{i:02d}'
                data=(args.parts/name).read_bytes() if args.parts else git('show',mirror['commit']+':Jump-Up/R12/'+name,binary=True)
                check(hashlib.sha256(data).hexdigest()==digest,'wrong '+name)
                out.write(data)
        check(sha(bundle)==PIN['bundle_sha256'],'bundle hash mismatch')
        clone=root/'review'
        git('clone','-q','-b',PIN['game_branch'],str(bundle),str(clone))
        git('fsck','--full',cwd=clone)
        identity=git('log','-1','--format=%H %P',cwd=clone)
        check(identity==PIN['game_commit']+' '+PIN['parent'],'wrong game or parent')
        for name,digest in PIN['source'].items():
            check(sha(clone/name)==digest and sha(HERE/'source'/name)==digest,'source mismatch '+name)
        run(sys.executable,'-B','night/build.py',cwd=clone)
        html=sha(clone/'JumpUp-CPU19.html')
        check(html==PIN['html_sha256'],'rebuild mismatch')
        test='night/stage2_m2.cjs'
        lines=run('node',test,cwd=clone).splitlines()
        results=[venue+' 139 meter-gap' for venue in ('live','duel')]
        check(all(line in lines for line in results),'missing smoke result')
        # The clone is complete. Do not leave a dangling temporary remote.
        git('remote','remove','origin',cwd=clone)
        git('fsck','--full',cwd=clone)
        check(not dest.exists(),'destination changed')
        clone.rename(dest)
        print(json.dumps(dict(transport='supplied parts' if args.parts else 'anonymous HTTPS',
              mirror=mirror['commit'],game=identity.split()[0],parent=identity.split()[1],
              bundle=sha(bundle),html=html,smoke=test,exit_code=0,observed=results,verdict='SMOKE_ONLY')))
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('dest',type=Path,help='New folder under an existing directory')
    parser.add_argument('--parts',type=Path,help='Offline mirror folder containing chunk00 through chunk30')
    try:
        main(parser.parse_args())
    except (OSError, ValueError, subprocess.SubprocessError) as exc:
        sys.exit('BLOCKED: '+str(exc))
