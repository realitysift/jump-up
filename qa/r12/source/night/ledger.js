// Index is seq. Clock stores active ms. Add spec.start for execution and scheduled context times.
// The immutable catalogue maps track indices. Ramp types and constants follow the schema in evaluator.js.
const r9Keys='load tempo nudge seek transportStart transportStop fader vol trim filter fx bass mid high lowResponse response meter suspend resume routeChange sync arm automationCancel meterPair'.split(' ')
class R9Ledger{
 constructor(spec){
  this.keys=r9Keys;this.spec=spec;this.count=0;this.overflow=false
  const N=32000
  this.clock=new Float64Array(N);this.when=new Float64Array(N);this.input=new Float64Array(N)
  this.gen=new Uint32Array(N);this.key=new Uint8Array(N);this.side=new Uint8Array(N);this.track=new Int8Array(N)
  this.from=new Float32Array(N);this.value=new Float32Array(N)
  this.bytes=39*N
 }
 add(t,i,k,from,to,g,when,input,id){
  const j=this.count
  if(j>=this.clock.length){this.overflow=true;return}
  this.count++
  this.clock[j]=t-this.spec.start;this.when[j]=when-this.spec.start;this.input[j]=input
  this.side[j]=i;this.key[j]=r9Keys.indexOf(k);this.from[j]=from;this.value[j]=to;this.gen[j]=g;this.track[j]=id??-1
 }
 dump(){
  return Array.from({length:this.count},(_,j)=>[this.clock[j],this.side[j],r9Keys[this.key[j]],this.from[j],this.value[j],this.gen[j],this.when[j],this.input[j],this.track[j]])
 }
}
