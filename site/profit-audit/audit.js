'use strict';
(()=>{
 const el=id=>document.getElementById(id),data=el('data'),file=el('file'),goal=el('goal'),sample=data.defaultValue;
 const body=document.querySelector('#preview tbody');
 let seq=0,busy=false;
 const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:2,minimumFractionDigits:2});
 function amount(n){
  const abs=n<0n?-n:n;
  if(abs>0n&&abs<10000n)return n<0n?'−<0.01':'<0.01';
  const cents=(abs+5000n)/10000n;
  return (n<0n?'−':'')+(cents/100n).toLocaleString('en-US')+'.'+String(cents%100n).padStart(2,'0');
 }
 function invalidate(msg='Run the audit to see updated results.'){
  el('mode').textContent=msg;el('notice').textContent='';el('metrics').hidden=true;el('preview').hidden=true;body.replaceChildren();
  for(const key of ['loss','net','sales','impact','margin','tip','basis','slice'])el(key).textContent='';
  for(const s of el('labels').children)s.textContent='';
  for(const s of el('bar').children)s.style.width='0%';
 }
 function run(){
  if(busy)return;
  invalidate();
  try{
   const input=ProfitAudit.parse(data.value),r=ProfitAudit.audit(input,goal.value);
   const count=input.length,example=data.value===sample;
   el('mode').textContent=(example?'Example':'Your audit')+' · '+count+(count===1?' product':' products');
   el('loss').textContent=amount(r.loss);el('sales').textContent=amount(r.sales);
   el('net').textContent=amount(r.net);el('margin').textContent=number.format(Number(r.net)/Number(r.sales)*100)+'%';
   el('impact').textContent=r.bad?'Losses across '+r.bad+(r.bad===1?' product.':' products.')+' Profitable items do not offset this figure.':'No negative contributions in this data.';
   el('basis').textContent=(r.weighted?'Weighted by units sold.':'Units omitted. Totals assume one sale of each product.')+' All amounts use your input currency.';
   [r.bad,r.low,count-r.bad-r.low].forEach((n,i)=>{
    el('bar').children[i].style.width=n/count*100+'%';
    el('labels').children[i].textContent=n+' '+['losing money','below target only','at or above target'][i];
   });
   el('slice').textContent='Free preview · '+Math.min(count,3)+' of '+count;
   el('tip').textContent=(r.bad?'Review fees and costs on loss-making items first. ':r.low?'Check pricing on products below target. ':'All products meet your target. ')+'Target prices use a '+goal.value+'% contribution margin.';
   for(const x of r.rows.slice(0,3)){
    const row=document.createElement('tr');
    [x.sku,x.q.toLocaleString('en-US'),amount(x.p*10000n),number.format(x.margin)+'%',amount(x.total),x.minimum===null?'Not feasible':amount(x.minimum*10000n)].forEach((value,i)=>{
     const cell=document.createElement(i?'td':'th');cell.textContent=value;
     if(!i)cell.scope='row';
     if(i===4&&x.total<0n)cell.className='negative';
     row.append(cell)
    });body.append(row)
   }
   el('metrics').hidden=false;el('preview').hidden=false;
  }catch(e){invalidate('Check your file or margin');el('notice').textContent=e.message}
 }
 function cancel(){seq++;busy=false;el('analyze').disabled=false;file.value=''}
 data.oninput=()=>{cancel();el('source').textContent='Edited CSV';invalidate()};
 goal.oninput=()=>invalidate();
 el('reset').onclick=()=>{cancel();data.value=sample;goal.value='25';el('source').textContent='Example data · 6 products';run()};
 el('clear').onclick=()=>{cancel();data.value='';el('source').textContent='Paste your CSV';invalidate('Data cleared');data.focus()};
 el('analyze').onclick=()=>{run();if(!el('preview').hidden&&window.matchMedia('(max-width:850px)').matches)el('summary').scrollIntoView({block:'start'})};
 file.onchange=async()=>{
  const selected=file.files[0];if(!selected)return;
  cancel();const id=seq;data.value='';el('source').textContent='Selected CSV';invalidate('Reading file…');
  if(selected.size>1000000||!selected.name.toLowerCase().endsWith('.csv')){invalidate('File rejected');el('notice').textContent='Select a .csv file up to 1 MB.';return}
  busy=true;el('analyze').disabled=true;
  try{
   const raw=new TextDecoder('utf-8',{fatal:true}).decode(await selected.arrayBuffer());
   if(id!==seq)return;
   data.value=raw;busy=false;run();
  }catch{if(id===seq){invalidate('File unreadable');el('notice').textContent='Save the file as UTF-8 CSV and try again.'}}
  finally{if(id===seq){busy=false;el('analyze').disabled=false}}
 };
 window.addEventListener('pagehide',()=>{cancel();data.value='';el('source').textContent='Paste your CSV';invalidate('Data cleared')});
 window.addEventListener('pageshow',e=>{if(e.persisted)el('reset').click()});
 run()
})();
