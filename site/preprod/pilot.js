'use strict';
const by=id=>document.getElementById(id);
async function post(action,receipt={}){
 const res=await fetch('/preprod/session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...receipt})});
 const data=await res.json();
 if(!res.ok)throw Error(data.status||'unavailable');
 return data;
}
post('connect').then(info=>{
 by('message').textContent=info.enabled?'Authorized for one order.':'Locked. This browser is not authorized. Browser fingerprint for approval';
 by('finger').textContent=info.enabled?'':info.fingerprint;
 by('panel').hidden=!info.enabled;
}).catch(()=>by('message').textContent='Unable to check authorization. Checkout is locked.');
