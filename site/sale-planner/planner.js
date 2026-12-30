const el=k=>document.getElementById(k);
const hide=()=>{el('report').hidden=true;el('rows').replaceChildren();el('error').textContent=''};
function render(){
 hide();
 try{
 const a=SalePlanner.plan(...['source','rate','discount','margin'].map(k=>el(k).value)),u=el('unit').value;
 const money=c=>{const v=c<0n?-c:c;return (c<0n?'−':'')+(v/100n).toLocaleString('en-US')+'.'+String(v%100n).padStart(2,'0')};
 const fmt=v=>money((v+(v<0n?-5000n:5000n))/10000n);
 const good=a.filter(r=>r.status==='Meets target').length;
 const lost=a.reduce((t,r)=>t+(r.net<0n?-r.net:0n),0n);
 el('title').textContent=u+' · '+el('discount').value+'% off · '+el('margin').value+'% target · '+el('rate').value+'/hour';
 el('loss').textContent=fmt(lost);el('total').textContent=fmt(a.reduce((t,r)=>t+r.net,0n));el('count').textContent=good+' / '+a.length;
 el('tip').textContent=good===a.length?'All items meet the target under these assumptions.':'Review '+(a.length-good)+(a.length-good===1?' item':' items')+' before applying a blanket discount. Reprice products that miss the target even at full price.';
 const sample=el('source').value.trim()===el('source').defaultValue.trim();
 const invite=el('proInvite');
 if(invite){
  invite.hidden=sample||a.length<=3;
  if(!invite.hidden){
   const india=u==='INR';
   el('proHeadline').textContent='Need decisions for all '+a.length+' products in one CSV?';
   el('proPrice').textContent='The free preview shows the first 3 decisions. The price for 30 exports over 30 days is '+(india?'₹199 in India':'US$3.99 internationally')+'. No automatic renewal.';
   el('proNotify').href='/pro/?currency='+(india?'INR':'USD')+'&days=30';
  }
 }
 if(typeof compareCampaign==='function')compareCampaign(a,sample,money,fmt);
 el('scope').textContent=sample?'Example · '+a.length+' products':a.length>3?'Free preview · 3 of '+a.length+' products':'Your products';
 for(const r of sample?a:a.slice(0,3)){const tr=document.createElement('tr');if(r.status!=='Meets target')tr.className='warn';
 for(const v of [r.sku,money(r.sale),r.floor===null?'—':money(r.floor),r.max===null?'—':money(r.max)+'%',String(r.q),fmt(r.net),r.status]){
 const td=document.createElement('td');td.textContent=v;tr.append(td)}
 el('rows').append(tr)}
 el('report').hidden=false
 }catch(e){el('error').textContent=e.message}
}

let version=0;
function cancel(){version++;el('run').disabled=false;el('file').value='';hide()}
el('source').oninput=cancel;
for(const key of ['rate','discount','margin','unit'])el(key).oninput=hide;
el('run').onclick=()=>{render();if(!el('report').hidden)el('report').focus()};
el('print').onclick=()=>window.print();
el('clear').onclick=()=>{cancel();el('source').value='';el('source').focus()};
el('reset').onclick=()=>{
 cancel();
 for(const k of ['source','rate','discount','margin'])el(k).value=el(k).defaultValue;
 el('unit').value=initialUnit;render()
};
el('file').onchange=async()=>{
 const file=el('file').files[0];
 if(!file)return;
 const id=++version;
 hide();el('run').disabled=true;el('source').value='';
 try{
  if(file.size>1000000)throw Error('Choose a CSV up to 1 MB.');
  const csv=await file.text();
  if(id!==version)return;
  el('source').value=csv;render()
 }catch(e){if(id===version)el('error').textContent=e.message}
 finally{if(id===version)el('run').disabled=false}
};
let initialUnit=el("unit").value;
if(typeof location!=='undefined'){
 const market=new URLSearchParams(location.search).get('market');
 if(market==='in'){
  for(const [k,v] of Object.entries({rate:'200',discount:'10',margin:'20',source:`sku,price,cost,fee_percent,minutes,units
Candle,500,200,10,30,10
Tote,500,300,10,30,10
Mug,500,220,10,30,10`}))
   el(k).value=el(k).defaultValue=v;
  el('unit').value='INR';
  el('template').href='./india.csv';
  el('exampleLink').href='./';
  el('exampleLink').textContent='Try the US example';
 }
 if(market==='ca'){
  // Three independent orders, one print each. Cost includes $8 for printing and packing.
  for(const [k,v] of Object.entries({rate:'25',discount:'20',margin:'20',source:`sku,price,cost,fee_percent,minutes,units
Print - $8 postage,40,16,10,12,1
Print - $10 postage,40,18,10,12,1
Print - $12 postage,40,20,10,12,1`}))
   el(k).value=el(k).defaultValue=v;
  el('template').href='./prints-ca.csv';
  el('exampleLink').href='../guides/ca/';
  el('exampleLink').textContent='Print example: $8 printing and packing plus the postage shown in each row. See the calculation →';
 }
 if(['ca' ,'uk','us'].includes(market))el('unit').value={ca:'CAD',uk:'GBP',us:'USD'}[market];
 initialUnit=el('unit').value;
}
render();
