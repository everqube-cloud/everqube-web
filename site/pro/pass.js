'use strict';
const el=id=>document.getElementById(id);
const say=s=>el('status').textContent=s;
const hex=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');
let linkedPass=false;
let generation=0, markets=[],url,revision=0,busy=false,ready=false;
function invalidate(){
 revision++;
 if(url)URL.revokeObjectURL(url);
 el('output').hidden=true;el('list').replaceChildren();el('save').removeAttribute('href');
 el('notice').textContent='';el('preview').onclick=null;
}
function reset(){
 invalidate();el('work').hidden=true;el('plans').hidden=!ready||!markets.length;
 say('Restore your existing pass before starting a new one.');
}
function fresh(){if(!el("work").hidden)wipe();sessionStorage.removeItem('eq-resume');el('code').value=hex(crypto.getRandomValues(new Uint8Array(32)));reset()}
el('new').onclick=()=>{
 try{sessionStorage.setItem('eq-check','1');sessionStorage.removeItem('eq-check')}catch{return say('Allow session storage to start checkout.')}
 if(el('code').value&&!confirm('This replaces the current code in this tab. Make sure you have saved the previous one.'))return;
 fresh();
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([el('code').value+'\n'],{type:'text/plain'}));link.download='everqube-pass-'+Date.now()+'.txt';link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),30000);
 el('offers').hidden=true;
 el('proof').hidden=false;el('proofFile').value='';el('proofCode').value='';
 say('Select the file you just saved or paste its code to confirm you can restore access.');
};
el('proofFile').onchange=async()=>{
 const file=el('proofFile').files[0];
 if(!file)return;
 el('proofCode').value='';el('offers').hidden=true;
 if(file.size>128)return say('Choose your Everqube recovery file.');
 try{
  const stamp=generation;
  const code=(await file.text()).trim();
  if(generation!==stamp)return;
  if(code!==el('code').value)return say('File does not match. Please use the most recent download.');
  el('proofCode').value=code;el('proofCode').oninput();
 }catch{say('Paste your recovery code instead.')}
};
el('proofCode').oninput=()=>{
 const match=el('proofCode').value.trim()===el('code').value&&el('code').value.length===64;
 el('offers').hidden=!match;say(match?'Recovery code confirmed. Choose your pass.':'Paste all 64 characters from the saved file.');
};
el('code').oninput=()=>{const value=el('code').value;if(!el('work').hidden)wipe();el('code').value=value;sessionStorage.removeItem('eq-resume');el('proofCode').value=el('proofFile').value='';reset();el('offers').hidden=true;el('proof').hidden=true};
for(const id of ['unit','source','rate','discount','margin'])el(id).oninput=invalidate;
el('fields').onsubmit=e=>e.preventDefault();
async function call(data,code=el('code').value.trim()){
 const started=generation;
 const r=await fetch(data&&linkedPass?'/api/account':'/api/planner',data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(linkedPass?data:{...data,code})}:{});
 const a=await r.json();
 if(started!==generation)throw Error("stale");
 if(!r.ok)throw Error(a.status||'check');
 return a;
}
let touched=Date.now();
function checkSession(event){
 if(el('work').hidden)return;
 if(Date.now()-touched>=300000){
  wipe();say('Session locked after five minutes. Restore with your saved code.');
 }else if(event) touched=Date.now();
}
for(const kind of ['pointerdown','keydown','input','wheel'])window.addEventListener(kind,checkSession,true);
setInterval(checkSession,10000);
function active(a){
 touched=Date.now();
 if(a.status!=='active')throw Error('check');
 el('plans').hidden=true;el('work').hidden=false;el('offers').hidden=true;el('proof').hidden=true;
 el('proofCode').value='';
 el('clear').hidden=false;
 say(a.days+'-day pass · '+a.remaining+' exports left · Expires '+new Date(a.expires*1000).toLocaleString());
}
async function task(fn){
 if(busy||!ready)return;
 busy=true;
 const controls=['proofFile','proofCode','new','code','restore','short','long','usd30','usd90','export','upload','clear','source','rate','margin','discount','unit'];
 controls.forEach(id=>el(id).disabled=true);
 const started=generation;
 try{await fn()}catch(e){
  if(started!==generation)return;
  if(!el('work').hidden&&!['invalid','limit','unavailable'].includes(e.message))wipe();
  if(!['invalid','limit','unavailable'].includes(e.message))reset();say(({review:'This payment is under review. Keep your access code private and contact support. Do not pay again.',unavailable:'Payment verification is temporarily unavailable. Retry with your saved code. Do not pay again.',different:'An order already exists for another plan. Restore the original order.',limited:'Too many requests. Please wait ten minutes.',closed:'Checkout is closed.',pending:'Payment is pending. Recheck before paying again.',refunded:'Access suspended after refund.',limit:'Export limit reached. Restore the pass to reprint a previous report.',invalid:'Check the catalog, rates and margin. No export used.'})[e.message]||'Could not confirm access. Check the access code and retry without paying again.');
 }finally{controls.forEach(id=>el(id).disabled=false);busy=false}
}
el('restore').onclick=()=>task(async()=>{
 if(!/^[a-f0-9]{64}$/.test(el('code').value.trim()))return say('Enter the 64-character code from your saved file.');
 const a=await call({action:'restore'});
 if(window.Razorpay)return resume();
 active(a);
});
function resume(code=el('code').value){sessionStorage.setItem('eq-resume',code);location.reload()}
async function checkout(plan){
 if(!/^[a-f0-9]{64}$/.test(el('code').value.trim()))throw Error('code');
 say('Checking order…');
 if(el('proofCode').value.trim()!==el('code').value)throw Error();
 const pass=el('code').value,session=generation;
 const o=await call({action:'start',plan});
 if(o.status==='active')return window.Razorpay?resume():active(o);
 if(o.status!=='checkout'||typeof o.order!=='string'||!/^order_[A-Za-z0-9]+$/.test(o.order)||!o.key.startsWith('rzp_live_')||o.currency!==offers[plan][0]||o.amount!==offers[plan][1])throw Error();
 // Keep the recovery file and code out of the checkout DOM.
 el('code').value=el('proofCode').value=el('proofFile').value='';
 el('proof').hidden=el('offers').hidden=true;
 if(!window.Razorpay)await new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://checkout.razorpay.com/v1/checkout.js';script.onload=resolve;script.onerror=reject;document.head.append(script);
 });
 await new Promise((resolve,reject)=>{
  let submitted=false;
  new window.Razorpay({key:o.key,amount:o.amount,currency:o.currency,order_id:o.order,name:'Everqube',description:'Sale Planner Pro · '+(plan.includes('30')?'30':'90')+' days',
   modal:{ondismiss(){if(!submitted){submitted=true;say('Checkout closed. Keep your code to resume.');resolve()}}},
   handler(receipt){
    if(submitted||generation!==session)return;
    submitted=true;
    if(receipt?.razorpay_order_id!==o.order){reject(Error('check'));return}
    call({action:'verify',payment:receipt.razorpay_payment_id,signature:receipt.razorpay_signature},pass).then(a=>{if(a.status!=='active')throw Error();resume(pass)}).then(resolve,reject);
   }
  }).open();
 });
}
const offers={'planner-in30-v1':['INR',19900,'short'],'planner-in90-v1':['INR',49900,'long'],'planner-us30-v1':['USD',399,'usd30'],'planner-us90-v1':['USD',900,'usd90']};
for(const [plan,[,,id]] of Object.entries(offers))el(id).onclick=()=>task(()=>checkout(plan));
el('export').onclick=()=>task(async()=>{
 invalidate();const stamp=revision;
 let prepared;
 try{prepared=prepareReport()}catch(e){say(e.message+' No credit used.');return}
 const {input,names}=prepared;
 const a=await call({action:'export',input});
 if(stamp!==revision)return;
 active(a);
 const table=a.table;
 for(const row of table.slice(1))row[0]=names[Number(row[0])];
 const csv=serialize(table);
 url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));el('save').href=url;
 const fields=[];
 for(const row of table.slice(1)){
  if(row.at(-1)!=='Meets target')continue;
  const label=document.createElement('label'),input=document.createElement('input');
  input.maxLength=80;input.placeholder='Public name or leave blank to omit';
  label.append(row[0]+' · '+row[1]+' '+row[6],input);el('list').append(label);fields.push([input,row[1]+' '+row[6]]);
 }
 el('preview').disabled=!fields.length;
 el('notice').textContent=fields.length?'':'No products meet the target.';
 el('preview').onclick=()=>{
  const items=fields.map(([field,price])=>[field.value.trim(),price]).filter(([name])=>name);
  if(!items.length||new Set(items.map(([n])=>n.toLowerCase())).size!==items.length){el('notice').textContent='Use distinct names for the items to include.';return}
  el('notice').textContent='';showPriceList(el('shop').value.trim(),items);
 };
 el('output').hidden=false;
});
function wipe(){
 linkedPass=false;
 generation++;
 invalidate();
 el('fields').reset();
 el('clear').hidden=true;
 for(const id of ['code','proofCode','proofFile','source','upload','shop'])el(id).value='';
 el('work').hidden=el('proof').hidden=el('offers').hidden=true;
}
window.addEventListener('pagehide',wipe);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
el('clear').onclick=()=>{sessionStorage.removeItem('eq-resume');wipe();location.reload()};
el('upload').onchange=async()=>{
 const file=el('upload').files[0];if(!file)return;
 invalidate();const version=revision;
 el('source').value='';
 if(file.size>1000000)return say('Use a CSV up to 1 MB.');
 try{const raw=await file.text();if(revision===version)el('source').value=raw}
 catch{say('Could not read the file. Paste your CSV instead.')}
};
call().then(a=>{
 ready=a.ready===true;
 if(!ready)return say('Pass service unavailable.');
 if(!Array.isArray(a.markets)||a.markets.some(c=>c!=='USD'&&c!=='INR'))throw Error();
 markets=a.markets;
 el('billing').textContent=markets.map(c=>c==='INR'?'India · ₹199 for 30 days or ₹499 for 90 days':'International · US$3.99 for 30 days or US$9 for 90 days').join(' / ');
 const query=new URLSearchParams(location.search),term=query.get('days'),requested=query.get('currency');
 const selected=Object.keys(offers).find(k=>offers[k][0]===requested&&['30','90'].includes(term)&&k.endsWith(term+'-v1'));
 const blocked=selected&&!markets.includes(requested);
 el('access').hidden=false;
 for(const [plan,[currency,,id]] of Object.entries(offers)){
  el(id).hidden=!markets.includes(currency)||!!selected&&selected!==plan;
 }
 if(selected){
  el('billing').textContent=blocked?'This pass is unavailable.':('Your choice · '+el(offers[selected][2]).textContent+' · '+term+' exports');
  if(blocked)markets=[];
 }
 if(query.get('linked')==='1')return task(async()=>{
  linkedPass=true;
  try{active(await call({action:'restore'}))}
  catch(e){linkedPass=false;throw e}
 });
 let code;try{code=sessionStorage.getItem('eq-resume');sessionStorage.removeItem('eq-resume')}catch{}
 if(code){el('clear').hidden=false;el('code').value=code;return el('restore').click()}
 el('plans').hidden=!markets.length;say(blocked?'This currency is unavailable. See prices or restore an existing pass.':markets.length?'Save your access code before paying, or restore an existing pass.':'Checkout closed. Existing passes can still be restored.');
}).catch(()=>say('Pass service unavailable.'));
