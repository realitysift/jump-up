// Read only. Run with Node against a generated, self-contained HTML build.
// Exercise its actual programme and frame branches with a stub clock and deck I/O.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const html = fs.readFileSync(process.argv[2] || 'JumpUp-CPU19.html', 'utf8')
const deck = JSON.parse(html.split('const deckHTML=')[1].split(';\n')[0])
const catalog = JSON.parse(html.split('const crate=')[1].split('\n')[0])
assert.equal(catalog.length,6)
new vm.Script(deck.split('<script>').pop().split('</script>')[0])
function range(a,b) {
 const start=deck.indexOf(a),end=deck.indexOf(b,start)
 assert.ok(start>=0 && end>start,a)
 return deck.slice(start,end)
}
const program = range('const kind=window.name,','const config=parent.sessionConfig()') +
 range('const performance18=', 'let simulated=') +
 range('const indices=(config.indices', 'const played16=') +
 range('const timed18=', 'function setupSet18()')
const frame = range('function frame(){',' let msg=underground?')+'}'
const pre=Function(fs.readFileSync('night/evaluator.js','utf8')+'\nreturn preflight9')()
const data=JSON.parse(deck.split('const R9_DATA=')[1].split(';\n')[0])
const cases = [
 ['live',[4,5],false,3], ['duel',[0,1],false,4],
 ['practice',[2,3],false,2], ['free',[4,5],false,3],
 ['tour',[4,5,2,3],false,5], ['marathon',[0,1,2,3,4,5],false,null],
 ['live',[4,5,2,3],true,5], ['duel',[0,1,2,3],true,6]
]
for (const [name,lineup,expanded,n] of cases) {
 const events=[]
 const d={draw(){},beat:()=>0,bpm:174,running:true}
 const env={window:{name},parent:{meta14:i=>catalog[i]},config:{lineup,pool:[],duration:600},
  expanded,shadow9:{frame(){}},requestAnimationFrame(){},tick18(){events.push('tick')},selected18:false,
  frozen:false,paused:false,blocked:false,document:{hidden:false},school:null,host:null,
  last:0,ctx:{currentTime:1,state:'running'},decks:[d,d],a:d,b:d,$:()=>({style:{},value:0}),
  values:[[80],[80]],write(){},setFrame18(){events.push('setFrame18')}}
 const result=vm.runInNewContext(program+frame+`
 if(expanded)expanded18=true
 program18()
 frame()
 selected18=true
 frame()
 ;({until18,plan18,free18,timed18,live})
 `,env,{timeout:1000})
 assert.deepEqual(events,['tick','tick','setFrame18'])
 const {until18,plan18,free18,timed18,live}=result
 assert.equal(free18,['practice','free'].includes(name))
 assert.equal(timed18,name==='marathon')
 assert.equal(live,['live','duel'].includes(name))
 if(n!==null)assert.equal(plan18.length,n)
 else assert.equal(until18,600)
 assert.ok(plan18.length && plan18.every((s,i)=>s.at>(plan18[i-1]?.at||0)&&lineup.includes(s.track)))
 const contract=pre(data,{kind:name,plan:plan18,pool:lineup,expanded:expanded||name==='tour',duration:until18})
 if(free18)assert.equal(contract,null)
 else {assert.deepEqual(contract.warnings,[]);assert.equal(contract.nR,plan18.length)}
 console.log(name+(expanded?' extended':''),lineup.join(','),plan18.length,until18.toFixed(3)+'s',plan18.map(s=>s.at).join(','))
}
