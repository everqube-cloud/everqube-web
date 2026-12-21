// Internal policy only. Never pass unverified browser fields to these functions.
// account comes from a verified server session, order from server-side order creation,
// payment from an authenticated provider read, digest from normalized campaign content.
const plans=new Map([['planner-in30-v1',30],['planner-in90-v1',90],['planner-us30-v1',30],['planner-us90-v1',90]]);
const day=86400;
export function quote(plan){
 const days=plans.get(plan);
 if(!days)throw Error('Unknown pass');
 if(plan.startsWith('planner-us'))return {days,limit:days,amount:days===30?399:900,currency:'USD'};
 return {days,limit:days,amount:days===30?19900:49900,currency:'INR'};
}
export async function activate(db,order,payment,now){
 const {amount,currency}=quote(order.plan);
 if(!Number.isSafeInteger(now)||now<1||payment.order_id!==order.id||
   typeof payment.id!=='string'||!/^pay_[A-Za-z0-9]+$/.test(payment.id)||payment.amount!==amount||
   payment.currency!==currency||payment.status!=='captured'||payment.captured!==true||
   payment.amount_refunded!==0)throw Error('Payment mismatch');
 const result=await db.prepare(
  "UPDATE qa_pass_orders SET state='active',payment=?,started=? WHERE order_id=? AND account=? AND plan=? AND state='pending'"
 ).bind(payment.id,now,order.id,order.account,order.plan).run();
 return result.meta.changes===1;
}
export async function suspend(db,id,fullRefund){
 // A refund or dispute can precede the capture notification. Never re-open a refunded order.
 await db.prepare("UPDATE qa_pass_orders SET state=? WHERE order_id=? AND state!='refunded'")
  .bind(fullRefund===true?'refunded':'review',id).run();
}
export async function exportAllowed(db,order,digest,now){
 const {days,limit}=quote(order.plan);
 if(!Number.isSafeInteger(now)||typeof digest!=='string'||!/^[a-f0-9]{64}$/.test(digest))return false;
 // Run after successful rendering and before delivery. Atomic conditional insert
 // handles the last slot. Reprints still require current ownership and validity.
 const valid="order_id=? AND account=? AND plan=? AND state='active' AND started<=? AND started+?>?";
 const args=[order.id,order.account,order.plan,now,days*day,now];
 const check=db.prepare('SELECT 1 AS allowed FROM qa_pass_orders WHERE '+valid+
  ' AND EXISTS (SELECT 1 FROM qa_pass_exports WHERE order_id=? AND digest=?)')
  .bind(...args,order.id,digest);
 const results=await db.batch([
  db.prepare('INSERT INTO qa_pass_exports(order_id,digest) SELECT order_id,? FROM qa_pass_orders WHERE '+valid+
   ' AND (SELECT count(*) FROM qa_pass_exports WHERE order_id=?)<? ON CONFLICT DO NOTHING')
   .bind(digest,...args,order.id,limit),check
 ]);
 return results[1].results[0]?.allowed===1;
}

// Expire elapsed grants before accepting a new purchase for the same account.
export async function closeExpired(db,account,now){
 if(!Number.isSafeInteger(now)||now<1)throw Error('Invalid server time');
 for(const [plan,days] of plans){
  await db.prepare("UPDATE qa_pass_orders SET state='expired' WHERE account=? AND plan=? AND state='active' AND started+?<=?")
   .bind(account,plan,days*day,now).run();
 }
}
