const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync('site/'+f,'utf8');
for(const [k,expected] of [['us',['US$20.67','13.87%','US$1.78']],['uk',['£28.00','6.66%','£1.95']],['ca',['CA$30.00','25.00%','CA$7.80']]]){
 const html=read('guides/'+k+'/index.html');
 const inputs=Object.fromEntries([...html.matchAll(/input name="(.*?)" [^>]*value="(.*?)"/g)].map(m=>[m[1],{value:m[2]}]));
 const form={dataset:{symbol:html.match(/data-symbol="(.*?)"/)[1]},elements:{namedItem:k=>inputs[k]}};
 const node=()=>({rows:[],append(...a){this.rows.push(...a)},replaceChildren(){this.rows=[]}});
 const out=node(),document={getElementById:id=>id==='estimate'?form:out,createElement:node};
 vm.runInNewContext(read('sale-planner/engine.js')+'\n'+read('guides/calculate.js'),{document,TextEncoder});
 assert.deepEqual(out.rows.slice(2).map(r=>r.rows[1].textContent),expected);
 inputs.cost.value='-1';form.oninput();assert.equal(out.rows.length,0);assert(out.textContent.includes('non-negative'))
}
for(const privacy of [true,false]){
 const calls=[],listeners={},box={addEventListener:(n,f)=>listeners[n]=f};
 const links=Array.from({length:5},(_,i)=>({
  href:i===4?'/pricing/':'/pro/?currency='+(i<2?'INR':'USD')+'&days='+(i%2?90:30),
  getAttribute(){return this.href},addEventListener:(name,f)=>listeners['offer'+i]=f
 }));
 const document={querySelectorAll:s=>{assert(s.includes('#proNotify')&&s.includes('a[href^="/pro/?currency="]'));return links},getElementById:k=>({source:{value:'Private',defaultValue:'example'},report:{hidden:false},compose:box,topic:{value:'Sale Planner availability'},note:{value:'Private'}})[k]};
 vm.runInNewContext(read('signals/count.js'),{location:{origin:'https://everqube.com'},navigator:{globalPrivacyControl:privacy},document,MutationObserver:class{constructor(f){listeners.compute=f}observe(){}},fetch:(path,opt)=>{assert.equal(opt.credentials,'omit');assert.equal(opt.referrerPolicy,'no-referrer');assert(!opt.body);calls.push(path);return Promise.resolve()}});
 if(!privacy){
  for(let i=0;i<5;i++)assert.equal(typeof listeners['offer'+i],'function');
  listeners.offer4();assert.deepEqual(calls,[]);
  links[4].href='/pro/?currency=USD&days=30';listeners.offer4();
  assert.deepEqual(calls,['/signals/interest.txt']);
 }
 for(const f of Object.values(listeners)){f();f()}
 assert.deepEqual(calls,privacy?[]:['/signals/interest.txt','/signals/custom.txt','/signals/draft.txt']);
 calls.forEach(path=>assert.equal(read(path.slice(1)).trim(),'ok'))
}
console.log('US, UK and Canadian rendered results, invalidation, fixed event paths, deduplication and privacy passed');
for(const [market,currency] of [['ca','CAD'],['uk','GBP'],['us','USD'],['unknown','USD']]){
 const data={unit:'USD',rate:'18',margin:'15',discount:'20',source:read('sale-planner/sample.csv')};
 const els={};
 const node=()=>({append(){},replaceChildren(){}});
 const document={createElement:node,getElementById:k=>els[k]??={...node(),value:data[k],defaultValue:data[k]}};
 vm.runInNewContext(read('sale-planner/engine.js')+'\n'+read('sale-planner/planner.js'),{document,TextEncoder,URLSearchParams,location:{search:'?market='+market}});
 assert.equal(els.unit.value,currency);
 assert(els.title.textContent.startsWith(currency));
 els.report.focus=()=>{};

 assert(els.proInvite.hidden);
 if(market==='ca'){
  assert(read('guides/ca/index.html').includes('href="/sale-planner/?market=ca"'));
  assert.equal(els.template.href,'./prints-ca.csv');
  const csv=read('sale-planner/prints-ca.csv').trim();
  assert.equal(els.source.value,csv);
  assert.equal(els.count.textContent,'1 / 3');
  assert.equal(els.total.textContent,'17.40');
  els.discount.value='10';els.run.onclick();
  assert.equal(els.count.textContent,'3 / 3');
  els.reset.onclick();
  assert.equal(els.total.textContent,'17.40');
  assert.equal(els.source.value,csv);
 }
 els.source.value=data.source.replace('Soy candle','Private SKU');
 for(const unit of ['USD','INR','GBP','ZAR','CAD','EUR']){
  els.unit.value=unit;
  els.run.onclick();
  assert(!els.report.hidden && !els.proInvite.hidden);
  assert.equal(els.proNotify.href,'/pro/?currency='+(unit==='INR'?'INR':'USD')+'&days=30');
  assert(els.proPrice.textContent.includes(unit==='INR'?'₹199':'US$3.99'));
  assert(els.proHeadline.textContent.includes('5 products'));
 }
 els.source.value=els.source.value.trim().split('\n').slice(0,4).join('\n');
 els.run.onclick();
 assert(els.proInvite.hidden && !els.report.hidden);
 els.source.value='invalid';
 els.run.onclick();
 assert(els.report.hidden);
}
console.log('Regional requests, privacy, free previews and invalidation passed');
