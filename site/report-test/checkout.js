'use strict';
const el=id=>document.getElementById(id),say=text=>el('status').textContent=text;
const api=async data=>{
 const r=await fetch('/api/report-test',data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{});
 if(!r.ok){
  const data=await r.json().catch(()=>({}));
  throw Error(data.code||'request')
 }
 return r.json()
};
const unlock=()=>{el('fields').disabled=false;el('pay').disabled=false};
api().then(s=>{
 if(!s.ready){say('Sandbox disabled. Preview test keys and the test switch are required.');return}
 unlock();say('Test mode only. No real charges.')
}).catch(()=>say('Sandbox unavailable.'));
function deliver(table,csv){
 const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
 el('save').href=url;
 for(const [i,row] of table.entries()){
  const tr=document.createElement('tr');
  for(const text of row){
   const cell=document.createElement(i?'td':'th');cell.textContent=text;tr.append(cell)
  }
  el('rows').append(tr)
 }
 el('print').onclick=()=>window.print();
 el('result').hidden=false;el('pay').hidden=true;say('Test payment verified. Save your report before closing this tab.');
 el('result').scrollIntoView()
}
el('pay').onclick=async()=>{
 el('pay').disabled=el('fields').disabled=true;
 let table,csv;
 try{
  table=TestReport.create({csv:el('source').value,...Object.fromEntries(['unit','rate','discount','margin'].map(k=>[k,el(k).value]))});
  csv=TestReport.serialize(table)
 }catch(e){say(e.message);unlock();return}
 try{
  say('Preparing test checkout…');
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(csv))),n=>n.toString(16).padStart(2,'0')).join('');
  if(!window.Razorpay)await new Promise((resolve,reject)=>{
   const s=document.createElement('script');s.onload=resolve;s.onerror=()=>reject(Error('script'));s.src='https://checkout.razorpay.com/v1/checkout.js';document.head.append(s)
  });
  const o=await api({action:'start',digest});
  if(!o.key.startsWith('rzp_test_')||o.amount!==19900||o.currency!=='INR')throw Error();
  let submitted=false;
  new window.Razorpay({key:o.key,order_id:o.order,amount:19900,currency:'INR',name:'Everqube',description:'Sale Planner · TEST',
   modal:{ondismiss(){if(!submitted){say('Test checkout closed.');unlock()}}},
   handler(receipt){
    submitted=true;
    const verify=async()=>{
     el('retry').hidden=true;say('Verifying test payment…');
     try{
      const result=await api({action:'verify',digest,order:o.order,payment:receipt.razorpay_payment_id,signature:receipt.razorpay_signature});
      if(result.ok!==true||result.digest!==digest)throw Error();
      deliver(table,csv)
     }catch{say('Payment unconfirmed. Recheck without starting another order.');el('retry').hidden=false}
    };
    el('retry').onclick=verify;verify()
   }
  }).open()
 }catch(e){
  const hints=new Map([
   ['script','Razorpay checkout script failed to load.'],
   ['auth','Razorpay rejected the sandbox credentials.'],
   ['currency','Razorpay rejected the currency or international payment request.'],
   ['limit','Test order limit reached. Try later.'],
   ['rejected','The gateway rejected the test order details.'],
   ['gateway','The gateway returned an error.'],
   ['network','The server could not reach the gateway.'],
   ['request','The preview rejected the order request.']
  ]);
  say(hints.get(e.message)||'Checkout could not open in this browser.');unlock()
 }
};
