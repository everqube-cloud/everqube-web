const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('fs')
eval(fs.readFileSync('site/prepare/bank.js','utf8')+`;a.equal(catalog.length,18);let total=0; for(let [k] of catalog){a.equal(bank[k].length,3);for(let pack of bank[k]){a.equal(pack[0].length,2);a.equal(pack.length,4);for(let row of pack.slice(1)){a.equal(row.length,5);a.equal(new Set(row.slice(1,4)).size,3);total++}}}a.equal(total,162)`)
;(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME||undefined});try{
const p=await b.newPage();p.setDefaultTimeout(2600);const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)})
await p.clock.install()
const url='http://127.0.0.1:8214/prepare/',click=s=>p.locator(s).first().click(),goto=async s=>{await p.goto(url+'#'+s);await p.waitForFunction(s=>location.hash==='#'+s,s)}
await p.goto(url);await p.waitForSelector('.tile')
for(const width of [360,1280]){
 await p.setViewportSize({width,height:900});await goto('home');await p.waitForSelector('#cards')
 await p.screenshot({path:require('node:os').tmpdir()+'/eqprep-'+width+'.png'});a.equal(await p.locator('#cards .tile').count(),18)
 const fit=async()=>a(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),p.url())
 await fit();await p.fill('#search','selenium');a.equal(await p.locator('#cards .tile').count(),1);await p.fill('#search','');await p.selectOption('#level','2')
 await click('[href="#topic/java"]');await click('#quiz');await fit()
 for(let i=0;i<3;i++){await click('[data-opt="1"]');await click('#next')}
 await click('#submit');a.match(await p.innerText('h1'),/3 \/ 3/);await click('#study');await p.waitForSelector('#print');await fit()
 await p.selectOption('#topic','ts');await p.selectOption('#level','1');await click('#quiz');await click('[data-opt="2"]');await click('#next');await click('#next');await click('#next');await click('#submit');a.equal(await p.locator('.fail').count(),3)
 await click('#study');await p.waitForSelector('select#topic')
 await click('a[href="#mock"]');await click('[data-role="1"]');await fit();await p.clock.fastForward(721000);await p.waitForSelector('#again');a.match(await p.innerText('h1'),/0 \/ 12/);await fit()
 await goto('topic/sql');await click('a[href="#oral"]');await p.fill('#answer','<b>test</b>');await click('summary');await fit()
 await click('nav a[href="#resume"]');await p.waitForSelector('#sheet');await fit();let inputs=p.locator('form input');await inputs.nth(0).fill('Sam Example');await inputs.nth(2).fill('sam@example.org');await p.locator('form textarea').first().fill('<test> example');a.equal(await p.locator('#sheet test').count(),0)
 for(const theme of ['grad','engineer','lead','classic']){
  await click('[data-design]:has(.'+theme+')');a.equal(await p.getAttribute('#sheet','data-layout'),theme);a.match(await p.innerText('#sheet'),/Sam Example/);await fit()
 }
 await p.fill('#projects input:first-of-type >> nth=0','First')
 await click('#add');await p.locator('fieldset').last().locator('input').first().fill('<img src=x>')
 await click('[data-up]:enabled');a.equal(await p.innerText('#pr0 h4'),'<img src=x>');a.equal(await p.locator('#sheet img').count(),0);await fit()
 p.once('dialog',d=>d.accept());await click('[data-remove]');a.equal(await p.innerText('#pr0 h4'),'First')
 await click('#print');await p.waitForSelector('#paidMessage.fail')
 await p.pdf({path:require('node:os').tmpdir()+'/eqprep-resume.pdf',format:'A4'});await p.reload();a.equal(await p.locator('form input').first().inputValue(),'');await goto('english');await click('#long');await fit();await click('[data-say]');await p.fill('#practice','I reduced queue time by ten seconds.');await click('#done')
 await goto('home');await p.reload();await p.waitForSelector('.daily');a.match(await p.innerText('.daily'),/3\/3 complete/i)
 await click('a[href="#daily/read"]');await click('#long');await p.waitForSelector('.paper');await fit();await click('#brief');await click('#print');await p.waitForSelector('#paidMessage.fail')
 await goto('premium');await click('#openCase');await p.waitForSelector('#paidMessage.fail');await fit()
 await goto('guide/dsa');await p.waitForSelector('#guideTopic')
 for(const key of await p.locator('#guideTopic option').evaluateAll(opts=>opts.map(o=>o.value))){
  await goto('guide/'+key);await p.waitForFunction(key=>document.querySelector('#guideTopic').value===key,key)
  a(await p.locator('a[href^="https://www.youtube.com/watch"]').count()>=1)
  for(let lang=0;lang<4;lang++){
   await p.selectOption('#language',String(lang));a((await p.textContent('#spokenGuide')).length>20);await fit()
  }
  if(['salesforce','dsa'].includes(key)){
   await p.selectOption('#language','1')
   for(let level=0;level<3;level++){
    await p.selectOption('#level',String(level));for(let i=0;i<3;i++)await click('#step')
    a.equal(await p.innerText('#step'),'Restart')
   }
   await p.screenshot({path:'/tmp/'+key+width+'.png'})
  }
 }
 console.log('passed',width)
}
a.deepEqual(errs,[])
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
