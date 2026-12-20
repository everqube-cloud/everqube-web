'use strict';
const el=id=>document.getElementById(id);
const say=s=>el('status').textContent=s;
const hex=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');
let url,revision=0,busy=false,ready=false;
function invalidate(){
 revision++;
 if(url)URL.revokeObjectURL(url);
 el('output').hidden=true;el('list').replaceChildren();el('save').removeAttribute('href');
 el('notice').textContent='';el('preview').onclick=null;
}
function reset(){
 invalidate();el('work').hidden=true;el('plans').hidden=!ready;
 say('Recheck your saved pass before creating a test order.');
}
function fresh(){el('code').value=hex(crypto.getRandomValues(new Uint8Array(32)));reset()}
el('new').onclick=fresh;el('code').oninput=reset;
for(const id of ['source','rate','discount','margin'])el(id).oninput=invalidate;
el('fields').onsubmit=e=>e.preventDefault();
async function call(data){
 const r=await fetch('/api/pass-test',data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,code:el('code').value.trim()})}:{});
 const a=await r.json();
 if(!r.ok)throw Error(a.status||'check');
 return a;
}
function active(a){
 if(a.status!=='active')throw Error('check');
 el('plans').hidden=true;el('work').hidden=false;
 say(a.days+'-day test pass · '+a.remaining+' exports left · Expires '+new Date(a.expires*1000).toLocaleString());
}
async function task(fn){
 if(busy||!ready)return;
 busy=true;
 const controls=['new','code','restore','short','long','export'];
 controls.forEach(id=>el(id).disabled=true);
 try{await fn()}catch(e){
  reset();say(({pending:'Waiting for capture. Use Restore or recheck.',refunded:'Test access suspended after refund.',limit:'Export limit reached. Restore the pass to reprint a previous report.',invalid:'Check the catalog, rates and margin. No export used.'})[e.message]||'Could not confirm access. Check the test code and retry without paying again.');
 }finally{controls.forEach(id=>el(id).disabled=false);busy=false}
}
el('restore').onclick=()=>task(async()=>active(await call({action:'restore'})));
async function checkout(plan){
 if(!/^[a-f0-9]{64}$/.test(el('code').value.trim()))throw Error('code');
 say('Checking test order…');
 const o=await call({action:'start',plan});
 if(o.status==='active')return active(o);
 if(o.status!=='checkout'||!o.key.startsWith('rzp_test_')||o.currency!=='INR'||o.amount!==(plan==='planner-in30-v1'?19900:49900))throw Error();
 if(!window.Razorpay)await new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://checkout.razorpay.com/v1/checkout.js';script.onload=resolve;script.onerror=reject;document.head.append(script);
 });
 await new Promise((resolve,reject)=>{
  let submitted=false;
  new window.Razorpay({key:o.key,amount:o.amount,currency:o.currency,order_id:o.order,name:'Everqube',description:'Sale Planner Pro · Test only',
   modal:{ondismiss(){if(!submitted){say('Test checkout closed. Keep your code to resume.');resolve()}}},
   handler(receipt){
    submitted=true;
    call({action:'verify',payment:receipt.razorpay_payment_id,signature:receipt.razorpay_signature}).then(active).then(resolve,reject);
   }
  }).open();
 });
 // Remove the gateway script and its environment before opening the CSV editor.
 if(!el('work').hidden){sessionStorage.setItem('test-resume',el('code').value);location.reload()}
}
for(const [id,plan] of [['short','planner-in30-v1'],['long','planner-in90-v1']])el(id).onclick=()=>task(()=>checkout(plan));
el('export').onclick=()=>task(async()=>{
 invalidate();const stamp=revision;
 let table,csv;
 try{
  table=TestReport.create({unit:'INR',csv:el('source').value,rate:el('rate').value,discount:el('discount').value,margin:el('margin').value});
  csv=TestReport.serialize(table);
 }catch{say('Correct the CSV and numeric inputs. No credit used.');return}
 const fingerprint=hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(csv)));
 if(stamp!==revision)return;
 const a=await call({action:'export',digest:fingerprint});
 active(a);
 if(stamp!==revision)return;
 url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));el('save').href=url;
 const fields=[];
 for(const row of table.slice(1)){
  if(row.at(-1)!=='Meets target')continue;
  const label=document.createElement('label'),input=document.createElement('input');
  input.maxLength=80;input.placeholder='Public name or leave blank to omit';
  label.append(row[0]+' · INR '+row[6],input);el('list').append(label);fields.push([input,'INR '+row[6]]);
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
fresh();
call().then(a=>{
 ready=a.ready===true;
 if(!ready)return say('Test checkout disabled.');
 const resume=sessionStorage.getItem('test-resume');
 if(resume){sessionStorage.removeItem('test-resume');el('code').value=resume;return el('restore').click()}
 el('plans').hidden=false;say('Test mode only. Save your code before continuing.');
}).catch(()=>say('Test service unavailable.'));
