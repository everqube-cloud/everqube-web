// Deliberately limited to test mode on the named Cloudflare preview.
import {quote,activate,suspend,exportAllowed,closeExpired} from '../../server/passes.mjs';
const origin='https://pass-test.everqube-web.pages.dev';
const enc=new TextEncoder();
const reply=(status,data={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
async function parse(request){
 const reader=request.body?.getReader();if(!reader)return null;
 const buffer=new Uint8Array(2048);let size=0;
 while(true){
  const {value,done}=await reader.read();if(done)break;
  if(value.length+size>buffer.length)return null;
  buffer.set(value,size);size+=value.length;
 }
 return JSON.parse(new TextDecoder().decode(buffer.slice(0,size)));
}
async function digest(value){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(value))),x=>x.toString(16).padStart(2,'0')).join('');
}
export async function onRequest({request,env}){
 const id=env.RAZORPAY_TEST_KEY_ID,secret=env.RAZORPAY_TEST_KEY_SECRET,db=env.PLANNER_TEST_DB;
 if(new URL(request.url).origin!==origin)return reply(404);
 const ready=!!db&&env.ENABLE_REPORT_TEST==='yes'&&/^rzp_test_[A-Za-z0-9]+$/.test(id)&&secret?.length>=12;
 if(request.method==='GET')return reply(200,{ready:!!ready});
 if(!ready||request.method!=='POST'||request.headers.get('origin')!==origin||request.headers.get('content-type')!=='application/json')return reply(403);
 const b=await parse(request).catch(()=>null);
 if(typeof b?.code!=='string'||!/^[a-f0-9]{64}$/.test(b.code)||!['start','restore','export','verify'].includes(b.action))return reply(400);
 const account=await digest('pass-test:'+b.code);
 const now=Math.floor(Date.now()/1000);
 async function gateway(path,body){
  const r=await fetch('https://api.razorpay.com/v1/'+path,{method:body?'POST':'GET',headers:{authorization:'Basic '+btoa(id+':'+secret),'Content-Type':'application/json'},redirect:'manual',body:body?JSON.stringify(body):undefined});
  if(!r.ok)throw Error('gateway');
  return r.json();
 }
 try{
  await closeExpired(db,account,now);
  const current=()=>db.prepare("SELECT order_id AS id,account,plan,state,payment,started FROM planner_orders WHERE account=? AND state IN ('pending','active','review')").bind(account).first();
  let order=await current();
  if(order?.state==='review')return reply(409,{status:'review'});
  if(!order){
   if(b.action!=='start')return reply(404);
   if(!['planner-in30-v1','planner-in90-v1'].includes(b.plan))return reply(400);
   const {currency,amount}=quote(b.plan);
   const o=await gateway('orders',{amount,currency,receipt:crypto.randomUUID(),notes:{product:b.plan}});
   if(!/^order_[a-zA-Z0-9]+$/.test(o.id)||o.amount!==amount||o.currency!==currency||o.status!=='created')return reply(502);
   await db.prepare("INSERT INTO planner_orders(order_id,account,plan) VALUES(?,?,?) ON CONFLICT DO NOTHING").bind(o.id,account,b.plan).run();
   order=await current();
   if(!order)return reply(409);
  }
  const {days,amount,currency,limit}=quote(order.plan);
  if(b.action==='verify'){
   if(!/^pay_[a-zA-Z0-9]+$/.test(b.payment)||typeof b.signature!=='string'||!/^[a-f0-9]{64}$/.test(b.signature))return reply(400);
   const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
   const ok=await crypto.subtle.verify('HMAC',key,Uint8Array.from(b.signature.match(/../g),x=>parseInt(x,16)),enc.encode(order.id+'|'+b.payment));
   if(!ok)return reply(403);
  }
  const o=await gateway('orders/'+order.id);
  if(o.id!==order.id||o.notes?.product!==order.plan||o.currency!==currency||o.amount!==amount)return reply(409);
  if(o.status!=='paid'){
   if(b.action!=='start'||order.state!=='pending'||order.plan!==b.plan||!['created','attempted'].includes(o.status))return reply(409,{status:'pending'});
   const history=await gateway('orders/'+order.id+'/payments');
   if(!Array.isArray(history.items)||history.items.some(p=>p.status!=='failed'))return reply(409,{status:'pending'});
   return reply(200,{status:'checkout',key:id,amount,currency,order:order.id});
  }
  let payment=order.payment;
  if(!payment){
   const list=await gateway('orders/'+order.id+'/payments');
   const matches=list.items.filter(p=>p.status==='captured'||p.status==='refunded');
   if(matches.length!==1)return reply(409);
   payment=matches[0].id;
  }
  if(!/^pay_[a-zA-Z0-9]+$/.test(payment)||b.action==='verify'&&payment!==b.payment)return reply(409);
  const p=await gateway('payments/'+payment);
  if(p.id!==payment||p.order_id!==order.id||p.amount!==amount||p.currency!==currency)return reply(409);
  if(p.status==='refunded'||p.amount_refunded>0){
   await suspend(db,order.id,p.amount_refunded===amount);return reply(403,{status:'refunded'});
  }
  if(p.amount_refunded!==0||p.status!=='captured'||p.captured!==true)return reply(409);
  if(order.state==='pending')await activate(db,order,p,now);
  const active=await current();
  if(active?.state!=='active'||active.id!==order.id||active.payment!==payment)return reply(409);
  if(b.action==='export'&&!await exportAllowed(db,active,b.digest,now))return reply(409,{status:'limit'});
  const used=await db.prepare('SELECT count(*) AS n FROM planner_exports WHERE order_id=?').bind(order.id).first();
  return reply(200,{status:'active',days,remaining:limit-used.n,expires:active.started+days*86400});
 }catch{return reply(503,{status:'unavailable'})}
}
