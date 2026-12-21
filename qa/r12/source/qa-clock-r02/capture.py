"""One fresh profile per invocation. No source injection. Run from clone root."""
import argparse, hashlib, json, os
from pathlib import Path
from playwright.sync_api import sync_playwright

args=argparse.ArgumentParser()
args.add_argument('venue',choices=['live','duel'])
args.add_argument('delay',type=int,choices=[0,139])
args.add_argument('out',type=Path)
a=args.parse_args()
if a.out.exists():
    raise FileExistsError(a.out)
html=Path('JumpUp-CPU19.html').read_bytes()
evidence=dict(venue=a.venue,delay=a.delay,sha256=hashlib.sha256(html).hexdigest(),errors=[])
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--disable-background-timer-throttling'])
    evidence['browser']=browser.version
    page=browser.new_page(viewport={'width':844,'height':390},is_mobile=True,has_touch=True)
    page.on('pageerror',lambda e:evidence['errors'].append(str(e)))
    page.route('http://localhost/game',lambda r:r.fulfill(content_type='text/html',body=html))
    page.goto('http://localhost/game')
    page.evaluate("""kind=>{
      window.r9Capture=true
      window.r9ClockWindow={fromMs:2000,toMs:75000}
      sound()
      difficulty='Expert'
      save={...initial(),rep:0,pact:true,trained:true}
      checkpoint(kind==='live'?4:10)
      openDeck(kind)
    }""",a.venue)
    frame=page.frames[-1]
    def tap(name):
        frame.get_by_role('button',name=name,exact=True).last.tap()
    tap('Simulated')
    tap('Continue')
    page.wait_for_function('window.r9Read?.().events.at(-1)?.[0]>6000')
    tap('Pause')
    frame.wait_for_function("ctx.state==='suspended'")
    before=frame.evaluate('ctx.currentTime')
    page.wait_for_timeout(600)
    evidence['frozen']=before==frame.evaluate('ctx.currentTime')
    tap('Resume')
    page.wait_for_function('window.r9Read?.().events.at(-1)?.[0]>10000')
    evidence['stall']=frame.evaluate("""delay=>{const origin=parent.r9Read().spec.start;return new Promise(resolve=>requestAnimationFrame(()=>{
      const t=performance.now(),ms=()=>1000*ctx.currentTime-origin,start=ms()
      while(performance.now()-t<delay){}
      resolve({start,end:ms(),wall:performance.now()-t})
    }))}""",a.delay)
    page.wait_for_function('window.r9Report||window.r9Error',timeout=220000)
    evidence.update(page.evaluate("""()=>({
      report:window.r9Report,clock:window.r9ClockReport,error:window.r9Error,
      polls:window.r9Trace?.events.filter(x=>x[2]==='meterPair').map(x=>[x[0],x[4]])
    })"""))
    browser.close()
polls=evidence.get('polls') or []
start=evidence['stall']['start']
gaps=[(x[0],y[0],y[0]-x[0]) for x,y in zip(polls,polls[1:])]
evidence['gapAtStall']=max((g for g in gaps if g[0]<=start<=g[1]),key=lambda g:g[2],default=None)
with a.out.open('x') as f:
    json.dump(evidence,f)
print(evidence.get('clock'),evidence['gapAtStall'])
assert not evidence['errors'] and not evidence.get('error') and evidence['frozen']
assert evidence['clock']['runId']==evidence['report']['runId']
assert evidence['clock']['status'] in ('BELOW','ABOVE_OR_EQUAL','AMBIGUOUS')
assert evidence['gapAtStall']
if a.delay:
    assert evidence['gapAtStall'][2]>120, 'Target missed, no stall verdict'
    r=evidence['report']['shadow']
    assert r['reason']=='meter-gap' and 'starsInt' not in r and 'points' not in r
