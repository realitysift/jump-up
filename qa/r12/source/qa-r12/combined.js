 // Two platters held while changing EQ. A mixer page switch must preserve platter control.
 function platter(i){
  const pad=element(),q=()=>pad,track={bpm:174,cue:0,offset:0,buffer:{duration:160}}
  const bpm=174,play=element()
  let time=0,pos=1,source={playbackRate:{value:1}},timer
  const setTimeout=fn=>(timer=fn),clearTimeout=()=>{timer=null}
  /*transport*/
  /*platter*/
  return {pad,rate:()=>source.playbackRate.value,pending:()=>!!timer}
 }
