import {onRequest} from '../functions/api/razorpay-test.js';
import assert from 'node:assert/strict';
import {createHmac,randomUUID} from 'node:crypto';
const origin='https://razorpay-test.everqube-web.pages.dev',env={RAZORPAY_TEST_KEY_ID:'rzp_test_example',RAZORPAY_TEST_KEY_SECRET:randomUUID()};
let current='',patch={},calls=0,fail=false;
const run=(body,config=env,site=origin)=>onRequest({env:config,request:new Request(origin+'/api/razorpay-test',{method:body?'POST':'GET',headers:{'Content-Type':'application/json',Origin:site,Cookie:current},body:body?JSON.stringify(body):undefined})});
globalThis.fetch=async(url,opt)=>{
 calls++;
 if(fail)return new Response(null,{status:500});
 if(url.endsWith('/orders')){
 const data=JSON.parse(opt.body);assert.equal(data.amount,49900);assert.equal(data.currency,'INR');
 return Response.json({...data,id:'order_test',status:'created'})
 }
 assert.equal(url,'https://api.razorpay.com/v1/payments/pay_test');
 return Response.json({id:'pay_test',order_id:'order_test',amount:49900,currency:'INR',captured:true,status:'captured',amount_refunded:0,...patch})
};
const buy={action:'order',amount:1,currency:'USD'};
assert.equal((await run(buy,{})).status,503);
assert.equal((await run(buy,{...env,RAZORPAY_TEST_KEY_ID:'rzp_live_example'})).status,503);
assert.equal((await run(buy,env,'https://example.org')).status,403);
assert.equal(calls,0);
let a=await run(buy);
assert.equal(a.status,200);assert(!(await a.text()).includes(env.RAZORPAY_TEST_KEY_SECRET));
const good={action:'verify',razorpay_order_id:'order_test',razorpay_payment_id:'pay_test',razorpay_signature:createHmac('sha256',env.RAZORPAY_TEST_KEY_SECRET).update('order_test|pay_test').digest('hex')};
assert.equal((await run(good)).status,403);
current=a.headers.get('set-cookie').split(';')[0];
for(const change of [{razorpay_order_id:'order_other'},{razorpay_signature:'0'.repeat(64)},{razorpay_payment_id:'pay_bad'}])assert.equal((await run({...good,...change})).status,403);
assert.equal(calls,1);
for(patch of [{currency:'USD'},{amount:1},{order_id:'order_x'},{id:'pay_wrong'},{amount_refunded:49900},{refund_status:'partial'}])assert.equal((await run(good)).status,403);
patch={status:'authorized',captured:false};assert.equal((await run(good)).status,409);
patch={};fail=true;assert.equal((await run(good)).status,502);
fail=false;const ok=await run(good);assert.equal(ok.status,200);assert.match(await ok.text(),/TEST RECEIPT/);
const dl={action:'download'},grant=ok.headers.get('set-cookie');
assert.match(grant,/Max-Age=900; Secure; HttpOnly; SameSite=Strict; Path=\//);
const count=calls;
for(current of [current,'',grant.split(';')[0].replace('pay_test','pay_changed'),grant.split(';')[0]+'.bad']){
 assert.equal((await run(dl)).status,403);
}
assert.equal(calls,count);
current=grant.split(';')[0];
assert.equal((await run(good)).status,403);
const sample=await run(dl);
assert.equal(sample.status,200);
assert.match(sample.headers.get('cache-control'),/no-store/);
assert.match(sample.headers.get('content-disposition'),/sample-audit.csv/);
const rows=(await sample.text()).trim().split('\r\n').slice(1);
assert.equal(rows.length,3);
for(const line of rows){
 const [price,cost,fee,profit,margin,target,required]=line.split(',').slice(1).map(Number);
 assert.equal(price-cost-price*fee/100,profit);
 assert.equal(profit*100/price,margin);
 assert.equal(Math.ceil(cost*10000/(100-target-fee))/100,required);
}
for(patch of [{amount_refunded:1},{refund_status:'full'},{status:'failed'},{currency:'USD'},{amount:1},{order_id:'order_other'}])assert((await run(dl)).status>=400);
patch={};fail=true;assert.equal((await run(dl)).status,502);fail=false;
const clock=Date.now;Date.now=()=>clock()+901000;assert.equal((await run(dl)).status,403);Date.now=clock;
console.log('Checkout, delivery, tampering, refund, expiry and sample arithmetic checks passed');
