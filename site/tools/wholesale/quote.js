'use strict';
function wholesale(data){
 function decimal(key){
  const raw=data[key].trim();
  if(!/^\d{1,9}(\.\d{1,2})?$/.test(raw))throw Error('Use positive amounts or zero, with up to two decimal places.');
  const [whole,fraction='']=raw.split('.');
  return BigInt(whole)*100n+BigInt(fraction.padEnd(2,'0'));
 }
 if(!/^[1-9]\d{0,6}$/.test(data.units))throw Error('Enter a whole quantity of at least one.');
 const q=BigInt(data.units),p=decimal('offer'),cost=decimal('cost'),fixed=decimal('fixed');
 const fee=decimal('fee'),share=10000n-fee-decimal('target');
 if(!p)throw Error('The buyer’s offer must be above zero.');
 if(share<=0n)throw Error('Fees and target margin must total less than 100%.');
 const total=cost*q+fixed,sales=p*q,net=sales*(10000n-fee)-total*10000n;
 const ceil=(n,d)=>(n+d-1n)/d;
 const floor=ceil(total*10000n,q*share)||1n;
 const room=p*share-cost*10000n;
 const minimum=room<0n||room===0n&&fixed>0n?null:fixed===0n?1n:ceil(fixed*10000n,room);
 return {q,p,net,sales,floor,minimum,meets:p>=floor};
}
if(typeof module!=='undefined')module.exports=wholesale;
else{
 const get=id=>document.getElementById(id),form=get('deal');
 if(new URLSearchParams(location.search).get('market')==='us'){
   for(const [key,value] of Object.entries({currency:'USD',offer:'14',cost:'10',fixed:'40'})){
     form.elements.namedItem(key).value=value;
   }
 }
 let revision=0;
 function render(){
  revision++;
  const data=Object.fromEntries(new FormData(form));
  get('draftBox').hidden=true;
  get('message').textContent=get('notice').textContent='';
  get('summary').replaceChildren();
  try{
   const {q,p,net,sales,floor,minimum,meets}=wholesale(data);
   const money=v=>data.currency+' '+(v/100n).toLocaleString(data.currency==='INR'?'en-IN':'en-US')+'.'+String(v%100n).padStart(2,'0');
   const price=meets?p:floor;
   get('verdict').textContent=meets?'Offer meets your target':'Counter at '+money(price)+' per unit';
   const value=net<0n?-net:net;
   const margin=value/(sales*100n);
   const summary=[
    ['Minimum unit price',money(floor)],
    ['Contribution at offer',(net<0n?'−':'')+money((value+5000n)/10000n)],
    ['Margin at offer',(net<0n?'−':'')+String(margin/100n)+'.'+String(margin%100n).padStart(2,'0')+'%'],
    ['Minimum units at offer',minimum===null?'No quantity meets target':minimum.toLocaleString('en-US')],
    ['Proposed order total',money(q*price)]
   ];
   for(const [label,text] of summary){
    const row=document.createElement('div'),b=document.createElement('b');
    row.className='metric';b.textContent=text;row.append(label,b);get('summary').append(row);
   }
   get('message').textContent='For '+q+' units, our price is '+money(price)+' each, totaling '+money(q*price)+' before tax.';
   get('draftBox').hidden=false;
  }catch(e){get('verdict').textContent=e.message}
 }
 form.oninput=render;form.onreset=()=>setTimeout(render,0);
 form.onsubmit=e=>e.preventDefault();
 get('copy').onclick=async()=>{
  const stamp=revision;
  try{await navigator.clipboard.writeText(get('message').textContent);if(stamp===revision)get('notice').textContent='Copied'}
  catch{if(stamp===revision)get('notice').textContent='Select the message to copy it manually.'}
 };
 render();
}
