import {clearance,configured,hold} from './disputes.mjs';
import {render} from './pro-report.mjs';
import {quote,activate,suspend,exportAllowed,closeExpired} from './passes.mjs';
const origin='https://everqube.com';
const enc=new TextEncoder();
const reply=(status,data={})=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','X-Robots-Tag':'noindex'}});
async function parse(request){
 const reader=request.body?.getReader();if(!reader)return null;
 const buffer=new Uint8Array(100000);let size=0;
 while(true){
  const {value,done}=await reader.read();if(done)break;
  if(value.length+size>buffer.length){void reader.cancel().catch(()=>{});return null}
  buffer.set(value,size);size+=value.length;
 }
 return JSON.parse(new TextDecoder().decode(buffer.slice(0,size)));
}
async function digest(value){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(value))),x=>x.toString(16).padStart(2,'0')).join('');
}
export async function handlePlanner({request,env},release={}){
 const id=env.RAZORPAY_LIVE_KEY_ID,secret=env.RAZORPAY_LIVE_KEY_SECRET,db=env.PLANNER_DB;
 if(new URL(request.url).origin!==origin)return reply(404);
 const ready=!!db&&/^rzp_live_[A-Za-z0-9]+$/.test(id)&&secret?.length>=12;
 const approved=plan=>{
  const {currency,amount,days}=quote(plan);
  const setting=env['PLANNER_SELL_'+currency];
  if(!configured(env)||env.PLANNER_DISPUTES_VERIFIED!=='yes'||setting!=='approved-v1')return false;
  return release[plan]===currency+'/'+amount+'/'+days;
 };
 const markets=ready?[['INR','planner-in'],['USD','planner-us']].filter(([,prefix])=>[30,90].every(d=>approved(prefix+d+'-v1'))).map(([c])=>c):[];
 if(request.method==='GET'){
  if(ready)try{
   const schema=await db.prepare("SELECT count(*) AS n FROM sqlite_master WHERE name IN ('pass_orders','pass_exports','pass_open','pass_limits')").first();
   if(schema.n!==4)throw Error();
  }catch{return reply(200,{ready:false,markets:[]})}
  // Single read-only prelaunch check. Never use this result to authorize an order.
  const stamp=Math.floor(Date.now()/1000),stop=Date.parse('2026-12-21T11:30:00Z')/1000;
  if(ready&&!markets.length&&stamp<stop)try{
   const key='planner-check-empty-20261221';
   const first=await db.prepare('INSERT INTO pass_limits(bucket,hits,until_time) VALUES(?,1,?) ON CONFLICT DO NOTHING RETURNING hits').bind(key,stop).first();
   if(first){
    let flag=3;
    let shape=0;
    try{await clearance(async path=>{
     const r=await gateway(path);
     if(r?.entity==='collection'&&Array.isArray(r.items)&&[r.items.length,String(r.items.length)].includes(r.count)){
      if(!Object.hasOwn(r,'has_more'))shape=11;
      else if(['true','false'].includes(r.has_more))shape=12;
      else if([0,1].includes(r.has_more))shape=13;
     }else if(r?.entity==='collection'&&r.items===null&&[0,'0'].includes(r.count)&&r.has_more===false)shape=14;
     else if(r?.entity==='collection'&&Array.isArray(r.items))shape=15;
     else if(r?.entity==='collection'){
      if([0,'0'].includes(r.count)&&r.items===null&&!Object.hasOwn(r,'has_more'))shape=19;
      else if([0,'0'].includes(r.count)&&!Object.hasOwn(r,'items')&&!Object.hasOwn(r,'has_more'))shape=20;
      else if([0,'0'].includes(r.count)&&r.items===null)shape=21;
      else if([0,'0'].includes(r.count)&&!Object.hasOwn(r,'items'))shape=22;
      else if([0,'0'].includes(r.count))shape=23;
      else shape=16;
     }
     else if(Array.isArray(r?.items))shape=17;
     else if(r?.error)shape=18;
     return r;
    },stamp,null);flag=configured(env)?2:4}catch(e){flag=shape||({'collection':5,'item':6,'pagination':6,'incomplete':6,'denied':7,'request':8,'auth':9,'missing':10})[e.message]||3}
    await db.prepare('UPDATE pass_limits SET hits=? WHERE bucket=?').bind(flag,key).run();
   }
   const row=await db.prepare('SELECT hits FROM pass_limits WHERE bucket=?').bind(key).first();
   return reply(200,{ready:true,markets,preflight:['','pending','passed','unavailable','configuration pending','format','records','denied','request','authentication','route','legacy','string','integer','null-list','count','structure','entity','provider','legacy-null','legacy-missing','nullable','omitted','unsupported'][row.hits]});
  }catch{}
  return reply(200,{ready:!!ready,markets});
 }
 if(!ready||request.method!=='POST'||request.headers.get('origin')!==origin||request.headers.get('content-type')!=='application/json')return reply(403);
 const b=await parse(request).catch(()=>null);
 if(typeof b?.code!=='string'||!/^[a-f0-9]{64}$/.test(b.code)||!['start','restore','export','verify'].includes(b.action))return reply(400);
 // Accept only the documented fields. Never persist raw report data or customer labels.
 const keys={restore:[],verify:['payment','signature'],start:['plan'],export:['input']}[b.action];
 if(Object.keys(b).some(k=>!['code','action',...keys].includes(k)))return reply(400);
 if(b.action==='export'&&(!b.input||typeof b.input!=='object'||Array.isArray(b.input)||
   Object.keys(b.input).some(k=>!['rows','unit','rate','margin','discount'].includes(k))))return reply(400,{status:'invalid'});
 const account=await digest('planner-v1:'+b.code);
 const now=Math.floor(Date.now()/1000);
 async function gateway(path,body){
  const r=await fetch('https://api.razorpay.com/v1/'+path,{method:body?'POST':'GET',headers:{authorization:'Basic '+btoa(id+':'+secret),'Content-Type':'application/json'},signal:AbortSignal.timeout(12000),redirect:'manual',body:body?JSON.stringify(body):undefined});
  if(!r.ok)throw Error(({400:'request',401:'auth',403:'denied',404:'missing'})[r.status]||'gateway');
  return r.json();
 }
 try{
  const ip=request.headers.get('cf-connecting-ip')||'unknown';
  const slot=Math.floor(now/600);
  const bucket=await digest('planner-limit:'+slot+':'+ip+':'+(b.action==='start'?'buy':'read'));
  const cap=b.action==='start'?6:120;
  const hit=await db.prepare('INSERT INTO pass_limits(bucket,hits,until_time) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 WHERE hits<? RETURNING hits').bind(bucket,(slot+1)*600,cap).first();
  if(!hit)return reply(429,{status:'limited'});
  if(hit.hits===1)await db.prepare('DELETE FROM pass_limits WHERE until_time<=?').bind(now).run();
  await closeExpired(db,account,now);
  const current=()=>db.prepare("SELECT order_id AS id,account,plan,state,payment,started FROM pass_orders WHERE account=? AND state IN ('pending','active','review')").bind(account).first();
  let order=await current(),preflight=false;
  if(order?.state==='review'&&!order.payment)return reply(409,{status:'review'});
  if(!order){
   if(b.action!=='start')return reply(404);
   if(!['planner-in30-v1','planner-in90-v1','planner-us30-v1','planner-us90-v1'].includes(b.plan))return reply(400);
   if(!markets.includes(quote(b.plan).currency))return reply(403,{status:'closed'});
   const {currency,amount}=quote(b.plan);
   await clearance(gateway,now,null);preflight=true;
   const receipt=crypto.randomUUID();
   const o=await gateway('orders',{amount,currency,receipt,notes:{product:b.plan,disputeCheck:'v1'}});
   if(o.receipt!==receipt||o.notes?.product!==b.plan||o.notes?.disputeCheck!=='v1'||typeof o.id!=='string'||!/^order_[a-zA-Z0-9]+$/.test(o.id)||o.amount!==amount||o.currency!==currency||o.status!=='created')return reply(502);
   await db.prepare("INSERT INTO pass_orders(order_id,account,plan) VALUES(?,?,?) ON CONFLICT DO NOTHING").bind(o.id,account,b.plan).run();
   order=await current();
   if(!order)return reply(409);
  }
  const {days,amount,currency,limit}=quote(order.plan);
  if(b.action==='start'&&order.plan!==b.plan)return reply(409,{status:'different'});
  if(b.action==='verify'){
   if(typeof b.payment!=='string'||!/^pay_[a-zA-Z0-9]+$/.test(b.payment)||typeof b.signature!=='string'||!/^[a-f0-9]{64}$/.test(b.signature))return reply(400);
   const key=await crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
   const ok=await crypto.subtle.verify('HMAC',key,Uint8Array.from(b.signature.match(/../g),x=>parseInt(x,16)),enc.encode(order.id+'|'+b.payment));
   if(!ok)return reply(403);
  }
  const o=await gateway('orders/'+order.id);
  if(o.id!==order.id||o.notes?.product!==order.plan||o.currency!==currency||o.amount!==amount)return reply(409);
  if(o.status!=='paid'){
   if(b.action!=='start'||order.state!=='pending'||order.plan!==b.plan||!['created','attempted'].includes(o.status))return reply(409,{status:'pending'});
   if(!markets.includes(currency))return reply(403,{status:'closed'});
   if(o.amount_paid!==0||o.amount_due!==amount)return reply(409);
   if(!preflight)await clearance(gateway,now,null);
   const history=await gateway('orders/'+order.id+'/payments');
   if(!Array.isArray(history.items)||history.items.some(p=>p.status!=='failed'))return reply(409,{status:'pending'});
   return reply(200,{status:'checkout',key:id,amount,currency,order:order.id});
  }
  if(o.amount_paid!==amount||o.amount_due!==0)return reply(409);
  let payment=order.payment;
  if(!payment){
   const list=await gateway('orders/'+order.id+'/payments');
   const matches=list.items.filter(p=>p.status==='captured'||p.status==='refunded');
   if(matches.length!==1)return reply(409);
   payment=matches[0].id;
  }
  if(typeof payment!=='string'||!/^pay_[a-zA-Z0-9]+$/.test(payment)||b.action==='verify'&&payment!==b.payment)return reply(409);
  const p=await gateway('payments/'+payment);
  if(p.id!==payment||p.order_id!==order.id||p.amount!==amount||p.currency!==currency)return reply(409);
  if(p.status==='refunded'||p.amount_refunded>0){
   if(order.state==='review'&&p.amount_refunded!==amount)return reply(409,{status:'review'});
   await suspend(db,order.id,p.amount_refunded===amount);return reply(403,{status:'refunded'});
  }
  if(p.refund_status!=null||p.amount_refunded!==0||p.status!=='captured'||p.captured!==true)return reply(409);
  // Existing passes keep their original checks while the merchant connection
  // is staged. All holds and new sales require full dispute reconciliation.
  const decision=order.state==='review'||env.PLANNER_DISPUTES_VERIFIED==='yes'||o.notes.disputeCheck==='v1'
   ? await clearance(gateway,p.created_at,payment):{won:[]};
  if(decision.hold){
   await hold(db,order.id,payment,decision.hold);
   return reply(409,{status:'review'});
  }
  const checked=Math.floor(Date.now()/1000);
  if(order.state==='review'){
   if(!decision.won.length)return reply(409,{status:'review'});
   // Never reset a pass clock or credit ledger after a dispute.
   await db.prepare("UPDATE pass_orders SET state='active',started=COALESCE(started,?) WHERE order_id=? AND state='review' AND payment=? AND EXISTS (SELECT 1 FROM planner_holds WHERE payment=?) AND NOT EXISTS (SELECT 1 FROM planner_holds WHERE payment=? AND dispute NOT IN (SELECT value FROM json_each(?)))").bind(checked,order.id,payment,payment,payment,JSON.stringify(decision.won)).run();
  }else if(order.state==='pending')await activate(db,order,p,checked);
  await closeExpired(db,account,checked);
  const active=await current();
  if(active?.state==='review')return reply(409,{status:'review'});
  if(active?.state!=='active'||active.id!==order.id||active.payment!==payment)return reply(409);
  let table;
  if(b.action==='export'){
   try{table=render(b.input)}catch{return reply(400,{status:'invalid'})}
   const content=await digest(account+JSON.stringify([b.input.unit,b.input.rate,b.input.discount,b.input.margin,b.input.rows]));
   if(!await exportAllowed(db,active,content,Math.floor(Date.now()/1000)))return reply(409,{status:'limit'});
  }
  const used=await db.prepare('SELECT count(*) AS n FROM pass_exports WHERE order_id=?').bind(order.id).first();
  return reply(200,{status:'active',table,currency,days,remaining:limit-used.n,expires:active.started+days*86400});
 }catch{return reply(503,{status:'unavailable'})}
}
