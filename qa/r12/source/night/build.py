from pathlib import Path
from base64 import b64encode
import json
root=Path(__file__).parent
read=lambda name:(root/name).read_text()

def require_once(text, target):
    count = text.count(target)
    if count != 1:
        raise ValueError(f'Expected exactly one match for {target!r}, found {count}')
    return text.index(target)

def replace_once(text, target, replacement):
    require_once(text, target)
    return text.replace(target, replacement, 1)

def check_dispatch(deck):
    # Scope checks to the assembled frame, excluding helper definitions.
    start = require_once(deck, 'function frame(){')
    end = require_once(deck, 'function estimateKey(buffer){')
    frame = deck[start:end]
    tick = require_once(frame, 'tick18();')
    guard = require_once(frame, 'if(!selected18||frozen||paused||blocked||document.hidden||school?.skipDraw())return;')
    performance = require_once(frame, 'if(performance18)return setFrame18(dt,locked,phase,both,x);')
    school = require_once(frame, 'if(school){school();return}')
    guided = require_once(frame, 'if(guided){lessonFrame(dt,locked,phase,both,x);return}')
    if not tick < guard < performance < school < guided:
        raise ValueError('Unexpected deck dispatch order')

deck=read('../public/soundcheck.html')
deck=replace_once(deck, '</style>',
    '.lit{outline:2px solid #d0ff8d!important;outline-offset:1px;box-shadow:0 0 11px #ceff8266}#guide{font-size:clamp(11px,3.35dvh,17px)} #pause{z-index:3}#sheet strong{text-align:center}</style>')
deck=replace_once(deck, 'function mix(){',
    'let automating=false; function mix(){if(automating)return')
deck=replace_once(deck, 'change(values[i][k]);return el',
    'el.setValue=change;change(values[i][k]);return el')
deck=replace_once(deck, 'careerStart()\nfunction frame()',
    read('rhythm.js') + '\n' + read('lesson.js') + '\n' + replace_once(read('school.js'), '/* HANDOVER */', read('handover.js')) + '\ncareerStart()\nfunction frame()')
deck=replace_once(deck, 'if(run){careerFrame',
    'if(school){school();return}\n if(guided){lessonFrame(dt,locked,phase,both,x);return}\n if(run){careerFrame')
deck=replace_once(deck, 'if(!run){venue();',
    "if(!run){if(window.name==='free')venue();")
deck=replace_once(deck, "$('#coach').textContent='Preparing decks…'",
    "if(window.name!=='live'){$('#energy').previousSibling.textContent=' PRACTICE ';$('#stars').hidden=true;$('#energy').hidden=true}\n$('#coach').textContent='Preparing decks…'")
deck=replace_once(deck, '</style>',
    read('coach.css') + replace_once(read('school.css'), 'headphones.webp', 'data:image/webp;base64,' + b64encode((root / 'headphones.webp').read_bytes()).decode()) + '</style>')
deck=replace_once(deck, "window.name!=='live'",
    "!['live','duel'].includes(window.name)")
deck=replace_once(deck, "localStorage.setItem('jumpup-arch-pass'",
    "if(!config.sandbox)localStorage.setItem('jumpup-arch-pass'")
# The standalone legacy controller predates the studio game. Strip its synth, worker and host loader.
start=deck.index('// Render exact integer bars')
end=deck.index('function deck(i){',start)
deck=deck[:start]+'''async function boot(){
 const pair=await Promise.all([parent.pressTrack(0),parent.pressTrack(1)])
 if(!sameRun19())return
 if(pair[0].composition===pair[1].composition)throw Error('Two different compositions required')
'''+deck[end:]
assert 'function generate(' not in deck and 'function render(' not in deck
deck=replace_once(deck, 'const busGrid=window.jumpBusGrid',
    'const busGrid=' + read('music/lastbus-grid.json').strip())
catalog=json.loads(read('music/suno09.json'))
import hashlib
catalog[1]['guidedShift']=32
catalog[0]['name']='Last Bus II'
catalog[1]['name']='Pressure Plate'
catalog+=json.loads(read('music/suno13.json'))
assert len(catalog)==6
assert [t.get('room','depot') for t in catalog]==['depot']*2+['school']*2+['cellar']*2
for key in ['id','composition']:
 assert len({r[key] for r in catalog})==len(catalog),key
requests=json.loads(read('music/pair09.json'))['candidates']+[dict(request=json.loads(read('music/lastbus.json'))['request'],outputs=[dict(id=u.split('/')[-1]) for u in json.loads(read('music/lastbus.json'))['versions']])]
requests+=json.loads(read('music/requests13.json'))['candidates']
families=[]
for record in catalog:
 families.append(next(q['request']['idempotency_key'] for q in requests if any(o['id']==record['id'] for o in q['outputs'])))
 audio=(root/'music'/record['file']).read_bytes()
 assert hashlib.sha256(audio).hexdigest()==record['sha256']
 assert record['loopBeats']%32==0 and record['loopBeats']>=96
 assert record['cue']+record['loopBeats']*60/record['bpm']<=record['duration']
 record['data']=b64encode(audio).decode()
