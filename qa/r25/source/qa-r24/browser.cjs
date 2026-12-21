// Optional read-only Playwright probe. Use only an installed Chromium and a disposable profile.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {createHash}=require('node:crypto')
const {readFileSync}=require('node:fs')
const html=process.argv[2]
const hash=createHash('sha256').update(readFileSync(html)).digest('hex')
const baseline=process.argv.includes('--baseline')
if(baseline)assert.equal(hash,'797fea2ff2575e9c39d5633aec554f9fe0d6ff858f50386cd26d7c8206cefced')
async function probe(browser,width,height){
 const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,offline:true})
 try{
  const page=await context.newPage(),errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.setDefaultTimeout(12000)
  await page.goto(pathToFileURL(html).href)
  await page.locator('.devKey').tap()
  const tap=(root,name)=>root.getByRole('button',{name,exact:true}).tap()
  await tap(page.locator('#lab'),'Decks')
  await tap(page.locator('#lab'),'Play & cue')
  const f=page.frameLocator('iframe[name="lesson"]')
  await tap(f,'Player controlled')
  await tap(f,'Try it')
  const a=f.locator('main section').first(),b=f.locator('main section').last()
  const lit=(deck,name)=>deck.locator('button.lit').filter({hasText:new RegExp('^'+name+'$')})
  await lit(a,'PLAY').tap()
  await lit(a,'CUE').tap()
  await lit(a,'PLAY').waitFor()
  await a.evaluate(el=>{
   const view=el.ownerDocument,win=view.defaultView
   const coach=view.querySelector('#coach'),card=view.querySelector('#sheet')
   const wheel=el.querySelector('.wheel'),bar=view.querySelector('#timeline i')
   const canvas=el.querySelector('canvas').getContext('2d')
   const info={frames:0,peaks:new Set(),rotations:new Set(),states:new Set(),arrow:false,elapsed:0}
   win.sample24=info
   el.querySelector('button.lit').addEventListener('click',()=>{
    const start=performance.now()
    function check(){
     info.elapsed=performance.now()-start
     if(!card.hidden||info.elapsed>8500)return
     if(coach.textContent.includes('white line')){
      info.frames++;info.rotations.add(wheel.style.transform);info.states.add(bar.style.transform)
      if(info.frames%4===1){
       const row=canvas.getImageData(0,30,500,1).data
       let sample=0
       for(let j=0;j<row.length;j+=4)sample=(sample*31+row[j+1])|0
       info.peaks.add(sample)
      }
      if(!view.querySelector('#pointer').hidden)info.arrow=true
     }
     requestAnimationFrame(check)
    }
    requestAnimationFrame(check)
   },{once:true})
  })
  await lit(a,'PLAY').tap()
  await f.getByText('Why match speed?',{exact:true}).waitFor()
  const stats=await a.evaluate(el=>{
   const r=el.ownerDocument.defaultView.sample24
   return {...r,peaks:r.peaks.size,rotations:r.rotations.size,states:r.states.size}
  })
  await tap(f,'Try it')
  await lit(b,'SYNC').waitFor()
  console.log(JSON.stringify({hash,width,height,stats,errors}))
  assert.deepEqual(errors,[])
  if(baseline)assert.equal(stats.frames,0)
  else{
   assert.ok(stats.frames>=8&&stats.rotations>=8&&stats.states>=8&&stats.peaks>=2)
   assert.ok(stats.elapsed>=1200&&stats.elapsed<8500)
   assert.equal(stats.arrow,false)
  }
 }finally{await context.close()}
}
async function main(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined})
 try{for(const [w,h] of [[568,320],[844,390],[320,568],[390,844]])await probe(browser,w,h)}
 finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1})
