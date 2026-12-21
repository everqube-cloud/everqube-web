import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {render} from '../server/pro-report.mjs';
const read=p=>readFileSync('site/'+p,'utf8');
const source=['sale-planner/engine.js','pro/report.js','sale-planner/compare.js','pro/pass.js'].map(read).join('\n');
const html=read('pro/index.html');
for(const days of [30,90]){
 let saved,verified=false,reload=false,download;
 const storage={getItem:()=>saved,setItem:(k,v)=>saved=v,removeItem:()=>saved=null};
 const load=async()=>{
  const node=()=>({value:'',click(){return this.onclick?.()},removeAttribute(){},replaceChildren(){},append(){},querySelector(){return {}}});
  const els=Object.fromEntries([...html.matchAll(/id="([^"]+)"([^>]*)>/g)].map(([,key,tail])=>[key,{...node(),hidden:tail.includes('hidden')}]));
  els.source.value=html.split('rows="8">')[1].split('</textarea>')[0];
  for(const [key,v] of Object.entries({unit:'INR',rate:'200',discount:'10',margin:'20'}))els[key].value=v;
  const context={crypto,TextEncoder,URLSearchParams,Date,Blob,setTimeout(){},sessionStorage:storage,location:{search:'?days='+days,reload(){reload=true}},window:{addEventListener(){}},URL:{createObjectURL(blob){download=blob;return 'local'},revokeObjectURL(){}},
   document:{getElementById:key=>els[key],createElement:node,head:{append(script){
    assert(!saved&&!els.proofCode.value&&!els.code.value&&!els.proofFile.value);
    context.window.Razorpay=class{constructor(o){this.o=o}open(){assert.equal(this.o.amount,days===30?19900:49900);this.o.handler({razorpay_payment_id:'pay_demo',razorpay_signature:'mock'})}};script.onload();
   }}},
   fetch:async(url,opt)=>{
    assert.equal(url,'/api/planner');
    if(!opt.body)return Response.json({ready:true,markets:['INR']});
    const b=JSON.parse(opt.body);
    assert.equal(code,b.code);
    if(b.action==='start')return Response.json({status:'checkout',amount:days===30?19900:49900,currency:'INR',key:'rzp_live_fixture',order:'order_demo'});
    if(b.action==='verify')verified=true;
    assert(verified);
    assert(!opt.body.includes('Candle'));
    return Response.json({status:'active',days,expires:1890000000,remaining:days,table:b.action==='export'?render(b.input):undefined})
   }};
  await vm.runInNewContext(source,context);
  return els;
 };
 let ui=await load();
 assert(ui.usd30.hidden&&ui.usd90.hidden);
 ui.new.onclick();
 const code=(await download.text()).trim();
 assert.equal(code.length,64);
 ui.proofCode.value='bad';ui.proofCode.oninput();assert(ui.offers.hidden);
 if(days===30){ui.proofFile.files=[download];await ui.proofFile.onchange()}
 else{ui.proofCode.value=code;ui.proofCode.oninput()}
 assert(!ui.offers.hidden);
 await ui[days===30?'short':'long'].onclick();
 assert(verified&&reload);
 ui=await load();assert(!ui.work.hidden&&!saved);
 await ui.export.onclick();assert(!ui.output.hidden);
 assert((await download.text()).includes('Candle'));
 ui.clear.onclick();assert(!saved&&!ui.code.value&&!ui.source.value&&ui.work.hidden);
 console.log('Passed simulated Pro checkout, recovery and private CSV for',days,'days')
}
