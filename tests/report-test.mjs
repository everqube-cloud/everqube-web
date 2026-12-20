import assert from 'node:assert/strict';
import {createHmac,randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {onRequest} from '../functions/api/report-test.js';
const file=f=>readFileSync('site/'+f,'utf8');
const report=vm.runInNewContext(file('sale-planner/engine.js')+'\n'+file('report-test/report.js')+';TestReport',{TextEncoder});
const input={csv:file('sale-planner/sample.csv'),unit:'USD',rate:'18',discount:'20',margin:'15'};
const csv=report.serialize(report.create(input));
assert.equal(csv.replaceAll('"','').replaceAll('\r','').trim(),file('sale-planner/example-report.csv').trim());
assert.throws(()=>report.serialize(report.create({...input,csv:input.csv.replace('Soy','=Soy')})));
assert.equal(report.create({...input,csv:'sku,price,cost,fee_percent,minutes\n'+Array.from({length:1000},(_,i)=>i+',15,5,3,2').join('\n')}).length,1001);
const origin='https://report-test.everqube-web.pages.dev',secret=randomUUID(),env={ENABLE_REPORT_TEST:'yes',RAZORPAY_TEST_KEY_ID:'rzp_test_Test',RAZORPAY_TEST_KEY_SECRET:secret};
const post=async(data,opts=env,host=origin)=>onRequest({env:opts,request:new Request(host+'/api/report-test',{method:'POST',headers:{Origin:host,'Content-Type':'application/json'},body:JSON.stringify(data)})});
let stored,patch={},order='order_example',payment='pay_example',digest='a'.repeat(64);
globalThis.fetch=async(url,opt)=>{
 if(url.endsWith('/orders')){
  stored=JSON.parse(opt.body);assert.equal(stored.amount,900);assert.equal(stored.currency,'USD');
  return Response.json({...stored,id:order,status:'created'})
 }
 if(url.endsWith('/orders/'+order))return Response.json({...stored,id:order,status:'paid'});
 assert(url.endsWith('/payments/'+payment));
 return Response.json({id:payment,order_id:order,amount:900,currency:'USD',amount_refunded:0,status:'captured',captured:true,...patch})
};
const start={action:'start',digest};
assert.equal((await post(start,env,'https://everqube.com')).status,404);
assert.equal((await post(start,{...env,RAZORPAY_TEST_KEY_ID:'rzp_live_test'})).status,404);
assert.equal((await post(start,{})).status,404);
assert.equal((await post(start)).status,200);
const check={action:'verify',order,payment,digest,signature:createHmac('sha256',secret).update(order+'|'+payment).digest('hex')};
assert.equal((await post({...check,signature:'b'.repeat(64)})).status,403);
assert.equal((await post({...check,digest:'c'.repeat(64)})).status,409);
for(patch of [{amount:901},{currency:'INR'},{order_id:'order_other'},{amount_refunded:1},{captured:false},{status:'authorized'}])assert.equal((await post(check)).status,409);
patch={};assert.deepEqual(await (await post(check)).json(),{ok:true,digest});
console.log('Report sandbox passed fixture CSV, 1000 items, disabled/live gates, fake signature, wrong report, payment mismatch, refund and capture cases');
// Exercise the actual browser handler through the server using the fake gateway above.
const nodes=Object.fromEntries(['pay','retry','source','unit','margin','rate','discount','status','save','print','rows','fields','result'].map(k=>[k,{hidden:true,value:k==='source'?input.csv:input[k],children:[],append(x){this.children.push(x)},scrollIntoView(){}}]));
const document={getElementById:k=>nodes[k],createElement:()=>({children:[],append(x){this.children.push(x)}})};
const receipts=[];
class Razorpay{
 constructor(config){this.config=config}
 open(){receipts.push(this.config)}
}
let download;
const ctx={document,window:{Razorpay},Blob,URL:{createObjectURL:b=>{download=b;return 'blob:local'}},crypto,TextEncoder,fetch:async(url,options)=>{
 assert.equal(url,'/api/report-test');
 if(!options?.method)return onRequest({request:new Request(origin+url),env});
 const payload=JSON.parse(options.body);
 assert(!options.body.includes('Canvas tote'));
 return post(payload)
}};
vm.runInNewContext(['sale-planner/engine.js','report-test/report.js','report-test/checkout.js'].map(file).join('\n'),ctx);
const until=async fn=>{for(let i=0;i<100;i++){if(fn())return;await new Promise(resolve=>setTimeout(resolve,5))}throw Error(nodes.status.textContent)};
await until(()=>nodes.pay.disabled===false);
await nodes.pay.onclick();receipts[0].modal.ondismiss();assert.equal(nodes.fields.disabled,false);
await nodes.pay.onclick();const options=receipts[1];assert.equal(options.amount,900);assert.equal(options.currency,'USD');
patch={captured:false};options.handler({razorpay_payment_id:payment,razorpay_signature:check.signature});
await until(()=>nodes.retry.hidden===false);assert(!download);assert(nodes.result.hidden);
patch={};await nodes.retry.onclick();assert.equal(await download.text(),csv);
assert.equal(nodes.rows.children.length,6);assert.equal(nodes.result.hidden,false);
assert.equal(receipts.length,2);
console.log('Simulated checkout UI through API and delivery passed cancellation, delayed capture, retry without a new charge, CSV contents and printable rows');
for(const [status,description,code] of [[401,'private','auth'],[400,'currency unavailable','currency'],[400,'payment rejected','rejected'],[429,'private','limit']]){
 globalThis.fetch=async()=>Response.json({error:{description}},{status});
 assert.deepEqual(await (await post(start)).json(),{ok:false,code});
}
