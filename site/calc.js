const form=document.querySelector('form');
const money=v=>v.toLocaleString('en-IN',{style:'currency',currency:'INR'});
const el=id=>document.getElementById(id);
function calculate(){
  const result=el('answer'), rows=el('rows');
  rows.replaceChildren();
  function row(title,value){
    const line=document.createElement('div'), amount=document.createElement('strong');
    line.className='row';
    amount.textContent=value;
    line.append(title,amount);
    rows.append(line);
  }
  if(!form.checkValidity()){
    result.textContent='Check your inputs';
    const field=form.querySelector(':invalid');
    row(field.parentNode.firstChild.textContent,'Enter '+field.min+' to '+field.max);
    return;
  }
  const v=Object.fromEntries(Array.from(new FormData(form),([k,n])=>[k,Number(n)]));
  if(form.id==='cod-profit'){
    const kept=r=>(1-r/100)*(1-v.returns/100);
    const margin=r=>kept(r)*(v.sale-v.product)-v.ship-(1-r/100)*(v.fee+v.returns/100*v.refund)-r/100*v.back;
    const base=margin(v.rto),net=base-v.ad;
    result.textContent=base<0?'No break-even':money(base);
    if(base<0) row('Loss before ads per order',money(-base));
    row('Kept per 100 shipments',(100*kept(v.rto)).toFixed(2));
    row('After ads per shipment',money(net));
    row('After ads per 100 shipments',money(100*net));
    row('At '+v.alt+'% RTO per 100 shipments',money((margin(v.alt)-v.ad)*100));
    row('Change per 100 shipments',money((margin(v.alt)-base)*100));
  }else if(form.id==='selling-price'){
    const share=100-v.fee-v.margin;
    if(share<=0){result.textContent='No feasible price';row('Fees plus margin must be below 100%',(100-share)+'%');return}
    const cost=v.product+v.ship+v.other;
    if(!cost){result.textContent='Enter a cost above zero';return}
    const price=cost*100/share;
    result.textContent=money(price);
    row('Fixed cost per order',money(cost));
    row('Platform fee',money(price*v.fee/100));
    row('Contribution per sale',money(price*v.margin/100));
    row('Break-even price',money(cost*100/(100-v.fee)));
  }else{
    const budget=v.revenue-v.cost;
    result.textContent=v.spend?(v.revenue/v.spend).toFixed(2)+'×':'No ad spend';
    row('Break-even ROAS',budget>0?(v.revenue/budget).toFixed(2)+'×':'No positive ad budget');
    row('Break-even ad budget',budget>=0?money(budget):'Already losing money');
    row('Contribution after ads',money(budget-v.spend));
    row('Contribution margin after ads',v.revenue?((budget-v.spend)*100/v.revenue).toFixed(2)+'%':'Undefined');
  }
}
form.addEventListener('input',calculate);
form.addEventListener('reset',()=>setTimeout(calculate,0));
form.addEventListener('submit',e=>e.preventDefault());
calculate();
