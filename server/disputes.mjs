// Read only. Never submit evidence, accept a chargeback or issue refunds here.
const valid=(s,re)=>typeof s==='string'&&re.test(s);
const pay=id=>valid(id,/^pay_[A-Za-z0-9]+$/);
const dispute=id=>valid(id,/^disp_[A-Za-z0-9]+$/);
export async function clearance(gateway,from,payment){
 if(!Number.isSafeInteger(from)||from<1||from>Math.floor(Date.now()/1000)+300)throw Error('timestamp');
 const seen=new Set();
 let won=[],skip=0;
 for(let page=0;page<5;page++){
  const r=await gateway('disputes?from='+Math.max(0,from-300)+'&count=100&skip='+skip);
  // https://razorpay.com/docs/api/disputes/fetch-all/ omits count and items
  // together for an empty collection. Never infer emptiness mid-pagination.
  if(page===0&&r?.entity==='collection'&&r.has_more===false&&
     Object.keys(r).length===2)return {won:[]};
  if(r?.entity!=='collection'||!Array.isArray(r.items)||r.items.length>100||
    ![r.items.length,String(r.items.length)].includes(r.count)||typeof r.has_more!=='boolean')throw Error('collection');
  for(const d of r.items){
   if(!dispute(d?.id)||seen.has(d.id)||!pay(d.payment_id)||typeof d.status!=='string')throw Error('item');
   seen.add(d.id);
   if(d.payment_id!==payment)continue;
   if(d.status!=='won')return {hold:d.id};
   won.push(d.id);
  }
  if(!r.has_more)return {won};
  if(!r.items.length)throw Error('pagination');
  skip+=r.items.length;
 }
 throw Error('incomplete');
}

export function configured(env){
 const s=env.PREPROD_PLANNER_DISPUTE_SECRET;
 return typeof s==='string'&&s.length>=32&&![env.PREPROD_RAZORPAY_TEST_KEY_SECRET,env.PREPROD_UNUSED,env.PREPROD_RAZORPAY_TEST_WEBHOOK_SECRET].includes(s);
}
export async function hold(db,order,payment,id){
 // No customer details. The same dispute may arrive by both push and pull.
 await db.prepare('CREATE TABLE IF NOT EXISTS qa_planner_holds (payment TEXT NOT NULL, dispute TEXT NOT NULL, PRIMARY KEY(payment,dispute)) STRICT').run();
 await db.batch([
  db.prepare("INSERT OR IGNORE INTO qa_planner_holds(payment,dispute) SELECT ?,? FROM qa_pass_orders WHERE order_id=? AND state IN ('pending','active','review') AND (payment IS NULL OR payment=?)").bind(payment,id,order,payment),
  db.prepare("UPDATE qa_pass_orders SET state='review',payment=? WHERE order_id=? AND state IN ('pending','active') AND (payment IS NULL OR payment=?)").bind(payment,order,payment)
 ]);
}
// Only a verified, matching event may put a pass on hold. No event grants access.
// Repeated deliveries are idempotent. A win is reconciled from the provider on use.
export async function receiveDispute({request,env}){
 const reply=status=>new Response(null,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
 if(new URL(request.url).origin!=='https://preprod.everqube-web.pages.dev'||request.method!=='POST')return reply(404);
 const secret=env.PREPROD_PLANNER_DISPUTE_SECRET;
 if(!configured(env)||!env.PREPROD_PLANNER_DB)return reply(503);
 const sig=request.headers.get('X-Razorpay-Signature');
 if(!valid(sig,/^[a-f0-9]{64}$/)||!request.body)return reply(403);
 try{
  const reader=request.body.getReader(),raw=new Uint8Array(65536);
  let size=0;
  while(true){
   const {done,value}=await reader.read();if(done)break;
   if(size+value.length>raw.length){void reader.cancel().catch(()=>{});return reply(413)}
   raw.set(value,size);size+=value.length;
  }
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
  const body=raw.subarray(0,size);
  if(!await crypto.subtle.verify('HMAC',key,Uint8Array.from(sig.match(/../g),x=>parseInt(x,16)),body))return reply(403);
  const event=JSON.parse(new TextDecoder().decode(body));
  if(event.entity!=='event'||!valid(event.event,/^payment\.dispute\.(created|under_review|lost|won|closed|action_required)$/))return reply(400);
  const p=event.payload?.payment?.entity,d=event.payload?.dispute?.entity;
  if(!pay(p?.id)||!dispute(d?.id)||d.payment_id!==p.id)return reply(400);
  if(!p.order_id||event.event==='payment.dispute.won')return reply(204);
  if(!valid(p.order_id,/^order_[A-Za-z0-9]+$/))return reply(400);
  await hold(env.PREPROD_PLANNER_DB,p.order_id,p.id,d.id);
  return reply(204);
 }catch{return reply(503)}
}
