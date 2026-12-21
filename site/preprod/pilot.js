'use strict';
const by=id=>document.getElementById(id);
async function post(action,receipt={}){
 const res=await fetch('/preprod/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...receipt})});
 const data=await res.json();
 if(!res.ok)throw Error(data.status||'unavailable');
 return data;
}
const invite=location.hash.slice(1);
if(invite)history.replaceState(null,'',location.pathname);
by('claim').onclick=async()=>{
 by('claim').disabled=true;
 try{
  const a=await post('claim',{invite});
  if(!a.enabled)throw Error();
  location.reload();
 }catch{msg('Activation failed. Use the browser that first activated the invitation. Check that cookies are enabled.');by('claim').disabled=false}
};
post('connect').then(info=>{
 by('message').textContent=info.enabled?'Authorized for one order.':'Locked. Only the enrolled browser can use this checkout.';
 if(!info.enabled&&/^[0-9a-f]{48}$/.test(invite)){
  by('claim').hidden=false;
  msg('Activate once on this device. This step does not create an order or charge you.');
 }
 by('panel').hidden=!info.enabled;
}).catch(()=>by('message').textContent='Unable to check authorization. Checkout is locked.');
let busy=false,link;
const msg=text=>by('message').textContent=text;
const fail={none:'No order exists yet.',pending:'Payment is not confirmed. Recheck before paying again.',locked:'Order locked. Do not pay again.',refunded:'Refund recorded. Report access is closed.',review:'Under review. Do not pay again.',expired:'The test window has ended.'};
async function run(action,data={}){
 if(busy)return;
 busy=true;by('check').disabled=by('pay').disabled=true;
 by('report').hidden=true;
 if(link)URL.revokeObjectURL(link);
 msg('Checking with Razorpay…');
 try{
  const result=await post(action,data);
  if(result.amount!==100||result.currency!=='INR')throw Error();
  if(result.status==='captured'){
   by('pay').hidden=true;
   const csv=result.table.map(row=>row.join(',')).join('\r\n');
   link=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
   by('report').href=link;by('report').hidden=false;
   msg('₹1 captured and verified. Your sample CSV is ready. Settlement is checked separately.');
   return;
  }
  if(action!=='start'||result.status!=='checkout'||!/^rzp_live_[a-zA-Z0-9]+$/.test(result.key)||!/^order_[a-zA-Z0-9]+$/.test(result.order))throw Error();
  if(!window.Razorpay)await new Promise((ok,no)=>{
   const s=document.createElement('script');s.onload=ok;s.onerror=no;
   s.src='https://checkout.razorpay.com/v1/checkout.js';document.head.append(s)
  });
  msg('Live ₹1 order. Complete payment only once.');
  const receipt=await new Promise(resolve=>new window.Razorpay({
   key:result.key,order_id:result.order,currency:'INR',amount:100,name:'Everqube',
   description:'Internal sample report check · ₹1',modal:{ondismiss:()=>resolve(null)},handler:resolve
  }).open());
  if(!receipt){msg('Checkout closed. Recheck before retrying.');return}
  if(receipt.razorpay_order_id!==result.order)throw Error();
  busy=false;
  return await run('verify',{payment:receipt.razorpay_payment_id,signature:receipt.razorpay_signature});
 }catch(e){msg(fail[e.message]||'Unable to confirm. Use Recheck payment. Do not pay again.')}
 finally{busy=false;by('check').disabled=by('pay').disabled=false}
}
by('pay').onclick=()=>run('start');
by('check').onclick=()=>run('restore');
