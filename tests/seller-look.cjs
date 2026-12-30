const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 try {
 const p=await b.newPage()
 p.setDefaultTimeout(4000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 for(const width of [320,390,768,1366]){
  await p.setViewportSize({width,height:900})
  for(const route of ['','in','quotes','studio','quotes/?market=in','studio/?market=in','pricing','in/pricing','sale-planner','seller-ai','pro',...['break-even','cod-profit','discount','reorder','roas','selling-price','wholesale'].map(s=>'tools/'+s)]){
    await p.goto('http://127.0.0.1:8217/'+route)
    await p.evaluate(()=>document.fonts.ready)
    if(route===""||route==="in"){
      assert(await p.evaluate(()=>document.querySelector("#shop>.counterBar").getBoundingClientRect().bottom<=document.querySelector(".introShop").getBoundingClientRect().top), "controls overlap "+width)
    }
    if(route==='in'){
      for(const selector of ['.orderStory','section#tools']){
        const inset=await p.locator(selector).evaluate(el=>{
          const rect=el.getBoundingClientRect()
          const first=el.firstElementChild.getBoundingClientRect()
          const last=el.lastElementChild.getBoundingClientRect()
          return Math.min(first.left-rect.left,rect.right-last.right)
        })
        assert(inset>=19,selector+' missing card padding at '+width)
      }
      assert.equal(await p.locator('.toolShelf a').count(),8)
    }
    const help=p.locator('details.coach')
    assert.equal(await help.count(),1,route)
    if(process.env.SHOTS&&['','in','quotes','tools/roas','pro','studio'].includes(route))await p.screenshot({path:'/tmp/eq'+route.replace('/','-')+width+'.png'})
    if(await p.locator('#portrait,.introShop img').count()){
      const img=p.locator('#portrait,.introShop img')
      assert.equal(await img.getAttribute('src'),'/look/'+(route==='in'||route.includes('market=in')?'in':'us')+'.webp')
      assert(await img.evaluate(el=>el.naturalWidth>0))
    }
    await help.locator('summary').click()
    assert(await help.locator('p').first().isVisible())
    const overflow=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    if(overflow>1)errors.push([width,route,overflow])
    await help.locator('summary').click()
  }
  console.log('checked',width,errors)
 }
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
