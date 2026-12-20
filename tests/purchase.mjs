import {onRequest} from '../functions/api/purchase.js';
import {createHmac,randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const host='https://everqube.com',order='order_example',pay='pay_example';
const env={APPROVED_OFFER:"margin-audit-v1-499",ENABLE_ORDER_EMAILS:"yes",ENABLE_PAID_DELIVERY:'yes',ENABLE_LIVE_CHECKOUT:'yes',RAZORPAY_LIVE_KEY_ID:'rzp_live_fixture',RAZORPAY_LIVE_KEY_SECRET:randomUUID(),RAZORPAY_LIVE_WEBHOOK_SECRET:randomUUID(),PURCHASE_SIGNING_SECRET:randomUUID(),RESEND_API_KEY:'re_example',EVERQUBE_PRODUCTS:{get:async()=>process.argv[2]?readFileSync(process.argv[2]).toString('base64'):null}};
const mac=(s,m)=>createHmac('sha256',s).update(m).digest('hex');
let overrides={},stored,mailFail=false,cookie='',refunded=0,captured=true,created=Math.floor(Date.now()/1000);
const inbox=new Map();
globalThis.fetch=async(url,opts)=>{
 if(url==='https://api.razorpay.com/v1/orders'){
  stored=JSON.parse(opts.body);
  return Response.json({...stored,id:order,status:'created'});
 }
 if(url.endsWith('/orders/'+order))return Response.json({...stored,id:order,status:'paid'});
 if(url.endsWith('/payments/'+pay))return Response.json({id:pay,order_id:order,currency:'INR',amount:49900,status:'captured',captured,amount_refunded:refunded,created_at:created,...overrides});
 if(url==='https://api.resend.com/emails'){
  if(mailFail)return new Response(null,{status:503});
  const k=opts.headers['Idempotency-Key'];
  if(inbox.has(k))assert.equal(inbox.get(k),opts.body);
  inbox.set(k,opts.body);return Response.json({id:'fixture'});
 }
 throw Error('Unexpected service')
};
const run=(data,config=env,origin=host)=>onRequest({env:config,request:new Request(origin+'/api/purchase',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(data)})});
const start={action:'order',email:'buyer@example.com',amount:1};
const status=async(config,origin=host)=>(await onRequest({request:new Request(origin+'/api/purchase'),env:config})).json();
assert.equal((await status(env)).selling,true);
assert.equal((await status(env,'https://review-web.everqube-web.pages.dev')).selling,false);
for(const key of ['APPROVED_OFFER','ENABLE_PAID_DELIVERY','ENABLE_LIVE_CHECKOUT','ENABLE_ORDER_EMAILS','RESEND_API_KEY','RAZORPAY_LIVE_WEBHOOK_SECRET','PURCHASE_SIGNING_SECRET','EVERQUBE_PRODUCTS']){
 assert.equal((await status({...env,[key]:undefined})).selling,false,key)
}
assert.equal((await run(start,{})).status,404);
assert.equal((await run(start,env,'https://razorpay-test.everqube-web.pages.dev')).status,404);
assert.equal((await run(start,{...env,RAZORPAY_LIVE_KEY_ID:'rzp_test_example'})).status,404);
assert.equal((await run({...start,email:'one@example.com,two@example.com'})).status,400);
assert.equal((await run(start,{...env,ENABLE_ORDER_EMAILS:'no'})).status,404);
assert.equal((await run(start,{...env,EVERQUBE_PRODUCTS:{get:async()=>'corrupt'}})).status,503);
if(!process.argv[2]){console.log('Closed-state checks passed. Provide the private release ZIP for the full mocked purchase test.');process.exit(0)}
assert.equal((await run({extra:'x'.repeat(2049)})).status,413);
assert.equal((await onRequest({env,request:new Request(host+'/api/purchase?webhook=1',{method:'POST',body:'x'.repeat(65537)})})).status,413);
for(const email of ['a..b@example.com','.a@example.com','a@bad..com','a@-host.com','a@host-.com','a'.repeat(65)+'@example.com'])assert.equal((await run({...start,email})).status,400,email);
const opened=await run(start);assert.equal(opened.status,200);assert.equal(stored.amount,49900);
const cb={action:'verify',razorpay_order_id:order,razorpay_payment_id:pay,razorpay_signature:mac(env.RAZORPAY_LIVE_KEY_SECRET,order+'|'+pay),email:'wrong@example.com'};
assert.equal((await run(cb)).status,403);
cookie=opened.headers.get('set-cookie').split(';')[0];
assert.equal((await run({...cb,razorpay_signature:'0'.repeat(64)})).status,403);
const body=JSON.stringify({event:'payment.captured',payload:{payment:{entity:{id:pay,order_id:order}}}});
const event=(raw=body)=>onRequest({env,request:new Request(host+'/api/purchase?webhook=1',{method:'POST',headers:{'X-Razorpay-Signature':mac(env.RAZORPAY_LIVE_WEBHOOK_SECRET,body)},body:raw})});
assert.equal((await event(body+' ')).status,403);
captured=false;assert.equal((await event()).status,503);captured=true;
stored.notes.recipient='other@example.com';assert.equal((await run(cb)).status,403);stored.notes.recipient=start.email;
for(const fields of [{order_id:'order_other'},{id:'pay_other'},{amount:49899},{currency:'USD'},{refund_status:'partial'},{created_at:created+600},{created_at:created-173000}]){
 overrides=fields;
 assert.equal((await run(cb)).status,403,JSON.stringify(fields));
}
overrides={};
assert.equal(inbox.size,0);
mailFail=true;const result=await (await run(cb)).json();assert(result.token);assert.equal(result.accepted,false);
assert.equal((await event()).status,503);
mailFail=false;cookie='';assert.equal((await event()).status,200);assert.equal(inbox.size,1);
assert.equal((await event()).status,200);assert.equal(inbox.size,1);
cookie=opened.headers.get('set-cookie').split(';')[0];
assert.equal((await (await run(cb)).json()).accepted,true);
assert.equal(inbox.size,1);
const email=JSON.parse([...inbox.values()][0]);assert.deepEqual(email.to,[start.email]);assert(email.text.includes('#'+result.token));
const dl={action:'download',token:result.token};
assert.equal((await run({...dl,token:dl.token+'x'})).status,403);
if(process.argv[2])assert.deepEqual(Buffer.from(await (await run(dl)).arrayBuffer()),readFileSync(process.argv[2]));
refunded=1;assert.equal((await run(dl)).status,403);refunded=0;
const clock=Date.now;Date.now=()=>clock()+173000000;assert.equal((await run(dl)).status,403);Date.now=clock;
console.log('Mocked checkout, signed webhook, retry, email recipient, delivery and refund checks passed');
