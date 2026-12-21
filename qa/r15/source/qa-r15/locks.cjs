// Real Node LockManager, two JS contexts sharing an in-memory storage fixture.
// Neither browser storage propagation nor independent renderer processes are simulated here.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const raw=fs.readFileSync(process.argv[2],'utf8')
const src=raw.split('const deckHTML=')[1].split(';\n').slice(1).join(';\n')
const gate=src.slice(src.indexOf('const names=['),src.indexOf('let actorWidth='))
assert(gate.includes('const career15='))
const key='jump-up-first-night-03'
const storage=new Map(),localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)}
function tab(){
 const events={}
 const window={navigator,addEventListener(name,f){events[name]=f}}
 const document={createElement:()=>({style:{},setAttribute(){},remove(){}})}
 const api=vm.runInNewContext(gate+'\ncareer15',{localStorage,window,stage:{append(){}},document})
 return {api,events}
}
async function waitFor(fn){
 for(let i=0;i<500;i++){
  if(fn())return
  await new Promise(resolve=>setTimeout(resolve,2))
 }
 throw Error('lock timeout')
}
async function race(){
 for(let i=0;i<20;i++){
  storage.clear()
  const contenders=[tab(),tab()]
  await waitFor(()=>contenders.every(t=>!t.api.message().startsWith('Checking')))
  const owners=contenders.filter(t=>t.api.ready())
  assert.equal(owners.length,1)
  const [a]=owners,b=contenders.find(t=>t!==a)
  assert(a.api.write(key,{dj:0,step:5}));assert(!b.api.write(key,{dj:0,step:4}))
  assert.equal(JSON.parse(storage.get(key)).step,5)
  a.events.pagehide()
  await new Promise(resolve=>setImmediate(resolve))
  const c=tab()
  await waitFor(()=>c.api.ready())
  assert(c.api.write(key,{dj:1,step:9}))
  c.events.pagehide()
  await new Promise(resolve=>setImmediate(resolve))
  a.events.pageshow({persisted:true})
  await waitFor(()=>a.api.message().includes('changed elsewhere'))
  assert(!a.api.write(key,{dj:0,step:7}))
  assert.equal(JSON.parse(storage.get(key)).step,9)
  a.events.pagehide();b.events.pagehide()
 }
 console.log('Node LockManager: 20/20 owner, secondary refusal, handoff and stale return cases passed')
}
race().catch(e=>{console.error(e);process.exitCode=1})
