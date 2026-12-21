'use strict';
function prepareReport(){
 const {parse}=SalePlanner;
 const fields=['unit','rate','discount','margin'];
 const values=Object.fromEntries(fields.map(k=>[k,el(k).value.trim()]));
 const raw=el('source').value;
 const products=parse(raw);
 const names=products.map(x=>x.sku);
 if(names.some(s=>/^[\s\p{Cf}]*[=+@\-＝＋－＠]/u.test(s)))throw Error('Use a plain product code.');
 const decimal=n=>String(n/100n)+'.'+String(n%100n).padStart(2,'0');
 const rows=products.map(x=>[decimal(x.p),decimal(x.c),decimal(x.f),String(x.minutes),String(x.q)]);
 return {names,input:{...values,rows}};
}
 function serialize(table){
  return table.map(row=>row.map((s,i)=>{
   if(i===0&&/^[\s\u200b-\u200f]*[=+@\-＝＋－＠]/u.test(s))throw Error('Use a plain product code.');
   return '"'+s.replaceAll('"','""')+'"'
  }).join(',')).join('\r\n')+'\r\n'
 }
