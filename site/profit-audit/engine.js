// All amounts enter as hundredths. Contributions keep four more places for fee percentages.
'use strict';
const ProfitAudit=(()=>{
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
  const required=['sku','price','cost','fee_percent'];
  requireValue(required.every(k=>keys.includes(k))&&keys.length===(keys.includes('units')?5:4),'Use sku,price,cost,fee_percent and optional units. Remove other columns.');
  const seen=new Set();
  return lines.map((line,i)=>{
   const where='Line '+(i+2)+' — ',cells=split(line,i+2);
   requireValue(cells.length===keys.length,where+'check the column count. Quote names containing commas.');
   const {sku,price,cost,fee_percent,units='1'}=Object.fromEntries(keys.map((k,j)=>[k,cells[j]]));
   requireValue(sku&&sku.length<=80&&!/^[=+@-]|[\x00-\x1f]/.test(sku),where+'use a text product code of 1 to 80 characters.');
   requireValue(!seen.has(sku),where+'duplicate product code. Combine rows for the same product.');seen.add(sku);
   requireValue(/^[1-9]\d{0,6}$/.test(units)&&Number(units)<=1000000,where+'units must be a whole number from 1 to 1,000,000.');
   const p=cents(price,10000000000n,where+'price');
   requireValue(p>0n,where+'price must be positive.');
   return {sku,p,c:cents(cost,10000000000n,where+'cost'),f:cents(fee_percent,10000n,where+'fee_percent'),q:BigInt(units),weighted:keys.includes('units')}
  })
 }
 function audit(input,target){
  const goal=cents(target,9999n,'Target margin');
  let sales=0n,net=0n,loss=0n,bad=0,low=0;
  const rows=input.map(({sku,p,c,f,q})=>{
   const gain=p*(10000n-f)-10000n*c,share=10000n-f-goal;
   const total=gain*q,gap=(p*goal-gain)*q;
   sales+=p*10000n*q;net+=total;
   if(total<0n){loss-=total;bad++}
   else if(gap>0n)low++;
   const minimum=share>0n?(c*10000n+share-1n)/share:c===0n&&share===0n?1n:null;
   return {sku,p,q,total,gap,margin:Number(gain)/Number(p)/100,minimum:minimum===0n?1n:minimum}
  });
  rows.sort((a,b)=>{
   if((a.total<0n)!==(b.total<0n))return a.total<0n?-1:1;
   const diff=a.total<0n?a.total-b.total:b.gap-a.gap;
   return diff<0n?-1:diff>0n?1:0
  });
  return {rows,sales,net,loss,bad,low,weighted:input[0].weighted}
 }
 return {parse,audit}
})();
if(typeof module!=='undefined')module.exports=ProfitAudit;
