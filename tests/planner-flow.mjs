import {onRequest as accounts} from '../functions/api/account.js';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
import {onRequest} from '../functions/api/planner.js';
import {handlePlanner} from '../server/planner-handler.mjs';
import {onRequest as hook} from '../functions/api/planner-dispute.js';
import {clearance} from '../server/disputes.mjs';
const fixture={'planner-in30-v1':'INR/19900/30','planner-in90-v1':'INR/49900/90','planner-us30-v1':'USD/399/30','planner-us90-v1':'USD/900/90'};
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync('server/pass-ledger.sql','utf8'));
sql.exec(readFileSync('server/seller-links.sql','utf8'));
const db={prepare:q=>({run:()=>sql.prepare(q).run(),first:()=>sql.prepare(q).get(),bind:(...a)=>({first:()=>sql.prepare(q).get(...a),run:()=>({meta:sql.prepare(q).run(...a)}),all:()=>sql.prepare(q).all(...a)})}),
 batch:([a,b])=>{sql.exec('BEGIN');try{a.run();return [{},{results:b.all()}]}finally{sql.exec('COMMIT')}}};
const env={PLANNER_DISPUTE_SECRET:'fixture-only-secret-for-unit-tests-000',PLANNER_SELL_INR:'approved-v1',PLANNER_SELL_USD:'approved-v1',RAZORPAY_LIVE_KEY_ID:'rzp_live_mock',RAZORPAY_LIVE_KEY_SECRET:'only-for-local-fixtures',PLANNER_DB:db};
const origin='https://everqube.com';
let order,payment,seq=0;
let disputes=[],outage=false;
const snapshot=(items,more=false)=>({entity:'collection',count:String(items.length),items,has_more:more});
const notify=(event='created',alter={},bad=false,vars=env)=>{
 const body=JSON.stringify({entity:'event',event:'payment.dispute.'+event,payload:{payment:{entity:payment},dispute:{entity:{id:'disp_A',payment_id:payment.id,...alter}}}});
 const sig=createHmac('sha256',env.PLANNER_DISPUTE_SECRET).update(body).digest('hex');
 return hook({env:vars,request:new Request(origin+'/api/planner-dispute',{method:'POST',headers:{'X-Razorpay-Signature':sig},body:bad?body+' ':body})});
};
const other={id:'disp_B',payment_id:'pay_other',status:'open'};
const empty={entity:'collection',has_more:false};
for(const response of [empty,snapshot([])]){
 assert.deepEqual(await clearance(async()=>response,10,null),{won:[]});
 assert.deepEqual(await clearance(async()=>response,10,'pay_me'),{won:[]});
}
await assert.rejects(clearance(async path=>path.endsWith('skip=0')?snapshot([other],true):empty,10,'pay_me'));
for(const bad of [null,{},{...empty,has_more:true},{...empty,has_more:'false'},{...empty,items:[]},{...empty,count:0},{...empty,error:{}},{...empty,entity:'unknown'},snapshot([],true),{...snapshot([]),count:1},snapshot([{}]),snapshot([other],true)]){
 await assert.rejects(clearance(async()=>bad,10,'pay_me'));
}
assert.deepEqual(await clearance(async path=>path.endsWith('skip=0')?snapshot([other],true):snapshot([{...other,id:'disp_C',payment_id:'pay_me'}]),10,'pay_me'),{hold:'disp_C'});
globalThis.fetch=async(url,options)=>{
 if(url.endsWith('/auth/v1/user')){
  const who=options.headers.Authorization.split(' ')[1];
  if(!['a','b'].includes(who))return Response.json({},{status:401});
  return Response.json({id:who.repeat(8)+'-0000-4000-8000-000000000099',email:'fixture@example.invalid',email_confirmed_at:'verified'});
 }
 const path=url.split('/v1/')[1];
 if(path.startsWith('disputes?')){
  assert.equal(options.method,'GET');
  if(outage)return new Response(null,{status:503});
  return Response.json(disputes.length?snapshot(disputes):empty);
 }
 if(path==='orders'){order={...JSON.parse(options.body),id:'order_'+(++seq),status:'created'};order.amount_paid=0;order.amount_due=order.amount;payment=null;return Response.json(order)}
 if(path==='orders/'+order.id)return Response.json(order);
 if(path==='orders/'+order.id+'/payments')return Response.json({items:payment?[payment]:[]});
 if(path==='payments/'+payment.id)return Response.json(payment);
 throw Error();
};
const member=(data,who='a',source=origin)=>accounts({
 env:{...env,SELLER_ACCOUNTS:'v1'},
 request:new Request(origin+'/api/account',{method:'POST',headers:{origin:source,'Content-Type':'application/json',cookie:'__Host-eq-access='+who},body:JSON.stringify(data)})
});
assert.equal((await member({action:'me'},'invalid')).status,401);
assert.equal((await member({action:'save'},'a','https://example.invalid')).status,403);
assert.equal((await member({action:'save',name:'QA',margin:100,currency:'CAD'})).status,400);
assert.equal((await member({action:'start'})).status,400);
const call=(data,host=origin,vars=env,handler=onRequest)=>handler({env:vars,request:new Request(host+'/api/planner',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)})});
assert.equal((await call({},'https://preview.pages.dev')).status,404);
assert.equal((await call({},origin,{...env,RAZORPAY_LIVE_KEY_ID:'rzp_test_invalid'})).status,403);
assert.equal((await call({x:'x'.repeat(3000)})).status,400);
for(const currency of ['INR','USD'])for(const term of [30,90]){
 sql.exec('DELETE FROM pass_limits');
 const code=(currency==='USD'?(term===30?'c':'d'):(term===30?'a':'b')).repeat(64),plan='planner-'+(currency==='USD'?'us':'in')+term+'-v1';
 const request={code,plan,action:'start'};
 assert.equal((await call(request,origin,{...env,['PLANNER_SELL_'+currency]:'paused'})).status,403);
 assert.equal((await call(request,origin,{...env,PLANNER_DISPUTE_SECRET:''})).status,403);
 const previous=seq;
 outage=true;assert.equal((await call(request)).status,503);outage=false;
 assert.equal(seq,previous);
 const start=await (await call(request)).json();
 assert.equal(start.currency,currency);assert.equal(start.amount,currency==='INR'?(term===30?19900:49900):(term===30?399:900));
 assert.equal((await (await call(request)).json()).order,start.order);
 const restore={action:'restore',code};
 assert.equal((await call(restore)).status,409);
 payment={created_at:Math.floor(Date.now()/1000),order_id:order.id,id:'pay_'+currency+term,currency,amount:start.amount,status:'captured',captured:true,amount_refunded:0};
 order.status='paid';order.amount_paid=order.amount;order.amount_due=0;
 const verify={code,action:'verify',payment:payment.id,signature:'a'.repeat(64)};
 assert.equal((await call(verify)).status,403);
 verify.signature=createHmac('sha256',env.RAZORPAY_LIVE_KEY_SECRET).update(order.id+'|'+payment.id).digest('hex');
 assert.equal((await call({...verify,payment:[payment.id]})).status,400);
 order.amount_due=1;assert.equal((await call(restore)).status,409);order.amount_due=0;
 order.amount_paid--;assert.equal((await call(restore)).status,409);order.amount_paid++;
 payment.refund_status='partial';assert.equal((await call(restore)).status,409);payment.refund_status=null;
 payment.captured=false;assert.equal((await call(restore)).status,409);payment.captured=true;
 order.notes.product='margin-audit-v1';
 assert.equal((await call(verify)).status,409);order.notes.product=plan;
 payment.currency=currency==='USD'?'INR':'USD';assert.equal((await call(restore)).status,409);payment.currency=currency;
 payment.amount++;assert.equal((await call(restore)).status,409);payment.amount--;
 disputes=[{id:'disp_A',payment_id:payment.id,status:'open'}];
 assert.equal((await call(restore)).status,409);
 disputes[0].status='won';
 const active=await (await call(term===30?verify:restore)).json();
 assert.equal(active.days,term);
 assert.deepEqual(await (await call(verify)).json(),active);
 assert.equal((await call({...restore,code:'f'.repeat(64)})).status,404);
 const exp={code,action:'export',input:{rows:[['500.00','200.00','10.00','30','10']],unit:'INR',rate:'200',discount:'10',margin:'20'}};
 assert.equal((await call({code,action:'export',digest:'d'.repeat(64)})).status,400);
 assert.equal((await call({...exp,input:{...exp.input,rows:Array(1001).fill(exp.input.rows[0])}})).status,400);
 assert.equal((await call({...exp,input:{...exp.input,labels:['fixture']}})).status,400);
 assert.equal((await call({...restore,metadata:'fixture'})).status,400);
 assert.equal((await call({...request,plan:term===30?'planner-in90-v1':'planner-in30-v1'})).status,409);
 assert.equal((await member({action:'unlink'})).status,200);
 assert.equal((await member({action:'link',code})).status,200);
 assert.equal((await member({action:'link',code},'b')).status,409);
 assert.equal((await member({action:'restore',code,owner:'a'},'b')).status,404);
 assert.deepEqual(await (await member({action:'restore'})).json(),active);
 const first=await (await call(exp,origin,env,onRequest)).json();
 assert.deepEqual(await (await member({action:'export',input:exp.input})).json(),first);
 assert.equal(first.table[1][6],'450.00');
 assert.equal(first.table[1][9],'1050.00');
 for(let i=0;i<2;i++)assert.equal((await (await call(exp)).json()).remaining,term-1);
 assert.equal((await call(restore,origin,{...env,PLANNER_SELL_USD:'',PLANNER_SELL_INR:''})).status,200);
 assert.equal((await call(restore,origin,env,onRequest)).status,200);
 outage=true;
 const staged={...env,PLANNER_DISPUTES_VERIFIED:''};
 assert.equal((await call(restore,origin,staged,onRequest)).status,503);
 delete order.notes.disputeCheck;
 assert.equal((await call(restore,origin,staged,onRequest)).status,503);
 order.notes.disputeCheck='v1';outage=false;
 const before=await (await call(restore)).json();
 assert.equal((await notify('created',{},true)).status,403);
 assert.equal((await notify('created',{payment_id:'pay_other'})).status,400);
 assert.equal((await notify('created',{},false,{...env,PLANNER_DISPUTE_SECRET:''})).status,503);
 assert.equal((await call(restore)).status,200);
 outage=true;assert.equal((await call(exp)).status,503);outage=false;
 for(const kind of ['created','created','under_review','action_required','lost','closed','won']){
  assert.equal((await notify(kind)).status,204);
 }
 disputes=[];assert.equal((await call(exp)).status,409);
 assert.equal((await member({action:'restore'})).status,409);
 disputes=[other,{id:'disp_A',payment_id:payment.id,status:'won'},{id:'disp_C',payment_id:payment.id,status:'lost'}];
 assert.equal((await call(exp)).status,409);
 disputes.pop();
 assert.equal((await call(restore)).status,409);
 disputes.push({id:'disp_C',payment_id:payment.id,status:'won'});
 assert.deepEqual(await (await call(restore)).json(),before);
 assert.equal((await notify('created')).status,204);
 assert.deepEqual(await (await call(restore)).json(),before);
 disputes=[];
 if(term===90){
  payment.amount_refunded=1;
  assert.equal((await call(exp)).status,403);
  assert.equal((await call(restore)).status,409);
  continue;
 }
 payment.amount_refunded=payment.amount;
 assert.equal((await call(exp)).status,403);
 assert.notEqual((await member({action:'restore'})).status,200);
 assert.equal((await notify()).status,204);
 assert.equal((await call(restore)).status,404);
}
sql.exec('DELETE FROM pass_limits');
for(let attempt=0;attempt<6;attempt++)
assert.equal((await call({action:'start',code:'e'.repeat(64),plan:'invalid'})).status,400);
assert.equal((await call({action:'start',code:'e'.repeat(64),plan:'invalid'})).status,429);
assert(readFileSync('server/pro-report.mjs','utf8').startsWith(readFileSync('site/sale-planner/engine.js','utf8')));
const releaseEnv={...env};delete releaseEnv.PLANNER_SELL_USD;delete releaseEnv.PLANNER_SELL_INR;
sql.exec('DELETE FROM pass_limits');
const request={action:'start',code:'9'.repeat(64),plan:'planner-us30-v1'};
delete releaseEnv.PLANNER_DISPUTES_VERIFIED;
const statusFor=async vars=>(await (await onRequest({env:vars,request:new Request(origin+'/api/planner')})).json()).markets;
assert.deepEqual(await statusFor(releaseEnv),['INR','USD']);
assert.deepEqual(await statusFor({...releaseEnv,PLANNER_SELL_USD:'paused'}),['INR']);
assert.deepEqual(await statusFor({...releaseEnv,PLANNER_SELL_INR:'paused'}),['USD']);
assert.deepEqual(await statusFor({...releaseEnv,PLANNER_DISPUTE_SECRET:''}),[]);
assert.equal((await call(request,origin,releaseEnv,ctx=>handlePlanner(ctx,{}))).status,403);
assert.equal((await call(request,origin,releaseEnv,ctx=>handlePlanner(ctx,{...fixture,'planner-us30-v1':'USD/100/30'}))).status,403);
request.plan='planner-in30-v1';
assert.equal((await call(request,origin,{...releaseEnv,PLANNER_SELL_INR:'paused'})).status,403);
const state=await onRequest({env,request:new Request(origin+'/api/planner')});
assert.deepEqual(await state.json(),{ready:true,markets:['INR','USD']});
assert.match(state.headers.get('cache-control'),/no-store/);
sql.exec('DELETE FROM pass_limits');
for(const plan of Object.keys(fixture))assert.equal((await call({...request,plan},origin,{...env,PLANNER_SELL_INR:'paused',PLANNER_SELL_USD:'paused'},onRequest)).status,403);
assert.equal((await call({...request,x:'x'.repeat(100001)})).status,400);
console.log('Simulated INR and USD Razorpay and SQLite pass flow passed for both plans including recovery, payment isolation, repeat exports and refund');
