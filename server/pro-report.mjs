// All amounts enter as hundredths. Contributions keep four more places for fee percentages.
'use strict';
const SalePlanner=(()=>{
 const requireValue=(ok,message)=>{if(!ok)throw Error(message)};
 function cents(text,max,label){
  requireValue(/^\d{1,9}(\.\d{1,2})?$/.test(text),label+' needs a non-negative number with up to two decimal places.');
  const [whole,part='']=text.split('.');
  const n=BigInt(whole)*100n+BigInt(part.padEnd(2,'0'));
  requireValue(n<=max,label+' must be at most '+Number(max)/100+'.');return n
 }
 function split(line,no){
  const cells=[];let quoted=false,closed=false,s='';
  const bad='Check quotes on line '+no+'. Use one product per line.';
  for(let i=0;i<line.length;i++){
   const c=line[i];
   if(quoted){
    if(c!=='"')s+=c;
    else if(line[i+1]==='"'){s+='"';i++}
    else{quoted=false;closed=true}
   }else if(c===','){cells.push(s.trim());closed=false;s=''}
   else if(c==='"'&&!s&&!closed)quoted=true;
   else if(closed&&/\s/.test(c))continue;
   else{requireValue(c!=='"'&&!closed,bad);s+=c}
  }
  requireValue(!quoted,bad);return [...cells,s.trim()]
 }
 function parse(raw){
  requireValue(new TextEncoder().encode(raw).length<=1000000,'Choose a CSV up to 1 MB.');
  const lines=raw.replace(/^\uFEFF/,'').trim().split(/\r\n?|\n/);
  requireValue(lines.length>1&&lines.length<=1001,'Include a header and 1 to 1,000 products.');
  const keys=split(lines.shift(),1).map(x=>x.toLowerCase());
  const required=['sku','price','cost','fee_percent','minutes'];
  requireValue(required.every(k=>keys.includes(k))&&keys.length===(keys.includes('units')?6:5),'Use sku,price,cost,fee_percent,minutes and optional units. Remove other columns.');
  const seen=new Set();
  return lines.map((line,i)=>{
   const where='Line '+(i+2)+' — ',cells=split(line,i+2);
   requireValue(cells.length===keys.length,where+'check the column count. Quote names containing commas.');
   const {sku,price,cost,fee_percent,minutes,units='1'}=Object.fromEntries(keys.map((k,j)=>[k,cells[j]]));
   requireValue(sku&&sku.length<=80&&!/^[=+@-]|[\x00-\x1f]/.test(sku),where+'use a text product code of 1 to 80 characters.');
   requireValue(!seen.has(sku),where+'duplicate product code. Combine rows for the same product.');seen.add(sku);
   requireValue(/^[1-9]\d{0,6}$/.test(units)&&Number(units)<=1000000,where+'units must be a whole number from 1 to 1,000,000.');
   const p=cents(price,10000000000n,where+'price');
   requireValue(p>0n,where+'price must be positive.');
   requireValue(/^\d{1,5}$/.test(minutes),where+'minutes must be a whole number from 0 to 99999.');
   return {sku,p,minutes:BigInt(minutes),c:cents(cost,10000000000n,where+'cost'),f:cents(fee_percent,10000n,where+'fee_percent'),q:BigInt(units),weighted:keys.includes('units')}
  })
 }

 function plan(csv,hourly,discount,margin){
 const rate=cents(hourly,100000000n,'Hourly rate'),d=cents(discount,9999n,'Discount'),m=cents(margin,9999n,'Margin');
 return parse(csv).map(({sku,p,c,f,minutes,q})=>{
 const cost=c+(minutes*rate+59n)/60n, left=10000n-f-m;
 const floor=cost===0n&&left>=0n?1n:left>0n?(10000n*cost+left-1n)/left:null;
 const sale=p*(10000n-d)/10000n;
 const balance=sale*(10000n-f)-cost*10000n;
 const max=floor===null||floor>p?null:(p-floor)*10000n/p;
 const status=sale===0n?'Zero price':balance<0n?'Loss':max===null?'Reprice':d>max?'Reduce discount':'Meets target';
 const priority=balance<0n?0:status==='Meets target'?2:1;
 const gap=(balance-sale*m)*q;
 return {sku,p,q,sale,floor,max,status,balance,net:balance*q,priority,gap};
 }).sort((a,b)=>{
   const key=a.priority===1?'gap':'net';
   return a.priority-b.priority || Number(a[key]-b[key]);
 })
 }
 return {plan,parse}
})();

 const money=n=>{const a=n<0n?-n:n;return (n<0n?'-':'')+a/100n+'.'+String(a%100n).padStart(2,'0')};
 function create({csv,rate,discount,margin,unit}){
  if(!['INR','USD','GBP','CAD','EUR','ZAR'].includes(unit))throw Error('Invalid currency');
  const rows=SalePlanner.plan(csv,rate,discount,margin);
  return [['sku','currency','hourly_pay','discount_percent','target_margin_percent','units','sale_price','min_price','max_discount_percent','total_contribution','decision'],
   ...rows.map(r=>[r.sku,unit,rate,discount,margin,String(r.q),money(r.sale),r.floor===null?'':money(r.floor),r.max===null?'':money(r.max),money((r.net+(r.net<0n?-5000n:5000n))/10000n),r.status])];
 }

export function render(input){
 const {rows,unit,rate,discount,margin}=input;
 const valid=v=>typeof v==='string'&&/^\d{1,9}(?:\.\d{1,2})?$/.test(v);
 if(!Array.isArray(rows)||!rows.length||rows.length>1000||![rate,discount,margin].every(valid))throw Error();
 const lines=rows.map((row,i)=>{
   if(!Array.isArray(row)||row.length!==5||!row.every(valid))throw Error();
   return [i,...row].join(',');
 });
 return create({csv:'sku,price,cost,fee_percent,minutes,units\n'+lines.join('\n'),unit,rate,discount,margin});
}
