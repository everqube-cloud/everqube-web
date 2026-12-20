'use strict';
const TestReport=(()=>{
 const money=n=>{const a=n<0n?-n:n;return (n<0n?'-':'')+a/100n+'.'+String(a%100n).padStart(2,'0')};
 function create({csv,rate,discount,margin,unit}){
  if(!['INR','USD','GBP','CAD','EUR','ZAR'].includes(unit))throw Error('Invalid currency');
  const rows=SalePlanner.plan(csv,rate,discount,margin);
  return [['sku','currency','hourly_pay','discount_percent','target_margin_percent','units','sale_price','min_price','max_discount_percent','total_contribution','decision'],
   ...rows.map(r=>[r.sku,unit,rate,discount,margin,String(r.q),money(r.sale),r.floor===null?'':money(r.floor),r.max===null?'':money(r.max),money((r.net+(r.net<0n?-5000n:5000n))/10000n),r.status])];
 }
 function serialize(table){
  return table.map(row=>row.map((s,i)=>{
   if(i===0&&/^[\s\u200b-\u200f]*[=+@\-＝＋－＠]/u.test(s))throw Error('Use a plain product code.');
   return '"'+s.replaceAll('"','""')+'"'
  }).join(',')).join('\r\n')+'\r\n'
 }
 return {create,serialize}
})();