hashes=[r['sha256'] for r in catalog if r['sha256']]
assert len(set(hashes))==len(hashes)
assert len(hashes)==6
assert len(set(families))==len(catalog),'Alternate takes of one prompt cannot share a level'
deck=replace_once(deck, 'boot().catch(err=>{',
    "$('#pair').disabled=$('#reset').disabled=true\n$('#pause').hidden=false\n$('#pause').textContent='EXIT'\n$('#pause').style.fontSize='10px'\n$('#pause').onclick=()=>{ctx.close();parent.leaveDeck()}\nboot().then(()=>{if(!sameRun19())return;$('#pair').disabled=$('#reset').disabled=false}).catch(err=>{")
# Keep the controller idle behind full-screen teaching cards and the developer panel.
deck=replace_once(deck, 'if(host?.mode==="pause"){careerFrame',
    'if(paused||blocked||document.hidden||school?.skipDraw())return; if(host?.mode==="pause"){careerFrame')
deck=replace_once(deck, 'careerStart()\nfunction frame()',
    read('pilot.js') + '\n' + read('long.js') + '\n' + read('controller18.js') + '\ncareerStart()\nfunction frame()')
deck=replace_once(deck, '</style>',
    read('pilot.css') + '</style>')
deck=replace_once(deck, 'if(paused||blocked||',
    'tick18();if(!selected18||frozen||paused||blocked||')
deck=replace_once(deck, 'if(school){school();return}',
    'if(performance18)return setFrame18(dt,locked,phase,both,x);if(school){school();return}')
deck=replace_once(deck, 'if(!config.sandbox)localStorage',
    'if(!simulated&&!config.sandbox)localStorage')
from stage2build import attach
deck=attach(deck,catalog,root,replace_once)
html=read('index.html').replace('</style>',read('phase.css')+read('window.css')+read('press.css')+read('review.css')+read('district.css')+read('film.css')+'</style>').replace('First Night 03','CPU 19')
for img in ['world.webp','cast.webp','arches.webp']:
 html=html.replace('url('+img+')','url(data:image/webp;base64,'+b64encode((root/img).read_bytes()).decode()+')')
js=read('crate.js').replace('TRACK_CATALOG',json.dumps(catalog))+'\nconst deckHTML='+json.dumps(deck)+';\n'+read('story.js')+'\n'+read('dev.js')+'\n'+read('motion.js')+'\n'+read('drama.js')+'\n'+read('director.js')+'\n'+read('window.js')+'\n'+read('press.js')+'\n'+read('review.js')+'\n'+read('voice.js')+'\n'+read('blocks.js')+'\n'+read('district.js').replace('CAST_10',json.dumps(['data:image/webp;base64,'+b64encode((root/('stride%d.webp'%i)).read_bytes()).decode() for i in range(6)]))+'\n'+read('rig16.js')+'\n'+read('perform.js')+'\n'+read('film.js')+'\n'+read('collection.js')+'\ntitle()'
script=json.loads(read('dialogue/script.json'))
clips=json.loads(read('dialogue/timings.json'))
assert {name+str(i) for name,part in script.items() for i in ([3] if part[0]=='nia' else range(3))}==set(clips)
directed=json.loads(read('dialogue/takes15/timings.json'))
clips['shop']={}
for key,clip in clips.items():
 if key!='shop':
  assert clip['duration']>0 and clip['cues'] and clip['cues'][-1][0]<=clip['duration']*100+1
  clip['line']=script[key[:-1]][1]
 if key in directed and clip['placeholder']:
  clip['directed']={**directed[key],'audio':b64encode((root/'dialogue/takes15'/(key+'.mp3')).read_bytes()).decode()}
 clip['audio']=b64encode((root/'dialogue'/(key+'.mp3')).read_bytes()).decode()
js=js.replace('DIALOGUE_DATA',json.dumps(clips))
assert 'function lessonFrame' in deck and 'if(guided){lessonFrame' in deck and 'function directShot' in js
assert html.count('data:image/webp;base64,')==3
assert '/*APP*/' in html
html=html.replace('/*APP*/',js.replace('</script','<\\/script'))
# Verify the serialized iframe that ships, including script escaping.
marker = 'const deckHTML='
offset = require_once(html, marker) + len(marker)
emitted, _ = json.JSONDecoder().raw_decode(html, offset)
check_dispatch(emitted)
Path('JumpUp-CPU19.html').write_text(html)
