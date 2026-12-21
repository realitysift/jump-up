// Diagnostic only. Require every sample frame in [start,end).
// These are quantum mean-square measurements, not listening judgements.
function coverage(blocks,rate,start,end,threshold=1e-7){
 const invalid=(reason,frame)=>({status:'UNVERIFIED',reason,frame})
 if(![rate,start,end].every(Number.isSafeInteger)||rate<=0||start<0||start>=end||
     !Number.isFinite(threshold)||threshold<0)return invalid('range',start)
 let next=start,prev=null,widest=0,quiet=0,peak=0,quanta=0,allZero=true
 for(const block of blocks){
  if(!block||block.length!==48)return invalid('packet',next)
  for(let i=0;i<48;i+=3){
   const t=block[i],n=block[i+1],power=block[i+2]
   if(!Number.isSafeInteger(t)||t<0||!Number.isSafeInteger(n)||n<=0||!Number.isSafeInteger(t+n))
    return invalid('clock',next)
   if(prev!==null&&prev!==t)return invalid('discontinuity',prev)
   prev=t+n
   if(prev<=start||t>=end)continue
   if(Math.max(start,t)!==next)return invalid('missing-start',next)
   if(!Number.isFinite(power)||power<0)return invalid('power',next)
   const len=Math.min(end,prev)-next
   if(power>0)allZero=false
   quiet=power<=threshold?quiet+len:0
   peak=Math.max(peak,quiet)
   widest=Math.max(widest,n)
   next+=len
   quanta++
  }
 }
 if(next!==end)return invalid('missing-end',next)
 // Allow one unresolved quantum at each edge of the longest run.
 // This is a guard band for block resolution, not a guarantee of continuous silence.
 const lo=Math.max(0,peak-2*widest),hi=Math.min(end-start,peak+2*widest)
 const status=lo>=2*rate?'ABOVE_OR_EQUAL':hi<2*rate?'BELOW':'AMBIGUOUS'
 return {status,quanta,allZero,quietMs:peak*1000/rate,lowMs:lo*1000/rate,highMs:hi*1000/rate}
}
if(typeof module!=='undefined')module.exports=coverage
