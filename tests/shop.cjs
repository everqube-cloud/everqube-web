const {chromium}=require('playwright'),a=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME})
try{
const p=await browser.newPage(),errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(2500)
const fit=async()=>a(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
const fill=(id,n)=>p.fill('#'+id,n),click=s=>p.click(s)
const check=async t=>{a.match(await p.innerText('#bill'),t);await fit()}
for(const width of [320,390,1280]){
 await p.setViewportSize({width,height:920})
 await p.goto('http://127.0.0.1:8217/in/')
 await p.waitForSelector('#buy')
 await check(/₹100/)
 await p.screenshot({path:'/tmp/shop'+width+'.png'})
 await click('#reset');a.equal(await p.inputValue('#buy'),'');await click('#reset')
 await fill('buy','390');await click('#shop .entry summary');await fill('extra','30');await check(/Loss on this sale\s*₹20/)
 await fill('sell','420');await check(/break even/)
 await click('[data-mode="1"]');await check(/₹4,000/);await check(/₹270/)
 await fill('qty','1.5');await check(/whole items/)
 await fill('qty','0');await check(/whole items/)
 await fill('qty','3');await fill('extra','1');await check(/₹250.34/)
 await click('[data-mode="2"]');await check(/₹380/)
 await click('#swap');await fill('buy','३४०');await check(/₹420/)
 await p.selectOption('#unit','CAD');await check(/420/)
 await click('[data-mode="0"]');a.equal(await p.inputValue('#buy'),'390')
 await click('#clearShop');await check(/लागत/)
 await fill('buy','-2');await fill('sell','5');await check(/करोड़/)
 await fill('buy','1,25,000');await check(/घाटा/)
 await click('#reset');await check(/100/)
 await click('#swap');await p.selectOption('#unit','INR')
 await fill('sell','400.50');await check(/100.50/)
 await fill('sell','10000000');await check(/99,99,700/)
 console.log('passed',width)
}
a.deepEqual(errors,[])
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
