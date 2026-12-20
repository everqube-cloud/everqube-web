'use strict';
const form=document.getElementById('estimate'),out=document.getElementById('answer');
const money=v=>v===null?'Unavailable':(v<0n?'−':'')+form.dataset.symbol+(Number(v<0n?-v:v)/100).toFixed(2);
function show(){
 out.replaceChildren();
 try{
  const get=k=>form.elements.namedItem(k).value;
  const csv='sku,price,cost,fee_percent,minutes\nItem,'+['price','cost','fee','minutes'].map(get).join(',');
  const [r]=SalePlanner.plan(csv,get('rate'),get('discount'),get('margin'));
  const h=document.createElement('h2');h.textContent=r.status;out.append(h);
  for(const [title,value] of [['Sale price',money(r.sale)],['Minimum price',money(r.floor)],['Maximum discount',r.max===null?'Unavailable':(Number(r.max)/100).toFixed(2)+'%'],['Contribution',money((r.net+(r.net<0n?-5000n:5000n))/10000n)]]){
   const row=document.createElement('div'),b=document.createElement('b');
   row.className='row';b.textContent=value;row.append(title,b);out.append(row)
  }
 }catch(e){out.textContent=e.message.replace('Line 2 — ','')}
}
form.onsubmit=e=>{e.preventDefault();show()};
form.oninput=show;show();
