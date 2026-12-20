// Preview only. No live key, production hostname or customer data accepted.
const origin='https://india-test.everqube-web.pages.dev';
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
const fail=status=>reply({ok:false},status);
const encode=s=>new TextEncoder().encode(s);
const product='sale-planner-in-test-v1';
const matches=o=>o.amount===19900&&o.currency==='INR';
export async function onRequest({request:r,env}){
 const id=env.RAZORPAY_TEST_KEY_ID,secret=env.RAZORPAY_TEST_KEY_SECRET;
 const ready=new URL(r.url).origin===origin&&env.ENABLE_REPORT_TEST==='yes'&&
 /^rzp_test_[a-zA-Z0-9]+$/.test(id)&&secret?.length>=12;
 if(r.method==='GET')return reply({ready:!!ready});
 if(!ready||r.method!=='POST')return fail(404);
 if(r.headers.get('Origin')!==origin||r.headers.get('Content-Type')!=='application/json')return fail(403);
 if(!r.body||Number(r.headers.get('Content-Length'))>2048)return fail(413);
 const reader=r.body.getReader(),buf=new Uint8Array(2048);
 let n=0,b;
 try{
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   if(n+value.length>buf.length)return fail(413);
   buf.set(value,n);n+=value.length;
  }
  b=JSON.parse(new TextDecoder().decode(buf.slice(0,n)));
 }catch{return fail(400)}
 if(typeof b?.digest!=='string'||!/^[a-f0-9]{64}$/.test(b.digest))return fail(400);
 async function api(path,body){
  const result=await fetch('https://api.razorpay.com/v1/'+path,{
   method:body?'POST':'GET',redirect:'manual',
   headers:{Authorization:'Basic '+btoa(id+':'+secret),'Content-Type':'application/json'},
   body:body?JSON.stringify(body):undefined
  });
  if(!result.ok){
   const data=await result.json().catch(()=>({}));
   const reason=String(data.error?.description||'');
   const code=result.status===401||/authentication failed/i.test(reason)?'auth':
    /currency|international/i.test(reason)?'currency':result.status===429?'limit':
    result.status===400?'rejected':'gateway';
   throw Error(code)
  }
  return result.json().catch(()=>{throw Error('gateway')})
 }
 try{
  if(b.action==='start'){
   const order=await api('orders',{amount:19900,currency:'INR',receipt:crypto.randomUUID(),notes:{product,digest:b.digest}});
   if(!matches(order)||order.status!=='created'||!/^order_[a-zA-Z0-9]+$/.test(order.id))return fail(502);
   return reply({key:id,order:order.id,amount:19900,currency:'INR'})
  }
  const {order,payment,signature}=b;
  if(b.action!=='verify'||!/^order_[a-zA-Z0-9]+$/.test(order)||!/^pay_[a-zA-Z0-9]+$/.test(payment)||
     typeof signature!=='string'||!/^[a-f0-9]{64}$/.test(signature))return fail(400);
  const key=await crypto.subtle.importKey('raw',encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify']);
  if(!await crypto.subtle.verify('HMAC',key,Uint8Array.from(signature.match(/../g),v=>parseInt(v,16)),encode(order+'|'+payment)))return fail(403);
  const [o,p]=await Promise.all([api('orders/'+order),api('payments/'+payment)]);
  if(o.id!==order||o.notes?.product!==product||o.notes.digest!==b.digest||!matches(o)||o.status!=='paid'||
     p.id!==payment||p.order_id!==order||!matches(p)||p.status!=='captured'||p.captured!==true||p.amount_refunded!==0)return fail(409);
  return reply({ok:true,digest:b.digest})
 }catch(err){
  const code=['auth','currency','limit','rejected','gateway'].includes(err.message)?err.message:'network';
  return reply({ok:false,code},502)
 }
}
