'use strict';
const el=id=>document.getElementById(id);
const say=text=>el('status').textContent=text;
let busy=false;
async function call(action,data={}){
 const r=await fetch('/api/account',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...data}),cache:'no-store'});
 if(!r.ok)throw Error(String(r.status));
 return r.json();
}
async function run(fn){
 if(busy)return;
 busy=true;
 const buttons=document.querySelectorAll('button');
 buttons.forEach(b=>b.disabled=true);
 try{await fn()}catch(e){
  if(e.message==='401'){clear();el('login').hidden=false;el('existing').open=true}
  say(({'401':'Sign in again or check your email and password.','400':'Check your entries and try again.','409':'Could not link this pass. Check its payment status or an existing account link before paying again.','429':'Too many attempts. Please wait before trying again.','404':'Pass not found. Check your saved code.'})[e.message]||'Account service unavailable. Your local dashboard and recovery file still work.');
 }finally{busy=false;buttons.forEach(b=>b.disabled=false)}
}
function clear(){
 for(const id of ['sign','profile','linkPass'])el(id).reset();
 for(const id of ['identity','usage','totals'])el(id).textContent='';
 el('stats').hidden=el('member').hidden=el('login').hidden=true;
}
async function load(){
 clear();
 const me=await call('me');
 if(!me.email){
  el('login').hidden=false;el('google').hidden=!me.google;
  el('help').hidden=el('emailLink').hidden=!me.mail;
  el('existing').open=!me.mail;
  say(location.search.includes('retry')?'That sign-in link could not be verified. Request a fresh one.':'You can also use the free planner without signing in.');
  return;
 }
 el('member').hidden=false;
 el('identity').textContent=me.email;
 el('name').value=me.profile?.display_name||'';
 el('currency').value=me.profile?.currency||'INR';
 el('margin').value=me.profile?.margin??20;
 el('linkPass').hidden=me.linked;el('linked').hidden=!me.linked;
 if(me.stats){el('stats').hidden=false;el('totals').textContent=me.stats.linked+' linked passes · '+me.stats.marked_active+' marked active in the ledger. Excludes unlinked orders.'}
 say('Signed in. Sign out before leaving a shared device.');
 if(me.linked){
  const p=await call('restore').catch(()=>null);
  el('usage').textContent=p?.status==='active'?p.remaining+' exports left · Expires '+new Date(p.expires*1000).toLocaleString():'Unable to confirm pass status. Keep your recovery file and contact support before paying again.';
 }
}
el('google').onclick=()=>run(async()=>location.assign((await call('google')).url));
el('sign').onsubmit=e=>{
 e.preventDefault();
 const email=el('email').value.trim(),password=el('password').value;
 el('password').value='';
 run(async()=>{
  if(e.submitter===el('emailLink')){
   await call('email',{email});say('Check your inbox. Open the newest link here within 15 minutes.');return;
  }
  if(!password)return say('Enter your account password.');
  await call('password',{email,password});await load();
 });
};
el('profile').onsubmit=e=>{
 e.preventDefault();
 run(async()=>{await call('save',{name:el('name').value.trim(),currency:el('currency').value,margin:Number(el('margin').value)});say('Seller preferences saved.')});
};
el('linkPass').onsubmit=e=>{
 e.preventDefault();
 const code=el('code').value.trim();el('code').value='';
 run(async()=>{await call('link',{code});await load()});
};
for(const action of ['unlink','remove','logout'])el(action).onclick=()=>run(async()=>{
 if(action!=='logout'&&!confirm('Keep your recovery file. Continue with this change?'))return;
 await call(action);await load();
});
window.addEventListener('pagehide',clear);
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
run(load);
