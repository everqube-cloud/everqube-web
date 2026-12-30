const marketCodes='AE:AED AR:ARS AU:AUD BD:BDT BG:EUR BH:BHD BO:BOB BR:BRL BW:BWP CA:CAD CH:CHF CL:CLP CN:CNY CO:COP CR:CRC CZ:CZK DK:DKK DO:DOP DZ:DZD EG:EGP ET:ETB GB:GBP GH:GHS HK:HKD HU:HUF ID:IDR IL:ILS IN:INR IS:ISK JP:JPY KE:KES KR:KRW KW:KWD LK:LKR MA:MAD MX:MXN MY:MYR NG:NGN NO:NOK NP:NPR NZ:NZD OM:OMR PE:PEN PH:PHP PK:PKR PL:PLN QA:QAR RO:RON RS:RSD RU:RUB RW:RWF SA:SAR SE:SEK SG:SGD TH:THB TR:TRY TW:TWD TZ:TZS UA:UAH UG:UGX US:USD UY:UYU VN:VND ZA:ZAR ZM:ZMW'.split(' ');
const markets=Object.fromEntries(marketCodes.map(x=>x.split(':')));
for(const region of 'AT BE CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK'.split(' '))markets[region]='EUR';
const codes=[...new Set([...Object.values(markets),...(Intl.supportedValuesOf?.('currency')||[])])].filter(c=>/^[A-Z]{3}$/.test(c)).sort();
let region,preferred;
try{region=new Intl.Locale(navigator.language).region}catch{}
try{preferred=localStorage.getItem('eq.currency')}catch{}
const requestedMarket=new URLSearchParams(location.search).get('market');
let unit=requestedMarket==='in'?'INR':requestedMarket==='us'?'USD':codes.includes(preferred)?preferred:markets[region]||'USD';
function rememberCurrency(c){
 if(!codes.includes(c))return;
 unit=c;try{localStorage.setItem('eq.currency',unit)}catch{}
}
let displayLocale='en-US';
try{displayLocale=Intl.getCanonicalLocales(navigator.language)[0]||displayLocale}catch{}
const currencyFormat=()=>new Intl.NumberFormat(unit==='INR'?'en-IN':displayLocale,{style:'currency',currency:unit,currencyDisplay:'code'});
function selector(label){
 return '<select aria-label="'+label+'" id="currency">'+codes.map(c=>'<option'+(c===unit?' selected':'')+'>'+c+'</option>').join('')+'</select>'
}
const form=document.querySelector('form');
const money=v=>format.format(v);let format=currencyFormat();
const el=id=>document.getElementById(id);
// Convert finite input decimals to one integer scale before rounding thresholds.
function scaled(values){
 const parts=values.map(v=>{
  const [n,e='0']=String(v).split('e');
  const [whole,f='']=n.split('.');
  return [BigInt(whole+f),f.length-Number(e)];
 });
 const places=Math.max(0,...parts.map(p=>p[1]));
 return [10n**BigInt(places),...parts.map(([n,k])=>n*10n**BigInt(places-k))];
}
function ceiling(n,d){return Number((n+d-1n)/d)}
function minimumPrice(inputs,formatter){
 const [scale,a,b,c,fee,margin]=scaled(inputs);
 const share=100n*scale-fee-margin;
 const factor=10n**BigInt(formatter.resolvedOptions().maximumFractionDigits);
 return share>0n?ceiling((a+b+c)*100n*factor,share)/Number(factor):NaN;
}
// All denominators here are powers of ten. Convert once after exact arithmetic.
function decimal(n,scale){return Number(String(n)+'e-'+(String(scale).length-1))}
function adLimit(n,formatter){
 const [s,v]=scaled([n]);
 const factor=10n**BigInt(formatter.resolvedOptions().maximumFractionDigits);
 return formatter.format(decimal(v*factor/s,factor));
}
function codMargin(x,rto){
 const [s,sale,cost,ship,fee,r,returns,back,refund]=scaled([...x.slice(0,4),rto,...x.slice(5,8)]);
 const h=100n*s;
 return decimal((h-r)*((h-returns)*(sale-cost)-h*fee-returns*refund)-h*h*ship-h*r*back,h*h*s);
}
function delta(a,b){
 const [s,x,y]=scaled([a,b]);
 return decimal(x-y,s);
}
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
    row(field.parentNode.textContent,'Enter '+field.min+' to '+field.max);
    return;
  }
  const v=Object.fromEntries(Array.from(new FormData(form),([k,n])=>[k,Number(n)]));
  if(form.id==='cod-profit'){
    const kept=r=>(1-r/100)*(1-v.returns/100);
    const margin=r=>codMargin([v.sale,v.product,v.ship,v.fee,r,v.returns,v.back,v.refund],r);
    const base=margin(v.rto),net=delta(base,v.ad);
    result.textContent=base<0?'No break-even':adLimit(base,format);
    if(base<0) row('Loss before ads per order',money(-base));
    row('Kept per 100 shipments',(100*kept(v.rto)).toFixed(2));
    row('After ads per shipment',money(net));
    row('After ads per 100 shipments',money(100*net));
    row('At '+v.alt+'% RTO per 100 shipments',money((delta(margin(v.alt),v.ad))*100));
    row('Change per 100 shipments',money((delta(margin(v.alt),base))*100));
  }else if(form.id==='selling-price'){
    const quote=m=>minimumPrice([v.product,v.ship,v.other,v.fee,m],format);
    const price=quote(v.margin),share=100-(v.fee+v.margin);
    if(!Number.isFinite(price)){result.textContent='No feasible price';row('Fees plus margin must be below 100%',(100-share)+'%');return}
    const cost=v.product+v.ship+v.other;
    if(!cost){result.textContent='Enter a cost above zero';return}

    result.textContent=money(price);
    row('Fixed cost per order',money(cost));
    row('Platform fee',money(price*v.fee/100));
    row('Contribution per sale',money(price*(1-v.fee/100)-cost));
    row('Break-even price',money(quote(0)));
  }else if(form.id==='break-even'){
    const [S,F,P,C,Q]=scaled([v.fixed,v.price,v.cost,v.qty]);
    result.textContent=!F?'0':P>C?((F+P-C-1n)/(P-C)).toLocaleString(displayLocale):'Not feasible';
    row('Contribution per unit',money(delta(v.price,v.cost)));
    row('Expected profit or loss',money(decimal((P-C)*Q-F*S,S*S)));
  }else if(form.id==='discount'){
    const [S,P,R,C,Q]=scaled([v.price,v.rate,v.cost,v.qty]);
    const h=100n*S,price=P*(h-R),per=price-C*h,total=Q*(P-C)*100n;
    result.textContent=money(decimal(price,S*h));
    row('Buyer saves',money(decimal(P*R,S*h)));
    row('Contribution per unit',money(decimal(per,S*h)));
    row('Units for same earnings',!Q?'0':per>0n?((total+per-1n)/per).toLocaleString(displayLocale):'Not feasible');
  }else if(form.id==='reorder'){
    const [S,A,B,C,D]=scaled([v.daily,v.lead,v.buffer,v.stock]);
    const point=(A*B+C*S+S*S-1n)/(S*S),gap=D/S-point;
    result.textContent=point.toLocaleString(displayLocale);
    row('Demand during lead time',decimal(A*B,S*S).toLocaleString(displayLocale));
    row('Units above threshold',gap.toLocaleString(displayLocale));
    row('Action',gap<=0n?'Reorder now':'Stock sufficient');
  }else{
    const budget=delta(v.revenue,v.cost);
    result.textContent=v.spend?(v.revenue/v.spend).toFixed(2)+'×':'No ad spend';
    row('Break-even ROAS',budget>0?(v.revenue/budget).toFixed(2)+'×':'No positive ad budget');
    row('Break-even ad budget',budget>=0?adLimit(budget,format):'Already losing money');
    row('Contribution after ads',money(delta(budget,v.spend)));
    row('Contribution margin after ads',v.revenue?((delta(budget,v.spend))*100/v.revenue).toFixed(2)+'%':'Undefined');
  }
}
form.addEventListener('input',calculate);
form.addEventListener('reset',()=>setTimeout(calculate,0));
form.addEventListener('submit',e=>e.preventDefault());

const drafts=new Map();
if(el('picker'))el('picker').innerHTML=selector('Currency');
function updateUnit(){
 format=currencyFormat();
 document.querySelectorAll('.cc').forEach(n=>n.textContent=unit);
 calculate();
}
if(el('currency'))el('currency').onchange=e=>{
 drafts.set(unit,Array.from(form.elements,x=>x.value));
 rememberCurrency(e.target.value);
 Array.from(form.elements).forEach((x,i)=>x.value=drafts.get(unit)?.[i]??x.defaultValue);
 updateUnit();
};
updateUnit();
