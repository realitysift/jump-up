// Optional read-only Playwright probe. Use only an installed Chromium and a disposable profile.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {createHash}=require('node:crypto')
const {readFileSync}=require('node:fs')
const html=process.argv[2]
const hash=createHash('sha256').update(readFileSync(html)).digest('hex')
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
  await tap(page.locator('#lab'),'Crossfade')
  const f=page.frameLocator('iframe[name="lesson"]')
  await tap(f,'Player controlled')
  await tap(f,'Try it')
  const coach=f.locator('#coach'),xf=f.locator('#xf')
  const waitFor=text=>coach.filter({hasText:text}).waitFor({state:'visible'})
  const move=value=>xf.evaluate((el,v)=>{
   el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))
  },value)
  await waitFor('Slide right to the middle')
  await move(50)
  await waitFor('beat 3 of 4')
  const signal=msg=>page.locator('iframe[name="lesson"]').evaluate((frame,m)=>frame.contentWindow.postMessage(m,'*'),msg)
  await signal('pause04')
  await page.waitForTimeout(500)
  assert.match(await coach.textContent(),/beat [34] of 4/)
  await signal('resume04')
  await waitFor('beat 1 of 4')
  await waitFor('beat 3 of 4')
  await f.locator('#pair').tap()
  await tap(f,'Back to decks')
  await waitFor('beat 1 of 4')
  await waitFor('beat 4 of 4')
  await waitFor('leave B playing')
  await move(100)
  await f.locator('#pair').filter({hasText:'Send clip'}).waitFor()
  assert.deepEqual(errors,[])
  console.log(JSON.stringify({hash,width,height,parent:true,help:true,send:true,errors}))
 }finally{await context.close()}
}
async function main(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined})
 try{for(const [w,h] of [[568,320],[844,390],[320,568],[390,844]])await probe(browser,w,h)}
 finally{await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1})
