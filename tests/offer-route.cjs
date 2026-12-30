// Run from repo root. Intercept every request. Never initiate a payment.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--disable-gpu']});
 try{
 for(const width of [360,1280]){
 const p=await b.newPage({viewport:{width,height:800},serviceWorkers:'block'});
 p.setDefaultTimeout(3500);
 const events=[],errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',async r=>{
  const req=r.request(),u=new URL(req.url());
  if(u.origin!=='https://everqube.com'||req.method()!=='GET'){errors.push('Unexpected request');return r.abort()}
  if(u.pathname==='/api/planner')return r.fulfill({json:{ready:true,markets:['INR','USD']}});
  if(u.pathname.startsWith('/signals/')&&u.pathname.endsWith('.txt')){
   events.push(u.pathname);assert.equal(u.search,'');assert(!req.headers().referer);return r.fulfill({body:'ok'});
  }
  const path='site'+u.pathname+(u.pathname.endsWith('/')?'index.html':'');
  return fs.existsSync(path)?r.fulfill({path}):r.fulfill({status:404});
 });
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url()+' overflow '+width);
 const go=async path=>{events.length=0;await p.goto('https://everqube.com/'+path+'/');await fit()};
 const check=async(price)=>{
  await p.waitForSelector('#new');await fit();
  assert((await p.innerText('#billing')).includes(price),await p.innerText('#billing'));
  assert.equal(events.filter(x=>x==='/signals/interest.txt').length,1);
 };
 await go('guides/ca');
 await p.locator('a[href="/sale-planner/?market=ca"]').first().click();
 await p.waitForSelector('#report');await fit();assert.equal(await p.inputValue('#unit'),'CAD');
 if(fs.existsSync('site/sale-planner/prints-ca.csv')){
  assert.equal(await p.inputValue('#source'),fs.readFileSync('site/sale-planner/prints-ca.csv','utf8').trim());
  assert.equal(await p.innerText('#count'),'1 / 3');
 }
 await p.fill('#source',fs.readFileSync('site/sale-planner/sample.csv','utf8').replace('Soy candle','Test candle'));
 await p.click('#run');await p.waitForSelector('#proNotify');await fit();
 assert(await p.isVisible('#proInvite a[download]'));await p.click('#proNotify');await check('US$3.99');
 assert(events.includes('/signals/bulk.txt'));assert(events.includes('/signals/custom.txt'));
 for(const [currency,days,price] of [['INR',30,'₹199'],['INR',90,'₹499'],['USD',30,'US$3.99'],['USD',90,'US$9']]){
  await go(currency==='INR'?'in/pricing':'pricing');assert.equal(await p.locator('a[href^="/pro/?currency="]').count(),2);assert(!(await p.innerText('body')).includes(currency==='INR'?'US$':'₹'));await p.click('a[href="/pro/?currency='+currency+'&days='+days+'"]');await check(price);
 }
 assert.deepEqual(errors,[]);console.log(width,'Canadian guide, custom catalogue, four offers and interest signals passed');await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
