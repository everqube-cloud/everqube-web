import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {render} from '../server/pro-report.mjs';
const read=p=>readFileSync('site/'+p,'utf8');
const source=['sale-planner/engine.js','pro/report.js','sale-planner/compare.js','pro/pass.js'].map(read).join('\n');
const html=read('pro/index.html');
for(const currency of ['USD','INR'])for(const days of [30,90]){
 const usd=currency==='USD',amount=usd?(days===30?399:900):(days===30?19900:49900);
 let clock=0,interval,wrong=true;
 let answer,delay,release;
 let saved,verified=false,reload=false,download;
 const storage={getItem:()=>saved,setItem:(k,v)=>saved=v,removeItem:()=>saved=null};
 const load=async(search="",enabled=[currency])=>{
  const node=()=>({value:'',click(){return this.onclick?.()},removeAttribute(){},replaceChildren(){},append(){},querySelector(){return {}}});
  const els=Object.fromEntries([...html.matchAll(/id="([^"]+)"([^>]*)>/g)].map(([,key,tail])=>[key,{...node(),hidden:tail.includes('hidden')}]));
  for(const [,key,title] of html.matchAll(/<button id="(short|long|usd30|usd90)">([^<]+)/g))els[key].textContent=title;
  els.source.value=html.split('rows="8">')[1].split('</textarea>')[0];
  for(const [key,v] of Object.entries({unit:'INR',rate:'200',discount:'10',margin:'20'}))els[key].value=v;
  els.fields.reset=()=>{els.rate.value='200';els.unit.value='INR'};
  const context={crypto,TextEncoder,URLSearchParams,Date:class extends Date{static now(){return clock}},setInterval(fn){interval=fn},Blob,setTimeout(){},sessionStorage:storage,location:{search,reload(){reload=true}},window:{addEventListener(){}},URL:{createObjectURL(blob){download=blob;return 'local'},revokeObjectURL(){}},
   document:{getElementById:key=>els[key],createElement:node,head:{append(script){
    assert(!saved&&!els.proofCode.value&&!els.code.value&&!els.proofFile.value);
    context.window.Razorpay=class{constructor(o){this.o=o}open(){assert.equal(this.o.amount,amount);assert.equal(this.o.currency,currency);this.o.handler({razorpay_order_id:wrong?'order_other':'order_demo',razorpay_payment_id:'pay_demo',razorpay_signature:'mock'})}};script.onload();
   }}},
   fetch:async(url,opt)=>{
    assert.equal(url,'/api/planner');
    if(!opt.body)return Response.json({ready:true,markets:enabled});
    const b=JSON.parse(opt.body);
    assert.equal(code,b.code);
    if(b.action==='start')return Response.json({status:'checkout',amount,currency,key:'rzp_live_fixture',order:'order_demo'});
    if(b.action==='verify')verified=true;
    assert(verified);
    if(delay)await new Promise(resolve=>release=resolve);
    if(answer)return Response.json({status:answer},{status:409});
    assert(!opt.body.includes('Candle'));
    return Response.json({status:'active',days,expires:1890000000,remaining:days,table:b.action==='export'?render(b.input):undefined})
   }};
  await vm.runInNewContext(source,context);
  return els;
 };
 const query='?currency='+currency+'&days='+days;
 assert(read(currency==='INR'?'in/pricing/index.html':'pricing/index.html').includes('/pro/'+query.replace('&','&amp;')));
 const missing=await load(query,[]);
 assert(missing.plans.hidden);
 const choice=await load(query,['USD','INR']);
 const target=usd?'usd'+days:(days===30?'short':'long');
 assert.equal(choice.billing.textContent,'Your choice · '+choice[target].textContent+' · '+days+' exports');
 for(const button of ['short','long','usd30','usd90'])assert.equal(choice[button].hidden,button!==target);
 let ui=await load();
 assert.equal(ui.billing.textContent,usd?'International · US$3.99 for 30 days or US$9 for 90 days':'India · ₹199 for 30 days or ₹499 for 90 days');
 assert.equal(ui.short.hidden,usd);assert.equal(ui.long.hidden,usd);
 assert.equal(ui.usd30.hidden,!usd);assert.equal(ui.usd90.hidden,!usd);
 assert.equal(ui.usd30.hidden,!usd);assert.equal(ui.short.hidden,usd);
 ui.new.onclick();
 const code=(await download.text()).trim();
 assert.equal(code.length,64);
 ui.proofCode.value='bad';ui.proofCode.oninput();assert(ui.offers.hidden);
 if(days===30){ui.proofFile.files=[download];await ui.proofFile.onchange()}
 else{ui.proofCode.value=code;ui.proofCode.oninput()}
 assert(!ui.offers.hidden);
 await ui[usd?'usd'+days:days===30?'short':'long'].onclick();
 assert(!verified&&!reload&&!saved);
 wrong=false;ui=await load();
 ui.code.value=code;ui.proofCode.value=code;ui.proofCode.oninput();
 await ui[usd?'usd'+days:days===30?'short':'long'].onclick();
 assert(verified&&reload);
 ui=await load();assert(!ui.work.hidden&&!saved);
 await ui.export.onclick();assert(!ui.output.hidden);
 assert((await download.text()).includes('Candle'));
 ui.rate.value='97';ui.shop.value='Private';
 if(days===30){
  if(usd){answer='review';await ui.export.onclick();answer=null}
  else{ui.code.value='';ui.code.oninput()}
 }else{
  delay=true;
  const pending=ui.export.onclick();
  assert.equal(typeof release,'function');
  if(usd){clock=300000;interval()}else{ui.clear.onclick()}
  release();await pending;
 }
 assert.equal(ui.rate.value,'200');assert.equal(ui.shop.value,'');assert(ui.output.hidden);
 assert(ui.work.hidden&&!ui.source.value&&!ui.code.value);
 ui.clear.onclick();assert(!saved&&!ui.code.value&&!ui.source.value&&ui.work.hidden);
 console.log('Passed simulated Pro checkout, recovery and private CSV for',days,'days',currency)
}
