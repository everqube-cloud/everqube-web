// Count one request per action per page load in Cloudflare HTTP analytics.
// Never copy form fields, referrers, URL parameters or browser identifiers.
(()=>{
 if(location.origin!=='https://everqube.com'||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 const sent=new Set();
 function count(action){
  if(sent.has(action))return;
  sent.add(action);
  fetch('/signals/'+action+'.txt',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{})
 }
 // The bulk preview sets its destination only after a custom report is ready.
 for(const link of document.querySelectorAll('a[href^="/pro/?currency="], #proNotify')){
  link.addEventListener('click',()=>{
   if(link.getAttribute('href')?.startsWith('/pro/?currency='))count('interest')
  })
 }
 const source=document.getElementById('source');
 if(source){
  const report=document.getElementById('report');
  new MutationObserver(()=>{
   if(!report.hidden&&source.value.trim()!==source.defaultValue.trim()){
    count('custom');
    if(report.dataset?.bulk==='yes')count('bulk')
   }
  }).observe(report,{attributes:true,attributeFilter:['hidden']})
 }
 document.getElementById('compose')?.addEventListener('submit',()=>{
  if(document.getElementById('topic').value==='Sale Planner availability'&&document.getElementById('note').value.trim())count('draft')
 })
})();
