// Only the transport and exit remain interactive when the CPU owns the desk.
const performance18=live||['practice','tour','marathon','free'].includes(kind)
let simulated=false,driving=false,frozen=false,done14=false,selected18=false
const pilot=document.createElement('button')
pilot.id='pilot';pilot.hidden=true;document.body.append(pilot)
pilot.textContent='Pause'
pilot.onclick=()=>{
 frozen=!frozen;pilot.textContent=frozen?'Resume':'Pause'
 document.body.classList.toggle('frozen14',frozen);interruptAudio()
}
window.simHold14=()=>frozen
function owner18(cpu){
 simulated=driving=cpu
 for(const el of document.querySelectorAll('main,footer,#sheet,#tray14,header,#courseFoot'))el.inert=cpu
 document.body.classList.toggle('cpu18',cpu)
}
for(const type of ['pointerdown','pointermove','pointerup','touchstart','click','keydown','wheel','input','change']){
 document.addEventListener(type,e=>{
  if(!e.isTrusted||!driving||e.target.closest?.('#pause,#pilot,#sheet[data-briefing] button'))return
  e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()
 },{capture:true,passive:false})
}
function action14(container,label,fn){
 const el=document.createElement('button');el.textContent=label;el.onclick=fn;container.append(el);return el
}
const restart14=()=>{done14=true;ctx.close();parent.reboot14()}
function flash14(el){
 el.animate([{boxShadow:'0 0 0 3px #d2ff6c inset',filter:'brightness(2)'},{filter:'none'}],{duration:420})
 el.click()
}
const hit14=(i,n)=>flash14(button(i,n))
function slide14(input,v){input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}))}
const fade14=x=>slide14(xf,x)
function turn14(i,k,v){
 const eq=k==='BASS'
 if(eq!==$('#eq').classList.contains('on'))flash14($(eq?'#eq':'#page'))
 document.querySelector('[aria-label="'+k+' '+'AB'[i]+'"]').setValue(v)
}

const ramp18=(beat,start,end)=>{const u=Math.max(0,Math.min(1,(beat-start)/(end-start)));return u*u*(3-2*u)}
const slider18=i=>document.querySelectorAll('section input')[i]
function knob18(i,k,v){
 const target=Math.round(v)
 if(values[i][k==='VOL'?0:4]!==target)turn14(i,k,target)
}
function end18(label){
 done14=true;pilot.hidden=true;blocked=true;ctx.suspend()
 owner18(false)
 sheet(label,[['Play again',restart14],['Leave',pauseButton.onclick]])
}
