// Optional native probe. Offline, fresh sandbox profile. No campaign saves required.
const {chromium}=require('playwright')
const {readFileSync}=require('node:fs')
const {createHash}=require('node:crypto')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const html=process.argv[2],hash=createHash('sha256').update(readFileSync(html)).digest('hex')
async function probe(browser,width,height){
 const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,offline:true})
 try{
  const p=await context.newPage(),errors=[]
  p.setDefaultTimeout(12000)
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(pathToFileURL(html).href)
  const tap=(scope,name)=>scope.getByRole('button',{name,exact:true}).tap()
  await p.locator('.devKey').tap()
  await tap(p.locator('#lab'),'Decks')
  await tap(p.locator('#lab'),'Play & cue')
  const f=p.frameLocator('iframe[name="lesson"]')
  const sim=f.getByRole('button',{name:'Simulated',exact:true})
  await sim.evaluate(el=>{
   const doc=el.ownerDocument,win=doc.defaultView
   const a=doc.querySelector('main section'),play=a.querySelectorAll('button')[1]
   const stats=win.route25={clicks:0,frames:0,start:null,end:null,blend:false}
   play.addEventListener('click',()=>stats.clicks++)
   function sample(t){
    const card=doc.querySelector('#sheet'),title=card.querySelector('strong')?.textContent
    if(!card.hidden&&title==='Why match speed?'&&stats.end===null)stats.end=t
    if(!card.hidden&&title==='Pass the sound across')stats.blend=true
    if(card.hidden&&doc.querySelector('#coach').textContent.includes('white line')){
     stats.frames++;stats.start??=t
    }
    requestAnimationFrame(sample)
   }
   requestAnimationFrame(sample)
  })
  await sim.tap()
  await f.getByText('Why match speed?',{exact:true}).waitFor({timeout:18000})
  await f.getByText('Pass the sound across',{exact:true}).waitFor()
  const data=await f.locator('body').evaluate(el=>el.ownerDocument.defaultView.route25)
  console.log(JSON.stringify({hash,width,height,data,errors}))
  assert.equal(data.clicks,2)
  assert.ok(data.frames>=8&&data.start!==null&&data.end-data.start>1200)
  await p.locator('iframe[name="lesson"]').waitFor({state:'detached',timeout:16000})
  assert.deepEqual(errors,[])
 }finally{await context.close()}
}
async function main(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined})
 try{for(const [w,h] of [[568,320],[844,390]])await probe(browser,w,h)}
 finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1})
