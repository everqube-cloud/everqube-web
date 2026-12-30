// Run against site/ served on localhost. No external requests or transaction APIs.
const {chromium}=require('playwright')
const {readdirSync}=require('node:fs')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME})
 try{
  const p=await b.newPage({serviceWorkers:'block'})
  const origin='http://127.0.0.1:8217'
  const errors=[]
  p.on('pageerror',e=>errors.push([p.url(),e.message]))
  await p.route('**/*',r=>{
   const u=new URL(r.request().url())
   if(u.origin!==origin||r.request().method()!=='GET')return r.abort()
   if(u.pathname.startsWith('/api/'))return r.fulfill({json:{ready:false}})
   return r.continue()
  })
  const pages=readdirSync('site',{recursive:true}).filter(f=>f.endsWith('index.html')).map(f=>'/'+f.slice(0,-10))
  const shared=['/quotes/','/studio/','/sale-planner/','/pro/','/seller-ai/','/contact/','/about/','/privacy/','/security/','/terms/','/account/',...pages.filter(path=>path.startsWith('/tools/'))]
  for(const width of [320,1280]){
   await p.setViewportSize({width,height:880})
   for(const route of [...pages,...shared.map(v=>v+'?market=in')]){
    const response=await p.goto(origin+route)
    assert(response.ok(),route)
    await p.evaluate(()=>document.fonts.ready)
    const data=await p.evaluate(()=>({
     overflow:document.documentElement.scrollWidth-innerWidth,
     prices:[...document.links].filter(a=>a.textContent.trim()==='Pricing'||a.textContent.trim()==='Compare passes').map(a=>a.pathname),
     images:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)
    }))
    if(data.overflow>1||data.images.length)errors.push([width,route,data.overflow,data.images])
    if(route.startsWith('/security/')){
      assert.equal(await p.locator('#prices a[href="/in/pricing/"]').count(),1)
      assert.equal(await p.locator('#prices a[href="/pricing/"]').count(),1)
      assert.equal(await p.locator('a[href="#prices"]').count(),3)
      assert.equal(await p.locator('script').count(),0)
    }else if(route.includes('market=in')||route==='/in/'||route==='/in/pricing/'){
      if(!data.prices.length||data.prices.some(v=>v!=='/in/pricing/'))errors.push([route,data.prices])
    }else if(data.prices.some(v=>v!=='/pricing/'))errors.push([route,data.prices])
   }
   console.log(width,pages.length,'pages and',shared.length,'India routes',JSON.stringify(errors))
  }
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
