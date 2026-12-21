const origin='https://everqube.com';
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const encoder=new TextEncoder();
const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
const send=(status,body={},extra={})=>Response.json(body,{status,headers:{...headers,...extra}});
export async function run({request,env},allowed){
 if(request.url!==origin+'/preprod/session'||request.method!=='POST'||request.headers.get('origin')!==origin||request.headers.get('content-type')!=='application/json')return send(403);
 if(Number(request.headers.get('content-length')||0)>512)return send(413);
 const input=await request.json().catch(()=>null);
 if(!input||typeof input.action!=='string')return send(400);
 const cookie=request.headers.get('cookie')?.match(/(?:^|; *)__Secure-eqpilot=([a-f0-9]{64})(?:;|$)/)?.[1];
 const token=cookie||hex(crypto.getRandomValues(new Uint8Array(32)));
 const fingerprint=hex(await crypto.subtle.digest('SHA-256',encoder.encode('eq-internal-v1:'+token)));
 let verified=!!cookie&&fingerprint===allowed;
 if(cookie&&!verified&&['connect','claim','start','verify','restore'].includes(input.action)){
  const db=env.PLANNER_DB;
  try{
   if(input.action==='claim'){
    if(Date.now()>=cutoff||typeof input.invite!=='string'||!/^[0-9a-f]{48}$/.test(input.invite))return send(403);
    const hash=hex(await crypto.subtle.digest('SHA-256',encoder.encode('pilot-invite:'+input.invite)));
    if(hash!=='2e53c5e8a2c97f7730518461d4fe970dc3311fc4d8ff6a011bff384184a488c0')return send(403);
    await db.prepare("CREATE TABLE IF NOT EXISTS eq_pilot_invite_v1 (slot INTEGER PRIMARY KEY CHECK(slot=1),browser TEXT NOT NULL) STRICT").run();
    await db.prepare('INSERT INTO eq_pilot_invite_v1(slot,browser) VALUES(1,?) ON CONFLICT DO NOTHING').bind(fingerprint).run();
   }
   verified=!!(await db.prepare('SELECT 1 FROM eq_pilot_invite_v1 WHERE slot=1 AND browser=?').bind(fingerprint).first());
  }catch{if(input.action==='claim')return send(503)}
 }
 if(input.action==='claim')return send(verified?200:403,{enabled:verified});
 if(input.action==='connect')return send(200,{enabled:!!verified},cookie?{}:{'Set-Cookie':'__Secure-eqpilot='+token+'; Secure; HttpOnly; SameSite=Strict; Path=/preprod/; Max-Age=172800'});
 if(!verified)return send(403);
 try{return await pilot(env,input,allowed)}catch{return send(503,{status:'unavailable'})}
}
import {clearance,configured} from './disputes.mjs';
import {render} from './pro-report.mjs';
const product='preprod-inr-100-v1';
const cutoff=Date.parse('2026-12-23T18:30:00Z');
async function pilot(env,input,fingerprint){
 const db=env.PLANNER_DB,id=env.RAZORPAY_LIVE_KEY_ID,secret=env.RAZORPAY_LIVE_KEY_SECRET;
 if(!db||!/^rzp_live_[a-zA-Z0-9]+$/.test(id)||!secret||secret.length<12||!configured(env))return send(503);
 const {action,payment,signature}=input;
 if(!['start','verify','restore'].includes(action)||Object.keys(input).some(k=>!['action',...(action==='verify'?['payment','signature']:[])].includes(k)))return send(400);
 const now=Math.floor(Date.now()/1000);
 if(Date.now()>=cutoff+86400000)return send(403,{status:'expired'});
 const gateway=async(path,body)=>{
  const res=await fetch('https://api.razorpay.com/v1/'+path,{method:body?'POST':'GET',headers:{Authorization:'Basic '+btoa(id+':'+secret),'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined,redirect:'manual',signal:AbortSignal.timeout(12000)});
  if(!res.ok)throw Error();
  return res.json();
 };
 // A single permanent row. An ambiguous create cannot trigger a second order.
 await db.prepare("CREATE TABLE IF NOT EXISTS eq_pilot_v1 (slot INTEGER PRIMARY KEY CHECK(slot=1),owner TEXT NOT NULL, receipt TEXT UNIQUE NOT NULL, created INTEGER NOT NULL, oid TEXT UNIQUE, pid TEXT UNIQUE, verified INTEGER, blocked INTEGER NOT NULL DEFAULT 0) STRICT").run();
 const get=()=>db.prepare("SELECT * FROM eq_pilot_v1 WHERE slot=1 AND owner=?").bind(fingerprint).first();
 let row=await get();
 if(!row){
  if(action!=='start')return send(404,{status:'none'});
  if(Date.now()>=cutoff)return send(403,{status:'expired'});
  await clearance(gateway,now,null);
  const receipt=crypto.randomUUID();
  const lock=await db.prepare("INSERT INTO eq_pilot_v1(slot,owner,receipt,created) VALUES(1,?,?,?) ON CONFLICT DO NOTHING RETURNING slot").bind(fingerprint,receipt,now).first();
  if(!lock)return send(409,{status:'locked'});
  const created=await gateway('orders',{receipt,amount:100,currency:'INR',partial_payment:false,notes:{product}});
  if(!/^order_[a-zA-Z0-9]+$/.test(created.id)||created.status!=='created'||created.receipt!==receipt||created.amount!==100||created.currency!=='INR'||created.notes?.product!==product)throw Error();
  await db.prepare('UPDATE eq_pilot_v1 SET oid=? WHERE slot=1 AND receipt=? AND oid IS NULL').bind(created.id,receipt).run();
  row=await get();
 }
 if(!row?.oid||row.blocked)return send(409,{status:'locked'});
 if(action==='verify'){
  if(typeof payment!=='string'||!/^pay_[A-Za-z0-9]+$/.test(payment)||typeof signature!=='string'||!/^[0-9a-f]{64}$/.test(signature))return send(403);
  const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
  if(!await crypto.subtle.verify('HMAC',key,Uint8Array.from(signature.match(/../g),x=>parseInt(x,16)),encoder.encode(row.oid+'|'+payment)))return send(403);
 }
 const order=await gateway('orders/'+row.oid);
 if(order.id!==row.oid||order.receipt!==row.receipt||order.notes?.product!==product||order.currency!=='INR'||order.amount!==100)throw Error();
 const list=await gateway('orders/'+row.oid+'/payments');
 if(!Array.isArray(list.items)||list.items.length>=100||list.items.some(p=>p.order_id!==row.oid))throw Error();
 if(order.status!=='paid'){
  if(action!=='start'||row.pid||!['created','attempted'].includes(order.status)||order.amount_paid!==0||order.amount_due!==100||list.items.some(p=>p.status!=='failed'))return send(409,{status:'pending'});
  if(Date.now()>=cutoff)return send(403,{status:'expired'});
  return send(200,{status:'checkout',key:id,order:row.oid,amount:100,currency:'INR'});
 }
 const matches=list.items.filter(p=>p.status!=='failed');
 if(order.amount_paid!==100||order.amount_due!==0||matches.length!==1)return send(409,{status:'pending'});
 const pid=matches[0].id;
 if(!/^pay_[A-Za-z0-9]+$/.test(pid)||(action==='verify'&&pid!==payment)||(row.pid&&row.pid!==pid))return send(409);
 const p=await gateway('payments/'+pid);
 if(p.id!==pid||p.order_id!==row.oid||p.amount!==100||p.currency!=='INR')return send(409);
 if(p.amount_refunded>0||p.refund_status!=null||p.status==='refunded'){
  await db.prepare('UPDATE eq_pilot_v1 SET blocked=1 WHERE oid=?').bind(row.oid).run();
  return send(409,{status:'refunded'});
 }
 if(p.status!=='captured'||p.captured!==true||p.amount_refunded!==0)return send(409,{status:'pending'});
 if((await clearance(gateway,p.created_at,pid)).hold)return send(409,{status:'review'});
 const verified=await db.prepare("UPDATE eq_pilot_v1 SET pid=?,verified=COALESCE(verified,?) WHERE oid=? AND blocked=0 AND (pid IS NULL OR pid=?) RETURNING verified").bind(pid,now,row.oid,pid).first();
 if(!verified)return send(409,{status:'locked'});
 const table=render({unit:'INR',rate:'200',discount:'10',margin:'20',rows:[['500','200','10','30','10'],['500','300','10','30','10'],['500','220','10','30','10']]});
 return send(200,{status:'captured',amount:100,currency:'INR',verified:verified.verified,table});
}
