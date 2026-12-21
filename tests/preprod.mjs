import {DatabaseSync} from 'node:sqlite';
import {createHash,createHmac} from 'node:crypto';
import assert from 'node:assert/strict';
import {run} from '../server/preprod.mjs';
const origin='https://everqube.com';
const env={RAZORPAY_LIVE_KEY_ID:'rzp_live_fixture',RAZORPAY_LIVE_KEY_SECRET:'private-mock-only',PLANNER_DISPUTE_SECRET:'fixture-only-000000000000000000000000'};
let sql,owner,cookie,order,p,disputed=false,seq=0;
Date.now=()=>Date.parse('2026-12-22T01:00:00Z');
function init(){
 sql=new DatabaseSync(':memory:');order=p=null;seq=0;
 env.PLANNER_DB={prepare:q=>({run:()=>sql.prepare(q).run(),bind:(...a)=>({run:()=>sql.prepare(q).run(...a),first:()=>sql.prepare(q).get(...a)})})}
}
const call=(action,more={},c=cookie,host=origin)=>run({env,request:new Request(host+'/preprod/session',{method:'POST',headers:{origin:host,cookie:c||'','Content-Type':'application/json'},body:JSON.stringify({action,...more})})},owner);
globalThis.fetch=async(url,options)=>{
 const path=url.split('/v1/')[1];
 if(path.startsWith('disputes?'))return Response.json(disputed?{entity:'collection',items:[{id:'disp_A',payment_id:p.id,status:'open'}],count:1,has_more:false}:{entity:'collection',has_more:false});
 if(path==='orders'){seq++;order={...JSON.parse(options.body),status:'created',id:'order_abc',amount_paid:0,amount_due:100};return Response.json(order)}
 if(path==='orders/order_abc')return Response.json(order);
 if(path==='orders/order_abc/payments')return Response.json({items:p?[p]:[]});
 if(path==='payments/pay_A')return Response.json(p);
 throw Error('Unexpected call')
};
const createHmacForTest=c=>createHash('sha256').update('eq-internal-v1:'+c.split('=')[1]).digest('hex');
const connect=await call('connect');cookie=connect.headers.get('set-cookie').split(';')[0];owner=createHmacForTest(cookie);
const check=async(a,s,extra)=>{const r=await call(a,extra);assert.equal(r.status,s);return r.json()};
function capture(){
 Object.assign(order,{amount_paid:100,amount_due:0,status:'paid'});
 p={order_id:order.id,id:'pay_A',amount:100,currency:'INR',captured:true,status:'captured',amount_refunded:0,created_at:Math.floor(Date.now()/1000)};
 return {payment:p.id,signature:createHmac('sha256',env.RAZORPAY_LIVE_KEY_SECRET).update(order.id+'|'+p.id).digest('hex')}
}
init();assert.equal((await call('start',{},'')).status,403);assert.equal((await call('start',{},cookie,'https://other.invalid')).status,403);
await check('start',400,{amount:1});assert.equal(seq,0);
const r=await check('start',200);assert.equal(r.amount,100);const receipt=capture();
await check('verify',403,{...receipt,signature:'a'.repeat(64)});
p.amount=19900;await check('restore',409);p.amount=100;
const good=await check('verify',200,receipt);assert.equal(good.table.length,4);assert.equal(good.status,'captured');
console.log('1. Capture, signature, amount, delivery and authorization passed');
init();await check('start',200);await check('restore',409);await check('start',200);assert.equal(seq,1);
console.log('2. Dismissal leaves access pending and reuses order');
p={order_id:order.id,status:'failed'};order.status='attempted';await check('start',200);assert.equal(seq,1);
const retry=capture();p.captured=false;await check('verify',409,retry);p.captured=true;await check('verify',200,retry);
console.log('3. Failed payment, retry and delayed capture passed');
assert.deepEqual(await check('verify',200,retry),await check('restore',200));await check('start',200);assert.equal(seq,1);
console.log('4. Repeated callback and lost callback recovery passed');
disputed=true;await check('restore',409);disputed=false;p.amount_refunded=100;p.status='refunded';await check('restore',409);await check('start',409);assert.equal(seq,1);
console.log('5. Dispute and refund hold without new order passed');
init();await Promise.all([call('start'),call('start')]);assert.equal(seq,1);
assert.deepEqual(sql.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(r=>r.name),['eq_pilot_v1']);
console.log('Parallel create lock and ledger separation passed');
