'use strict';
let projects=[{}],pass='';
const paidNotice='Paid Prep access is not on sale yet. Seller passes do not unlock Prep. Your work stays on this page.';
async function permitted(action,extra={}){
 const endpoint='/api/prep';
 const check=await fetch(endpoint,{cache:'no-store',credentials:'omit',redirect:'error'});
 if(!check.ok||(await check.json()).enabled!==true)throw Error('closed');
 if(!pass)throw Error('code');
 const res=await fetch(endpoint,{method:'POST',cache:'no-store',redirect:'error',credentials:'omit',headers:{'Content-Type':'application/json',Authorization:'Bearer '+pass},body:JSON.stringify({action,...extra})});
 if(!res.ok){if([401,403].includes(res.status)){pass='';throw Error('code')}throw Error('closed')}
 return res.json()
}
function showError(el,e,again){
 el.className='fail';el.textContent=paidNotice;
 if(e.message==='code'){
  el.innerHTML='<label>Verified Prep pass required<input type="password" maxlength="64" autocomplete="off" placeholder="Private Prep access code"></label><button type="button">Verify pass</button> <small>Seller passes cannot be used here.</small>';
  el.querySelector('button').onclick=()=>{const input=el.querySelector('input');if(!/^[a-f0-9]{64}$/.test(input.value.trim())){input.setCustomValidity('Enter the complete Prep code.');input.reportValidity();input.oninput=()=>input.setCustomValidity('');return}pass=input.value.trim();input.value='';again()}
 }
}
async function paidExport(type){
 const msg=$('paidMessage');msg.textContent='Checking pass…';msg.className='';
 try{
  const {sheet}=await permitted(type);
  if(!msg.isConnected||!sheet)return;
  const out=document.createElement('div');
  if(type==='resume')out.append($('sheet').cloneNode(true));
  else for(const node of main.querySelectorAll('h1,.paper,article,div.box'))out.append(node.cloneNode(true));
  out.querySelectorAll('button,select,input,textarea,form').forEach(n=>n.remove());
  out.querySelectorAll('details').forEach(n=>n.open=true);
  const file=new Blob([sheet,out.innerHTML,'</body></html>'],{type:'text/html;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='Everqube-'+type+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  msg.textContent='Open the downloaded document and use Print → Save as PDF.';
 }catch(e){if(msg.isConnected)showError(msg,e,()=>paidExport(type))}
}
function premium(){
 view(`<div class="narrow"><div class="tag">Paid practice · Advanced</div><h1>Tricky interview cases</h1><p>Each topic has six interview cases and 94 variations with changing inputs. Explain the result, then compare your answer and tackle the follow-up.</p>
 <div class="box"><label>Technology <select id="premiumTopic">${catalog.map(([k,,title])=>`<option value="${k}" ${k===id?'selected':''}>${title}</option>`).join('')}</select></label>
 <label>Exercise (1–100) <input id="num" type="number" min="1" max="100" value="1" required></label>
 <button class="primary" id="openCase">Open paid exercise</button> <button id="forget">Clear pass</button>
 <p id="paidMessage" role="status">Paid checkout is closed during this preview. Free quizzes remain available.</p></div><div id="case"></div><a href="#topic/${id}" id="free">Use free practice instead →</a></div>`);
 const msg=$('paidMessage'),container=$('case');let seq=0;
 function clear(){seq++;container.replaceChildren();msg.className='';msg.textContent='';id=$('premiumTopic').value;$('free').href='#topic/'+id}
 $('forget').onclick=()=>{pass='';clear();msg.textContent='Code cleared.'};$('num').oninput=clear;$('premiumTopic').onchange=clear;
 async function open(){
  if(!$('num').reportValidity())return;
  clear();const here=seq;msg.textContent='Checking pass…';
  try{
   const {row:r}=await permitted('question',{topic:id,number:+$('num').value});
   if(!msg.isConnected||here!==seq)return;msg.textContent='';
   container.innerHTML=`<section class="box"><div class="tag">${esc(r.kind)} · ${esc(r.title)}</div><h2>${esc(r.question)}</h2><textarea aria-label="Your reasoning" rows="4"></textarea><details><summary>Short answer</summary><p>${esc(r.short)}</p></details><details><summary>Detailed reasoning</summary><p>${esc(r.detail)}</p><b>Follow-up</b><p>${esc(r.follow)}</p></details><button id="nextCase">Next exercise</button></section>`;
   $('nextCase').onclick=()=>{$('num').value=r.number%100+1;open()}
  }catch(e){if(msg.isConnected&&here===seq)showError(msg,e,open)}
 }
 $('openCase').onclick=open
}
let layout=0;
const layouts=[
 ['Classic','Balanced, experience first','classic',[3,5,4,8,6,7]],
 ['Graduate','Education and projects first','grad',[6,8,4,5,7,3]],
 ['Engineer','Skills and technical projects first','engineer',[4,8,5,3,7,6]],
 ['Lead','Summary and experience first','lead',[3,5,8,7,4,6]]
];
function builder(){
 const fields=['Full name','Role or headline','Email · phone · portfolio','Professional summary','Technical skills','Experience','Education','Certifications'];
 const labels=['Project name','Your role and dates','Technologies','Problem and your contribution','Result and evidence'];
 const input=(label,area)=>'<label>'+label+(area?'<textarea rows="3"></textarea>':'<input>')+'</label>';
 view(`<div class="bar"><h1>Resume studio</h1><button id="expand">Expand preview</button></div><p>Live preview · Local to this tab. No autosave. Reloading clears your draft. Paid downloads are closed in this preview.</p>
 <div class="templates" role="group" aria-label="Resume templates">${layouts.map(([name,hint,style],i)=>`<button data-design="${i}" aria-pressed="${i===layout}"><span aria-hidden="true" class="mini ${style}"><i></i><i></i><i></i></span><strong>${name}</strong><small>${hint}</small></button>`).join('')}</div>
 <small>All templates include a free live preview. Every download requires a paid Prep pass.</small>
 <div class="resume"><form autocomplete="off"><div id="personal">${fields.map((f,i)=>input(f,i>2)).join('')}</div>
 <h2>Projects</h2><small>Use a real example. State your decision and the outcome you can defend.</small><div id="projects"></div>
 <button type="button" id="add">+ Add project</button><div class="row"><button type="button" id="print" class="primary">Download resume · Paid</button><button type="button" id="erase">Clear draft</button></div><div id="paidMessage" role="status"></div></form>
 <section class="sheet" id="sheet" aria-label="Live resume preview"></section></div>`);
 const form=main.querySelector('form');form.onsubmit=e=>e.preventDefault();
 const para=v=>v?.trim()?'<p>'+esc(v)+'</p>':'';
 function draw(which){
  const part=i=>draft[i]?.trim()?'<h3>'+fields[i]+'</h3>'+para(draft[i]):'';
  const list=projects.map((p,i)=>Object.values(p).some(x=>x.trim())?`<div id="pr${i}"><h4>${esc(p[0]||'Project '+(i+1))}</h4>${para([p[1],p[2]].filter(Boolean).join(' · '))}${para(p[3])}${para(p[4])}</div>`:'').join('');
  const projectBlock=list?'<h3>Projects</h3>'+list:'';
  const sheet=$('sheet');
  sheet.dataset.layout=layouts[layout][2];
  const content=(draft[0]?'<h2>'+esc(draft[0])+'</h2>':'')+para(draft[1])+para(draft[2])+layouts[layout][3].map(i=>i===8?projectBlock:part(i)).join('');
  const sample=['','','','Builds accessible tools for small businesses.','Java · SQL · Git','Developer intern · Tested import failures and added retry checks.','BSc Computer Science · 2026','',''];
  sheet.innerHTML=content||'<small>Sample · Start typing to replace</small><h2>Sam Kapoor</h2><p>Software Developer</p>'+layouts[layout][3].map(i=>i===8?'<h3>Projects</h3><h4>Stock tracker</h4><p>Detected duplicate imports using a unique order key.</p>':sample[i]?'<h3>'+fields[i]+'</h3>'+para(sample[i]):'').join('');
  const el=$('pr'+which);if(el)$('sheet').scrollTop=el.offsetTop-$('sheet').offsetTop-20
 }
 function edit(){
  $('projects').innerHTML=projects.map((_,i)=>`<fieldset><legend>Project ${i+1}</legend>${labels.map((f,j)=>input(f,j>2)).join('')}<div class="row"><button type="button" data-up ${i?'':'disabled'}>Move up</button><button type="button" data-remove>Remove</button></div></fieldset>`).join('');
  main.querySelectorAll('fieldset').forEach((field,i)=>{
   field.querySelectorAll('input,textarea').forEach((el,j)=>{el.value=projects[i][j]||'';el.oninput=()=>{projects[i][j]=el.value;draw(i)}});
   field.querySelector('[data-up]').onclick=()=>{[projects[i-1],projects[i]]=[projects[i],projects[i-1]];edit();draw(i-1)};
   field.querySelector('[data-remove]').onclick=()=>{if(!Object.values(projects[i]).some(Boolean)||confirm('Remove this project?')){projects.splice(i,1);edit();draw()}}
  })
 }
 $('expand').onclick=()=>{const big=$('sheet').classList.toggle('expanded');$('expand').textContent=big?'Compact preview':'Expand preview';if(big)$('sheet').scrollIntoView({block:'start'})};
 $('add').onclick=()=>{projects.push({});edit();$('projects').lastElementChild.querySelector('input').focus()};
 $('personal').querySelectorAll('input,textarea').forEach((e,i)=>{e.value=draft[i]||'';e.oninput=()=>{draft[i]=e.value;draw();$('sheet').scrollTop=i>5?$('sheet').scrollHeight:0}});
 main.querySelectorAll('[data-design]').forEach((btn,i)=>btn.onclick=()=>{
  layout=i;main.querySelectorAll('[data-design]').forEach((el,j)=>el.setAttribute('aria-pressed',i===j));draw();$('sheet').scrollTop=0
 });
 edit();draw();
 $('erase').onclick=()=>{if(confirm('Clear all resume fields and projects?')){projects=[{}];draft={};builder()}};
 $('print').onclick=()=>{if(!draft[0]?.trim()||!draft[2]?.trim())$('paidMessage').textContent='Add your name and contact details first.';else paidExport('resume')}
}
window.addEventListener('pagehide',()=>{pass='';silence();$('case')?.replaceChildren()});
