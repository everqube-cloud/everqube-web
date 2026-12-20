import {deliverMarginAudit,verifiedArchive} from '../../server/margin-audit.mjs';
import {sendConfirmation} from '../../server/send-confirmation.mjs';
const origin='https://everqube.com',product='margin-audit-v1',amount=49900,currency='INR';
const encoder=new TextEncoder(), now=()=>Math.floor(Date.now()/1000);
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const key=(secret)=>crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
const sign=async(s,m)=>hex(await crypto.subtle.sign('HMAC',await key(s),encoder.encode(m)));
const valid=async(s,m,h)=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h)&&crypto.subtle.verify('HMAC',await key(s),Uint8Array.from(h.match(/../g),x=>parseInt(x,16)),typeof m==='string'?encoder.encode(m):m);
function emailOK(e){
 if(typeof e!=='string'||e.length>254||e.includes('..'))return false;
 const parts=e.split('@');
 if(parts.length!==2)return false;
 const [name,host]=parts;
 return /^[a-zA-Z0-9_+.-]{1,64}$/.test(name)&&!name.startsWith('.')&&!name.endsWith('.')&&
  /\.[A-Za-z]{2,}$/.test(host)&&host.split('.').every(label=>/^[a-zA-Z0-9-]{1,63}$/.test(label)&&!label.startsWith('-')&&!label.endsWith('-'));
}
const orderOK=o=>typeof o==='string'&&/^order_[a-zA-Z0-9]+$/.test(o);
const payOK=p=>typeof p==='string'&&/^pay_[a-zA-Z0-9]+$/.test(p);
const json=(data,status=200,extra={})=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','X-Robots-Tag':'noindex',...extra}});
const fail=status=>json({ok:false},status);
const session='__Host-eqbuy';
async function sendRequest(url,opts){
 const res=await fetch(url,{...opts,redirect:'manual'});
 if(!res.ok)throw Error('Service unavailable');
 return res.json();
}
export async function onRequest({request:r,env:e}){
 const u=new URL(r.url),hook=u.search==='?webhook=1';
 const id=e.RAZORPAY_LIVE_KEY_ID,secret=e.RAZORPAY_LIVE_KEY_SECRET,t=e.PURCHASE_SIGNING_SECRET,w=e.RAZORPAY_LIVE_WEBHOOK_SECRET;
 const active=u.origin===origin&&e.ENABLE_PAID_DELIVERY==='yes'&&e.EVERQUBE_PRODUCTS&&
 /^rzp_live_[A-Za-z0-9]+$/.test(id)&&secret?.length>=12&&t?.length>=32&&w?.length>=16&&new Set([t,w,secret]).size===3;
 const selling=!!(active&&e.APPROVED_OFFER==='margin-audit-v1-499'&&e.ENABLE_LIVE_CHECKOUT==='yes'&&e.ENABLE_ORDER_EMAILS==='yes'&&e.RESEND_API_KEY?.startsWith('re_'));
 if(r.method==='GET')return json({selling});
 if(!active||r.method!=='POST')return fail(404);
 if(!hook&&(r.headers.get('Origin')!==origin||r.headers.get('Content-Type')!=='application/json'))return fail(403);
 const limit=hook?65536:2048;
 if(Number(r.headers.get('Content-Length'))>limit)return fail(413);
 // Enforce the same byte budget for streamed requests without a length header.
 const reader=r.body?.getReader();
 if(!reader)return fail(400);
 const bytes=new Uint8Array(limit);
 let size=0;
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   if(size+value.length>limit){void reader.cancel().catch(()=>{});return fail(413)}
   bytes.set(value,size);size+=value.length;
  }
 }catch{return fail(400)}
 const raw=bytes.subarray(0,size);
 if(hook&&!await valid(w,raw,r.headers.get('X-Razorpay-Signature')))return fail(403);
 let b;
 try{b=JSON.parse(new TextDecoder().decode(raw))}catch{return fail(400)}
 if(!b||typeof b!=='object')return fail(400);
 const api=(path,data)=>sendRequest('https://api.razorpay.com/v1/'+path,{method:data?'POST':'GET',
 headers:{Authorization:'Basic '+btoa(id+':'+secret),'Content-Type':'application/json'},body:data?JSON.stringify(data):undefined});
 const proof=(receipt,email)=>[product,receipt,email,amount,currency].join('|');
 const ticket=(o,p,expires)=>[o,p,expires].join('.');
 const paid=async(o,p)=>{
  const order=await api('orders/'+o);
  if(order.id!==o||order.notes?.product!==product)return null;
  const {recipient,stamp}=order.notes;
  if(!emailOK(recipient)||!await valid(t,proof(order.receipt,recipient),stamp))return null;
  const pay=await api('payments/'+p);
  if(order.amount!==amount||order.currency!==currency||pay.id!==p||pay.order_id!==o||pay.currency!==currency||pay.amount!==amount||
   pay.amount_refunded!==0||pay.refund_status!=null||!Number.isSafeInteger(pay.created_at)||pay.created_at>now()+300)return null;
  if(order.status!=='paid'||pay.status!=='captured'||pay.captured!==true)throw Error('Capture pending');
  const expires=pay.created_at+172800;
  if(expires<=now())return null;
  return {recipient,expires,created:pay.created_at};
 };
 try{
  if(!hook&&b.action==='order'){
   if(!selling)return fail(404);
   if(!emailOK(b.email))return fail(400);
   if(!await verifiedArchive(e))return fail(503);
   const receipt='eq_'+crypto.randomUUID(),stamp=await sign(t,proof(receipt,b.email));
   const order=await api('orders',{receipt,amount,currency,notes:{product,recipient:b.email,stamp}});
   if(!orderOK(order.id)||order.status!=='created'||order.amount!==amount||order.currency!==currency)return fail(502);
   const value=order.id+'.'+(now()+1800);
   return json({id:order.id,key:id,amount,currency},200,{'Set-Cookie':session+'='+value+'.'+await sign(t,'buyer:'+value)+'; Max-Age=1800; Secure; HttpOnly; SameSite=Strict; Path=/'});
  }
  if(!hook&&b.action==='download'){
   const parts=typeof b.token==='string'?b.token.split('.'):[];
   const [o,p,exp,mac]=parts;
   if(parts.length!==4||!orderOK(o)||!payOK(p)||!/^\d{10}$/.test(exp)||+exp<=now()||!await valid(t,'file:'+ticket(o,p,exp),mac))return fail(403);
   return deliverMarginAudit(r,e,async()=>{
    const result=await paid(o,p);
    if(!result||result.expires!==+exp)return null;
    return {product,mode:'live',captured:true,refunded:false,revoked:false,orderMatched:true,sessionVerified:true,expiresAt:+exp*1000};
   });
  }
  let o,p;
  if(hook){
   if(b.event!=='payment.captured')return json({ignored:true});
   const obj=b.payload?.payment?.entity;
   o=obj?.order_id;p=obj?.id;
   if(!orderOK(o)||!payOK(p))return json({ignored:true});
  }else{
   if(b.action!=='verify')return fail(400);
   const value=(r.headers.get('Cookie')||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(session+'='))?.slice(session.length+1)||'';
   const [order,exp,mac]=value.split('.');
   o=order;p=b.razorpay_payment_id;
   if(!orderOK(o)||!payOK(p)||o!==b.razorpay_order_id||!(+exp>now())||!await valid(t,'buyer:'+o+'.'+exp,mac)||
    !await valid(secret,o+'|'+p,b.razorpay_signature))return fail(403);
  }
  const result=await paid(o,p);
  if(!result)return hook?json({ignored:true}):fail(403);
  const core=ticket(o,p,result.expires),token=core+'.'+await sign(t,'file:'+core);
  let accepted=false;
  if(result.created+86400>now()&&e.RESEND_API_KEY?.startsWith('re_')){
   try{
    accepted=await sendConfirmation(e,{recipient:result.recipient,order:o,payment:p,token});
   }catch{}
  }
  if(hook)return accepted||result.created+86400<=now()?json({ok:true}):fail(503);
  return json({token,accepted,order:o});
 }catch{return fail(503)}
}
