import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {quote,activate,suspend,exportAllowed,closeExpired} from '../server/passes.mjs';
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync('server/pass-ledger.sql','utf8'));
const db={prepare:q=>({bind:(...a)=>({run:()=>({meta:sql.prepare(q).run(...a)}),all:()=>sql.prepare(q).all(...a)})}),
 batch:([a,b])=>{sql.exec('BEGIN');try{a.run();return [{},{results:b.all()}]}finally{sql.exec('COMMIT')}}};
assert.throws(()=>quote('margin-audit-v1'));
const insert=o=>sql.prepare('INSERT INTO pass_orders(order_id,account,plan) VALUES(?,?,?)').run(o.id,o.account,o.plan);
for(const days of [30,90]){
 const o={id:'order_'+days,account:'seller',plan:'planner-in'+days+'-v1'};
 const p={order_id:o.id,id:'pay_'+days,amount:days===30?19900:49900,currency:'INR',amount_refunded:0,captured:true,status:'captured'};
 const digest=n=>n.toString(16).padStart(64,'0');
 insert(o);
 for(const bad of [{amount:1},{order_id:'other'},{currency:'USD'},{amount_refunded:1},{status:'authorized'},{captured:false}]){
  await assert.rejects(activate(db,o,{...p,...bad},100));
 }
 assert.equal(await exportAllowed(db,o,digest(0),100),false);
 assert(await activate(db,o,p,100));
 assert.throws(()=>insert({...o,id:'duplicate'}));
 assert.equal(await activate(db,o,p,500),false);
 assert.equal(await exportAllowed(db,{...o,account:'other'},digest(1),101),false);
 for(let i=0;i<days;i++)assert(await exportAllowed(db,o,digest(i),101));
 assert.equal(await exportAllowed(db,o,digest(days),101),false);
 assert(await exportAllowed(db,o,digest(1),99+days*86400));
 assert.equal(await exportAllowed(db,o,digest(1),100+days*86400),false);
 await suspend(db,o.id,true);
 assert.equal(await exportAllowed(db,o,digest(1),102),false);
 assert.equal(await activate(db,o,p,103),false);
 const early={...o,id:'early'+days};insert(early);await suspend(db,early.id,true);
 assert.equal(await activate(db,early,{...p,order_id:early.id,id:'pay_early'+days},110),false);
}
console.log('Local pass rules passed for both terms, wrong product, owner, payment, expiry, refunds and export limits');
const o={id:'fresh',account:'seller',plan:'planner-in30-v1'};
insert(o);
await activate(db,o,{order_id:o.id,id:'pay_fresh',amount:19900,currency:'INR',amount_refunded:0,captured:true,status:'captured'},100);
await closeExpired(db,o.account,99+30*86400);
assert.throws(()=>insert({...o,id:'again'}));
await closeExpired(db,o.account,100+30*86400);
insert({...o,id:'again'});
for(const page of ['terms','sale-planner','contact','pricing','in/pricing']){
 const s=readFileSync('site/'+page+'/index.html','utf8');
 assert(!/US\$9 (per|once|Sale Planner|catalog)/.test(s));
 if(page.endsWith('pricing')||page==='sale-planner'){
  for(const amount of ['30 days','90 days','/pro/',...(page==='pricing'?['US$3.99','US$9']:page==='in/pricing'?['₹199','₹499']:[])])assert(s.includes(amount));
 }
}
console.log('Pass renewal boundary and paid pricing copy passed');
