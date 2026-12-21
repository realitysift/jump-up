"""Replay notification races in the offline build. No browser or physical device is implied."""
from pathlib import Path
import argparse, sys, json

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent / 'qa-r12'))
from test import sections, node, jsc, need, sha

parser = argparse.ArgumentParser()
parser.add_argument('html', type=Path)
parser.add_argument('--jsc', action='store_true', help='Also require identical JavaScriptCoreGTK results')
args = parser.parse_args()
raw = args.html.read_bytes()
parts = sections(raw)
host = (here.parent / 'qa-r12/cases.js').read_text()
# Reuse the existing simulated event target and street setup without the deck fixtures.
script = host[:host.index(' const hub=')] + ' return JSON.stringify(streetCases(target,point,round,need))\n}\n'
script += host[host.index('function streetCases('):host.index(" down();const normal=")]
script += (here / 'edges.js').read_text()
for key in ('movement', 'blocks', 'district'):
    marker = '/*' + key + '*/'
    need(script.count(marker) == 1, marker)
    script = script.replace(marker, parts[key])
data = node(script, b'')
if args.jsc:
    need(data == jsc(script, b''), 'engine mismatch')
print(sha(raw), 'V8 + JSC' if args.jsc else 'V8', json.dumps(data))
need(data['checks'] == 60 and not data['failures'], 'district regression')
