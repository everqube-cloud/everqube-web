const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME})
 try{
 const page=await browser.newPage(),errors=[],set=new Set()
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(3500)
 const url='http://127.0.0.1:8214/prepare/#oral/salesforce/1'
 await page.goto(url)
 await page.waitForSelector('#answer')
 assert.match(await page.innerText('#probe'),/60,000/)
 for(const width of [360,1280]){
  await page.setViewportSize({width,height:900})
  const keys=await page.locator('#topic option').evaluateAll(os=>os.map(o=>o.value))
  for(const key of keys){
   await page.selectOption('#topic',key)
   for(let i=0;i<3;i++){
    await page.selectOption('#level',String(i))
    assert(await page.isHidden('#challenge'))
    await page.click('summary:first-of-type >> nth=0')
    await page.click('#probeBtn')
    await page.fill('#reply','<b>test</b>')
    await page.click('#compare summary')
    set.add(await page.innerText('#probe'))
    for(const sel of ['#modelA','#modelB'])assert((await page.innerText(sel)).length>50)
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
  }
  await page.check('[data-review="1"]')
  assert.match(await page.innerText('#checkCount'),/1\/4/)
  await page.click('#advance')
  assert.equal(await page.inputValue('#level'),'0')
  assert.equal(await page.inputValue('#topic'),keys[0])
 }
 assert.equal(set.size,54)
 assert.deepEqual(errors,[])
 console.log('54 distinct follow-ups, 108 answer panels, both widths passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
