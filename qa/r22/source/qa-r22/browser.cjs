// Optional reviewer probe. No network or asset downloads. Requires local Playwright and Chromium.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const html=process.argv[2]
const hash=crypto.createHash('sha256').update(fs.readFileSync(html)).digest('hex')
async function run(browser,w,h,portrait){
 const width=portrait?h:w,height=portrait?w:h
 const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true})
 try{
  const page=await context.newPage(),errors=[]
  page.setDefaultTimeout(8000)
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto(pathToFileURL(html).href)
  await page.locator('.devKey').tap()
  await page.getByRole('button',{name:'1 · Bedroom',exact:true}).tap()
  await page.locator('#pins .goal').waitFor()
  const c=await context.newCDPSession(page)
  function point(u,v){return portrait?{x:h-v,y:u,id:1}:{x:u,y:v,id:1}}
  async function send(kind,pts=[]){
   await c.send('Input.dispatchTouchEvent',{type:'touch'+kind,touchPoints:pts})
  }
  const a=point(w*.38,h*.72),b=point(w*.58,h*.72)
  const stick=page.locator('#stick')
  await send('Start',[a]);await send('Move',[b])
  await stick.waitFor({state:'visible'})
  await page.waitForFunction(()=>parseFloat(document.querySelector('#hero').style.left)>37.1)
  // Hold one native touch while activating the actual Menu button programmatically.
  await page.getByRole('button',{name:'Menu',exact:true}).evaluate(el=>el.click())
  await page.locator('#panel .full').waitFor()
  const held=await stick.isVisible()
  const left=()=>page.locator('#hero').evaluate(el=>el.style.left)
  const before=await left()
  await page.locator('#panel').getByRole('button',{name:'Back',exact:true}).evaluate(el=>el.click())
  await page.waitForTimeout(200)
  const resumed=await left()
  await send('End')
  await send('Start',[b]);await send('Move',[a])
  await stick.waitFor({state:'visible'})
  await send('Cancel')
  await stick.waitFor({state:'hidden'})
  const result={hash,width,height,held,before,resumed,errors}
  console.log(JSON.stringify(result))
  assert.equal(held,false);assert.equal(resumed,before);assert.deepEqual(errors,[])
 }finally{await context.close()}
}
async function main(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined})
 try{
  for(const [w,h] of [[844,390],[568,320]])for(const portrait of [false,true])await run(browser,w,h,portrait)
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
