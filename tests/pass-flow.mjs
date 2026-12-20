import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {onRequest} from '../functions/api/pass-test.js';
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync('server/pass-ledger.sql','utf8'));
const db={prepare:q=>({bind:(...a)=>({first:()=>sql.prepare(q).get(...a),run:()=>({meta:sql.prepare(q).run(...a)}),all:()=>sql.prepare(q).all(...a)})}),
 batch:([a,b])=>{sql.exec('BEGIN');try{a.run();return [{},{results:b.all()}]}finally{sql.exec('COMMIT')}}};
const env={ENABLE_REPORT_TEST:'yes',RAZORPAY_TEST_KEY_ID:'rzp_test_mock',RAZORPAY_TEST_KEY_SECRET:'only-for-local-fixtures',PLANNER_TEST_DB:db};
const origin='https://pass-test.everqube-web.pages.dev';
let order,payment,seq=0;
globalThis.fetch=async(url,options)=>{
 const path=url.split('/v1/')[1];
 if(path==='orders'){order={...JSON.parse(options.body),id:'order_'+(++seq),status:'created'};payment=null;return Response.json(order)}
 if(path==='orders/'+order.id)return Response.json(order);
 if(path==='orders/'+order.id+'/payments')return Response.json({items:payment?[payment]:[]});
 if(path==='payments/'+payment.id)return Response.json(payment);
 throw Error();
};
const call=(data,host=origin,vars=env)=>onRequest({env:vars,request:new Request(host+'/api/pass-test',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)})});
assert.equal((await call({},'https://everqube.com')).status,404);
assert.equal((await call({},origin,{...env,RAZORPAY_TEST_KEY_ID:'rzp_live_invalid'})).status,403);
assert.equal((await call({x:'x'.repeat(3000)})).status,400);
for(const term of [30,90]){
 const code=(term===30?'a':'b').repeat(64),plan='planner-in'+term+'-v1';
 const request={code,plan,action:'start'};
 const start=await (await call(request)).json();
 assert.equal(start.amount,term===30?19900:49900);
 assert.equal((await (await call(request)).json()).order,start.order);
 const restore={action:'restore',code};
 assert.equal((await call(restore)).status,409);
 payment={order_id:order.id,id:'pay_'+term,currency:'INR',amount:start.amount,status:'captured',captured:true,amount_refunded:0};
 order.status='paid';
 const verify={code,action:'verify',payment:payment.id,signature:'a'.repeat(64)};
 assert.equal((await call(verify)).status,403);
 verify.signature=createHmac('sha256',env.RAZORPAY_TEST_KEY_SECRET).update(order.id+'|'+payment.id).digest('hex');
 order.notes.product='margin-audit-v1';
 assert.equal((await call(verify)).status,409);order.notes.product=plan;
 const active=await (await call(term===30?verify:restore)).json();
 assert.equal(active.days,term);
 assert.deepEqual(await (await call(verify)).json(),active);
 assert.equal((await call({...restore,code:'c'.repeat(64)})).status,404);
 const exp={code,action:'export',digest:'d'.repeat(64)};
 for(let i=0;i<2;i++)assert.equal((await (await call(exp)).json()).remaining,term-1);
 payment.amount_refunded=payment.amount;
 assert.equal((await call(exp)).status,403);
 assert.equal((await call(restore)).status,404);
}
console.log('Simulated Razorpay and SQLite pass flow passed for both plans including recovery, payment isolation, repeat exports and refund');
