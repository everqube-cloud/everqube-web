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
 const link=document.querySelector('a[href="/contact/?topic=sale"]');
 link?.addEventListener('click',()=>count('interest'));
 document.querySelector('a[href="/contact/?topic=india"]')?.addEventListener('click',()=>count('india-interest'));
 const source=document.getElementById('source');
 if(source){
  const report=document.getElementById('report');
  new MutationObserver(()=>{
   if(!report.hidden&&source.value.trim()!==source.defaultValue.trim())count(location.pathname==='/in/'?'india-custom':'custom')
  }).observe(report,{attributes:true,attributeFilter:['hidden']})
 }
 document.getElementById('compose')?.addEventListener('submit',()=>{
  if(document.getElementById('topic').value==='India Sale Planner launch request'&&document.getElementById('note').value.trim())count('india-draft');
  if(document.getElementById('topic').value==='Sale Planner launch request'&&document.getElementById('note').value.trim())count('draft')
 })
})();
