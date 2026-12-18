// Test-only Pages Function. Never serves a paid file or accepts a live key.
const host='razorpay-test.everqube-web.pages.dev';
const amount=49900,currency='INR',encoder=new TextEncoder();
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex'};
const json=(data,status=200,extra={})=>Response.json(data,{status,headers:{...headers,...extra}});
const failure=(status,error)=>json({error},status);
const hex=ab=>Array.from(new Uint8Array(ab),n=>n.toString(16).padStart(2,'0')).join('');
async function verify(key,signature,message){
 return typeof signature==='string'&&/^[a-f0-9]{64}$/.test(signature)&&crypto.subtle.verify('HMAC',key,Uint8Array.from(signature.match(/../g),v=>parseInt(v,16)),encoder.encode(message))
}
export async function onRequest({request,env}){
 const url=new URL(request.url);
 if(url.host!==host||url.protocol!=='https:')return failure(404,'Disabled');
 const id=env.RAZORPAY_TEST_KEY_ID?.trim(),secret=env.RAZORPAY_TEST_KEY_SECRET?.trim();
 const ready=typeof id==='string'&&/^rzp_test_[a-zA-Z0-9]+$/.test(id)&&typeof secret==='string'&&secret.length>=12;
 if(request.method==='GET'){
  const config=[];
  if(!id)config.push('missing test ID');
  else if(!/^rzp_test_[a-zA-Z0-9]+$/.test(id))config.push('invalid test ID format');
  if(!secret)config.push('missing test secret');
  else if(secret.length<12)config.push('invalid test secret format');
  return json({ready,amount,currency,mode:'test',revision:4,config})
 }
 if(request.method!=='POST'||request.headers.get('Origin')!==url.origin||request.headers.get('Content-Type')!=='application/json')return failure(403,'Invalid request');
 if(!ready)return failure(503,'Test credentials are not configured.');
 if(Number(request.headers.get('content-length'))>2048)return failure(413,'Request too large');
 const body=await request.json().catch(()=>null);
 if(!body)return failure(400,'Invalid request');
 const key=await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify','sign']);
 let problem='Test checkout processing failed.';
 const api=async(path,data)=>{
  problem='Check for unsupported characters in the test secret.';
  const auth=btoa(id+':'+secret);
  problem='Test gateway connection failed.';
  let timer;
  const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new DOMException('Timeout','TimeoutError')),20000)});
  try{
  const response=await Promise.race([deadline,fetch('https://api.razorpay.com/v1/'+path,{method:data?'POST':'GET',headers:{'Authorization':'Basic '+auth,'Content-Type':'application/json'},redirect:'manual',body:data?JSON.stringify(data):undefined})]);
  if(!response.ok){
   problem=({401:'Razorpay rejected test authentication (401). Check that the ID and secret belong to the same active test pair.',403:'Razorpay denied test API access (403).',400:'Razorpay rejected the test request (400).',429:'Razorpay test request limit reached.'})[response.status]||'Test gateway HTTP '+response.status;
   throw Error('Provider unavailable')
  }
  problem='Unable to process the test gateway response.';
  return await response.json()
  }catch(e){
   if(problem==='Test gateway connection failed.'){
    const message=String(e.message);
    const category=[/dns/i,/tls|ssl|certificate/i,/disconnected|connection reset/i,/not implemented|unsupported/i,/invalid url/i,/network/i,/blocked|forbidden/i,/internal error/i].findIndex(r=>r.test(message));
    const reason=['DNS','TLS','disconnected','unsupported option','URL','network','denied','internal'][category]||(e instanceof TypeError?'request type':'transport');
    problem='Test API unavailable ('+reason+').'
   }
   throw e
  }finally{clearTimeout(timer)}
 };
 const cookie='__Host-eqtest',flags='; Secure; HttpOnly; SameSite=Strict; Path=/';
 try{
  if(body.action==='order'){
   const order=await api('orders',{amount,currency,receipt:'eq_'+crypto.randomUUID(),notes:{product:'margin-audit-sandbox'}});
   if(!/^order_[a-zA-Z0-9]+$/.test(order.id)||order.amount!==amount||order.currency!==currency||order.status!=='created')return failure(502,'Unexpected order');
   const session=order.id+'.'+(Date.now()+1800000);
   const sig=hex(await crypto.subtle.sign('HMAC',key,encoder.encode('eq-test:'+session)));
   return json({id:order.id,key:id,amount,currency},200,{'Set-Cookie':cookie+'='+session+'.'+sig+'; Max-Age=1800'+flags})
  }
  const download=body.action==='download';
  if(!download&&body.action!=='verify')return failure(400,'Unknown action');
  const token=(request.headers.get('Cookie')||'').split(';').map(v=>v.trim()).find(v=>v.startsWith(cookie+'='))?.slice(cookie.length+1)||'';
  const parts=token.split('.');
  const [order,expires,mac]=parts;
  if(!/^order_[a-zA-Z0-9]+$/.test(order)||!/^\d{13}$/.test(expires)||Number(expires)<=Date.now())
   return failure(403,'Invalid or expired test session. Start a new simulation.');
  const payment=download?parts[3]:body.razorpay_payment_id;
  if(typeof payment!=='string'||!/^pay_[a-zA-Z0-9]+$/.test(payment))return failure(403,'Invalid payment reference.');
  if(download){
   if(parts.length!==4||!await verify(key,mac,'eq-sample-v1:'+order+'.'+expires+'.'+payment))
    return failure(403,'This browser has no valid download access.');
  }else if(parts.length!==3||!await verify(key,mac,'eq-test:'+order+'.'+expires)||order!==body.razorpay_order_id||!await verify(key,body.razorpay_signature,order+'|'+payment))
   return failure(403,'Verification failed or the test session expired.');
  const p=await api('payments/'+payment);
  if(p.id!==payment||p.order_id!==order||p.amount!==amount||p.currency!==currency||p.amount_refunded!==0||p.refund_status!=null)return failure(403,'Payment details do not match.');
  if(p.status!=='captured'||p.captured!==true)return failure(409,'Payment is not captured. Check test status before retrying verification.');
  if(download){
   if(Number(expires)<=Date.now())return failure(403,'Download access expired.');
   const sample=[
    'Demo SKU,Price INR,Unit cost INR,Fee percent,Profit INR,Margin percent,Target margin percent,Required price INR',
    'Tote,500,340,10,110,22,25,523.08',
    'Mug,400,200,12,152,38,25,317.47',
    'Notebook,200,190,8,-6,-3,25,283.59'
   ].join('\r\n')+'\r\n';
   return new Response(sample,{headers:{...headers,'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="everqube-sample-audit.csv"'}});
  }
  const until=Date.now()+900000;
  const proof=hex(await crypto.subtle.sign('HMAC',key,encoder.encode('eq-sample-v1:'+order+'.'+until+'.'+payment)));
  const grant=[order,until,proof,payment].join('.');
  return new Response('EVERQUBE TEST RECEIPT\nMargin Audit sandbox · INR 499\nSimulated only. No money collected. No product entitlement.\n',{headers:{...headers,'Content-Type':'text/plain; charset=utf-8','Content-Disposition':'attachment; filename="everqube-test-receipt.txt"','Set-Cookie':cookie+'='+grant+'; Max-Age=900'+flags}})
 }catch(e){return failure(502,['TimeoutError','AbortError'].includes(e.name)?'Test gateway timed out.':problem)}
}

