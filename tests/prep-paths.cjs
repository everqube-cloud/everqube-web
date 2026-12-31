const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try{
 const p=await browser.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(3500)
 const url='http://127.0.0.1:8214/prepare/'
 for(const width of [360,1280]){
  await p.setViewportSize({width,height:900})
  await p.goto(url)
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url())
  await fit()
  const tracks=await p.locator('.pathGrid a').evaluateAll(links=>links.map(l=>l.href))
  assert.equal(tracks.length,9)
  for(const track of tracks){
   await p.goto(track)
   await p.waitForSelector('#decisions')
   await fit()
   const answers=await p.evaluate(()=>{const a=paths.find(t=>location.hash.endsWith('/'+t[0]));return [a[10],a[14]]})
   for(let i=0;i<2;i++){
    const pick=n=>p.click('[data-option="'+n+'"]')
    await pick((answers[i]+1)%3)
    assert(await p.isHidden('#rehearse'))
    await pick(answers[i])
    if(!i)await p.click('#continuePath')
   }
   assert(await p.isVisible('#rehearse'))
   await fit()
  }
  await p.goto(url+'#home');await p.reload()
  await p.waitForSelector('.pathHero')
  assert.equal(await p.locator('progress').getAttribute('value'),'9')
  await p.goto(url+'#credentials');await p.waitForSelector('.box')
  assert.equal(await p.locator('main a[target="_blank"]').count(),9);await fit()
  await p.goto(url+'#home');p.once('dialog',d=>d.accept());await p.click('#clear')
  assert.equal(await p.locator('progress').getAttribute('value'),'0')
  console.log('Passed all paths',width)
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
