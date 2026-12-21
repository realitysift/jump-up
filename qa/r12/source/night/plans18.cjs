// Test the shipped phrase planner over every ordered pair and subset.
const fs=require("node:fs"),assert=require("node:assert/strict")
const src=fs.readFileSync("night/controller18.js","utf8")
const run=Function('kind','config','indices','pool','parent',src.slice(src.indexOf('const timed18'),src.indexOf('const current18'))+
 'expanded18=kind!=="live";program18();return [plan18,until18]')
const tracks=['09','13'].flatMap(id=>JSON.parse(fs.readFileSync('night/music/suno'+id+'.json')))
let count=0
for(let a=0;a<6;a++)for(let b=0;b<6;b++){
 if(a===b)continue
 for(let mask=0;mask<64;mask++){
  if(mask&(1<<a|1<<b))continue
  const pool=[a,b,...tracks.map((_,i)=>i).filter(i=>mask>>i&1)]
  for(const mode of ['live','tour','marathon']){
   const [moves,duration]=run(mode,{duration:600},[a,b],pool,{meta14:i=>tracks[i]})
   const seen=new Set([a])
   let prev=0
   for(const m of moves){
    assert(m.at-prev>=32);prev=m.at
    assert(m.at*60/174<duration)
    assert(m.source!==m.track&&pool.includes(m.track))
    assert(m.into%32===0&&m.out%32===0)
    assert(m.into>=32&&m.into<tracks[m.track].loopBeats)
    assert(m.out<=tracks[m.source].loopBeats)
    seen.add(m.track)
   }
   assert.equal(moves[1].track,a)
   if(mode!=='live')assert.equal(seen.size,pool.length)
   if(mode==='marathon')assert.equal(duration,600)
   count++
  }
 }
}
console.log(count,'valid schedules. Structural checks only.')
