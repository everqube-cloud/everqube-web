// Local browser fixture. All requests intercepted, no network or real orders.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 for(const [width,days] of [[375,30],[1280,90],[375,90],[1280,30]]){
 const usd=width===375?days===90:days===30;
 const currency=usd?'USD':'INR',amount=usd?(days===30?399:900):(days===30?19900:49900);
 const page=await browser.newPage({viewport:{width,height:840},serviceWorkers:'block'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(3500);
 let verified=false,paidCode;
 await page.route('**/*',async route=>{
  const req=route.request(),{pathname,host}=new URL(req.url());
  if(host==='checkout.razorpay.com'&&pathname==='/v1/checkout.js')return route.fulfill({contentType:'application/javascript',body:'window.Razorpay=class {constructor(o){this.o=o}open(){this.o.handler({razorpay_order_id:this.o.order_id,razorpay_payment_id:"pay_demo",razorpay_signature:"mock"})}}'});
  if(host!=='everqube.com')return route.abort();
  if(pathname==='/api/planner'){
   if(req.method()==='GET')return route.fulfill({json:{ready:true,markets:[currency]}});
   const b=req.postDataJSON();
   if(b.action==='start'){
    assert.equal(b.plan,'planner-'+(usd?'us':'in')+days+'-v1');paidCode=b.code;
    return route.fulfill({json:{status:'checkout',amount,currency,key:'rzp_live_fixture',order:'order_demo'}})
   }
   if(b.action==='verify')verified=true;
   assert(verified&&paidCode===b.code);
   const res={status:'active',days,remaining:days,expires:1900000000};
   if(b.action==='export'){
    assert(!req.postData().includes('Candle'));assert.equal(b.input.rows.length,5);
    res.table=(await import('../server/pro-report.mjs')).render(b.input);res.remaining--;
   }
   return route.fulfill({json:res})
  }
  const file='site'+pathname+(pathname.endsWith('/')?'index.html':'');
  return fs.existsSync(file)?route.fulfill({path:file}):route.abort();
 });
 await page.goto('https://everqube.com/pricing/');
 await page.getByRole('link',{name:'Restore a pass',exact:true}).click();
 await page.waitForSelector('#new');
 const [download]=await Promise.all([page.waitForEvent('download'),page.click('#new')]);
 const code=fs.readFileSync(await download.path(),'utf8').trim();assert.equal(code.length,64);
 await page.fill('#proofCode','bad');assert(await page.isHidden('#offers'));
 await page.fill('#proofCode',code);assert(await page.isHidden(usd?'#short':'#usd30'));
 await page.click(usd?'#usd'+days:days===30?'#short':'#long');
 await page.waitForSelector('#work');await page.click('#export');await page.waitForSelector('#save');
 const [out]=await Promise.all([page.waitForEvent('download'),page.click('#save')]);
 assert(fs.readFileSync(await out.path(),'utf8').includes('Candle'));
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.fill('#shop','Example');
 await page.fill('#code','');assert(await page.isHidden('#work'));assert.equal(await page.inputValue('#source'),'');assert.equal(await page.inputValue('#shop'),'');
 await page.reload();await page.waitForSelector('#new');await page.fill('#code',code);await page.click('#restore');await page.waitForSelector('#work');
 assert.deepEqual(errors,[]);console.log('PASS',width,currency,days,'recovery, payment simulation, export, SKU isolation');await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
