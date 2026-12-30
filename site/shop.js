(()=>{
const el=k=>document.getElementById(k),root=el('shop');
const languages=[
['Shop counter','How much will I keep?','Try a sample or enter your own prices. No account needed.','Check a sale','Check a bulk order','Set my price','What did one item cost you?','Include what you paid to buy or make it.','What will the customer pay per item?','Use the final price after bargaining.','How much do you want to keep per item?','Enter an amount in money, like 50.','How many items?','Use the total quantity in this order.','Packing, delivery or other costs','Extra cost for the whole order','Include only costs you pay. Leave blank if none.','Example','Check all amounts','Clear','Try an example','Currency','Selling price per item','Customer pays','Cost of goods','Other costs','Left after costs','Loss on this sale','You break even','The lowest price to cover these costs is','per item.','This estimate excludes rent, tax, wages and fees unless you included them.','Try a lower price','Go back','Enter the cost and price to see your result.','Use an amount from 0 to 10,000,000 with up to two decimals.','Enter 1 to 10,000 whole items.','Next step','Compare several products','How it works','Use one currency for all amounts. Changing the symbol does not convert prices.','Your numbers stay in this tab.','Enter your own prices','Start with a sample','A shirt costs 300. A customer offers 400. Try changing either number.','Each item leaves','Short by','Order total','The first edit replaces the example.','Price each item at least this high to reach your target.','Check a discount','How many items cover rent?','When should I buy more stock?','I need help with something else','Talk to a person','Contact us','Add a cost','Remove extra cost','Your target for this order','Use the same currency throughout.','Amount left per item','Loss per item','Enter the cost and your target to see the price.'],
['दुकान का हिसाब','इस सौदे में कितना बचेगा?','उदाहरण देखें या अपने दाम भरें। खाता बनाने की ज़रूरत नहीं है।','एक सामान','थोक का सौदा','दाम तय करें','एक सामान की लागत कितनी है?','खरीदने या बनाने में लगी रकम डालें।','ग्राहक एक का कितना देगा?','मोलभाव के बाद का दाम भरें।','एक सामान पर कितना बचाना है?','रकम भरें, जैसे 50।','कितने सामान बेचेंगे?','इस सौदे में कुल कितने पीस हैं?','पैकिंग, डिलीवरी या दूसरे खर्च','पूरे सौदे का अतिरिक्त खर्च','सिर्फ़ अपना खर्च जोड़ें। खर्च नहीं है तो खाली छोड़ें।','उदाहरण','सभी रकम जाँच लें','साफ़ करें','उदाहरण देखें','मुद्रा','एक का बिक्री मूल्य','ग्राहक देगा','सामान की लागत','दूसरे खर्च','खर्च के बाद बचत','इस सौदे में घाटा','न बचत, न घाटा','खर्च निकालने के लिए कम से कम','प्रति पीस लें।','किराया, टैक्स, मज़दूरी और फ़ीस तभी शामिल हैं जब आपने इन्हें जोड़ा है।','दाम घटाकर देखें','वापस','नतीजा देखने के लिए लागत और दाम भरें।','0 से 1 करोड़ तक की रकम भरें। दशमलव के बाद दो अंक तक लिखें।','1 से 10,000 तक पूरी संख्या भरें।','अगला कदम','कई सामान का हिसाब करें','कैसे काम करता है','एक ही मुद्रा में हिसाब करें। मुद्रा बदलने पर रकम का रूपांतरण नहीं होता।','आपके आँकड़े इसी टैब में रहते हैं।','अपने दाम भरें','उदाहरण से शुरू करें','एक शर्ट 300 में खरीदी। ग्राहक 400 दे रहा है। दाम बदलकर देखें।','एक पर बचत','इतना कम','कुल रकम','पहला बदलाव करते ही उदाहरण बदल जाएगा।','अपनी तय बचत के लिए कम से कम इतना दाम रखें।','छूट का हिसाब','किराया निकालने के लिए कितने पीस बेचूँ?','नया माल कब मँगाऊँ?','दूसरा हिसाब करें','किसी से बात करें','संपर्क करें','खर्च जोड़ें','अतिरिक्त खर्च हटाएँ','पूरे सौदे में तय बचत','एक ही मुद्रा में हिसाब करें।','हर पीस पर बचत','हर पीस पर घाटा','दाम देखने के लिए लागत और तय बचत भरें।']];
const india=document.documentElement.lang==='en-IN'
const quotePath=india?'/quotes/?market=in':'/quotes/'
let lang=0,mode=0,currency=india?'INR':'USD',sample=true;
const drafts=[];
let example=0;
const names=[['Shirt','Cupcake box','Mug'],['शर्ट','कपकेक बॉक्स','मग']];
const storageKey=()=>mode*3+example;
const presets=india?[[[300,400,1,''],[250,350,50,1000],[300,80,1,'']],[[180,300,1,20],[160,240,12,120],[180,60,1,20]],[[120,200,1,15],[110,155,24,240],[120,50,1,15]]]:[
 [[12,20,1,''],[10,14,50,40],[12,5,1,'']],
 [[8,15,1,1],[7,12,12,6],[8,4,1,1]],
 [[6,12,1,1],[5,9,24,12],[6,3,1,1]]
];
function selectExample(next){
 drafts[storageKey()]={v:read(),sample};
 example=next;
 const draft=drafts[storageKey()];
 sample=draft?.sample??true;
 render(draft?.v||presets[example][mode]);
 root.querySelector('[data-product][aria-pressed=true]').focus()
}

const $=i=>languages[lang][i];
const money=n=>new Intl.NumberFormat(lang?'hi-IN':currency==='INR'?'en-IN':'en-US',{style:'currency',currency,minimumFractionDigits:n%100?2:0,maximumFractionDigits:2}).format(n/100);
const field=(id,label,hint,val)=>`<label for="${id}">${$(label)}<input id="${id}" autocomplete="off" inputmode="${id==='qty'?'numeric':'decimal'}" maxlength="12" value=""><small>${$(hint)}</small></label>`;
function render(v){
 root.lang=lang?'hi':'en';
 root.innerHTML=`<div class="counterBar"><strong>${$(0)}</strong><div><button id="swap" lang="${lang?'en':'hi'}">${lang?'English':'हिन्दी'}</button><select aria-label="${$(21)}" id="unit">${['INR','USD','CAD','GBP','EUR','ZAR'].map(c=>'<option '+(currency===c?'selected':'')+'>'+c+'</option>').join('')}</select></div></div>
 <div class="introShop"><div><span class="eyebrow">${lang?'दुकानदार की डायरी':'SELLER TOOLKIT'}</span>
 <h1>${$(1)}</h1><p>${lang?'कोई उदाहरण चुनें और अपने दाम डालें।':'Try a sample sale or enter your own prices. See what’s left after costs, then send your buyer a quote.'}</p>
 <div class="quick"><a href="#products">${lang?'हिसाब करें':'Check my price'} ↓</a><a href="${quotePath}">${lang?'कोटेशन बनाएँ':'Create a quote'} ↗</a><a href="/studio/${india?'?market=in':''}">${lang?'पोस्टर बनाएँ':'Make a flyer'} ↗</a></div></div>
 <img src="/look/${india?'in':'us'}.webp" width="480" height="300" fetchpriority="high" alt=""></div>
 <details class="coach"><summary>${lang?'दाम और मुनाफ़ा कैसे जाँचें?':'How do I check a sale?'}</summary>
 <div>${lang?'<strong>एक चीज़ का हिसाब</strong><p>खरीद या बनाने की लागत और बिक्री का दाम भरें। पैकिंग और डिलीवरी का खर्च एक ही बार जोड़ें।</p><strong>उदाहरण</strong><p>₹400 की बिक्री में ₹300 लागत और ₹20 पैकिंग के बाद ₹80 बचते हैं। किराया और बाकी खर्च अभी घटाने हैं।</p><strong>थोक में बिक्री</strong><p>हर पीस की कीमत और कुल संख्या भरें। पूरे ऑर्डर की डिलीवरी एक बार जोड़ें। छूट देकर देखें कि कितना बचेगा।</p>':
 '<strong>Start with one item</strong><p>Choose a product, then replace the sample cost and price. Include packing and delivery once under extra expenses.</p><strong>Read the result</strong><p>'+(india?'A ₹400 shirt that costs ₹300 leaves ₹100. Spend ₹20 on packing and you keep ₹80':'A $20 shirt that costs $12 leaves $8. Spend $2 on packing and you keep $6')+' before overhead and taxes.</p><strong>Try a different deal</strong><p>For bulk orders, enter the price per item and the total quantity. Add delivery once for the whole order. Try the discount buttons before agreeing to a lower price. To work backwards from a profit goal, choose Set my price.</p>'}</div></details>
  <div class="products" id="products">${names[lang].map((n,i)=>`<button data-product="${i}" aria-pressed="${i===example}"><img alt="" width="84" height="72" src="/app/shop-${i+1}.webp"><span>${n}</span></button>`).join('')}</div>
 <div class="modes">${[3,4,5].map((i,j)=>`<button data-mode="${j}" aria-pressed="${j===mode}">${$(i)}</button>`).join('')}</div>
 <div class="counterGrid"><div class="entry">
 <div class="counterBar"><b id="badge"></b><button id="reset">${$(sample?42:20)}</button></div>
 ${field('buy',6,7,v[0])}${field('sell',mode===2?10:8,mode===2?11:9,v[1])}
 ${mode===1?field('qty',12,13,v[2]):''}
 <details ${mode===1||v[3]?'open':''}><summary>${$(14)}</summary>${field('extra',15,16,v[3])}</details>
 <div class="counterBar"><button id="clearShop">${$(19)}</button><small>${$(41)}</small></div><button id="seeBill">${lang?'हिसाब देखें ↓':'See my result ↓'}</button></div>
 <div class="receipt" id="receipt"><div class="counterBar"><strong>EVERQUBE</strong><span>${currency}</span></div><div id="bill" role="status" aria-live="polite"></div></div></div>
 <details><summary>${$(39)}</summary><p>${lang?'ग्राहक से मिलने वाली रकम में से सामान और दूसरे खर्च घटाएँ। थोक में पूरे सौदे का खर्च एक बार ही जोड़ें। दाम तय करने के लिए लागत और अपनी बचत जोड़ें।':'Subtract your costs from what the buyer pays. For a bulk order, enter delivery once for the entire order. To set your price, add your costs and the amount you want to keep.'} ${$(40)}</p></details>
 <h2>${$(53)}</h2><div class="moreShop">${['/tools/discount/','/tools/break-even/','/tools/reorder/',india?'/sale-planner/?market=in':'/sale-planner/?market=us'].map((url,i)=>`<a href="${url.startsWith('/tools/')?url+(india?'?market=in':'?market=us'):url}">${$([50,51,52,38][i])} →</a>`).join('')}</div>`;
 ['buy','sell','qty','extra'].forEach((id,i)=>{if(el(id))el(id).value=v[i]});
 root.querySelectorAll('[data-product]').forEach(b=>b.onclick=()=>selectExample(Number(b.dataset.product)));
 el('badge').parentNode.before(el('seeBill'));
 el('seeBill').onclick=()=>el('receipt').scrollIntoView({block:'start'});
 el('swap').onclick=()=>{lang=1-lang;render(read());el('swap').focus()};
 el('unit').onchange=e=>{currency=e.target.value;render(read());el('unit').focus();el('badge').textContent+=' · '+$(40)};
 root.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
  const next=Number(b.dataset.mode);if(next===mode)return;
  drafts[storageKey()]={v:read(),sample};mode=next;sample=drafts[storageKey()]?.sample??true;
  render(drafts[storageKey()]?.v||presets[example][mode]);
  root.querySelector('[data-mode][aria-pressed=true]').focus()
 });
 el('reset').onclick=()=>{if(sample){el('clearShop').click();return}sample=true;render(presets[example][mode])};
 el('clearShop').onclick=()=>{sample=false;render(['','','1','']);el('buy').focus()};
 root.querySelectorAll('input').forEach(n=>{n.onfocus=()=>n.select();n.oninput=()=>{sample=false;calc()}});
 calc()
}
function read(){return ['buy','sell','qty','extra'].map(k=>el(k)?.value??'1')}
function calc(){
 const [a,b,q,x]=read().map(t=>t.trim().replace(/[०-९]/g,d=>String(d.charCodeAt(0)-2406)));
 const amount=s=>/^(?:\d+|\d{1,3}(?:,\d{3})+|\d{1,2}(?:,\d{2})+,\d{3})(?:\.\d{1,2})?$/.test(s)&&Number(s.replaceAll(',',''))<=1e7?Math.round(Number(s.replaceAll(',',''))*100):NaN;
 const cost=amount(a),price=amount(b),other=amount(x||'0'),count=Number(q),bill=el('bill');
 el('badge').textContent=sample?$(17):$(18);
 el('reset').textContent=$(sample?42:20);
 el('seeBill').textContent=lang?'हिसाब देखें ↓':'See my result ↓';
 const badQty=!/^\d+$/.test(q)||count<1||count>10000;
 for(const [key,invalid] of [['buy',isNaN(cost)],['sell',isNaN(price)],['qty',badQty],['extra',isNaN(other)]])el(key)?.setAttribute('aria-invalid',String(invalid));
 if(!a||!b||badQty||[cost,price,other].some(isNaN)){bill.textContent=!a||!b?$(mode===2?62:34):$(badQty?36:35);return}
 const goods=cost*count,minimum=Math.ceil((goods+other)/count),sales=mode===2?goods+other+price:price*count,left=sales-goods-other;
 const line=(label,n)=>`<div class="lineShop"><span>${$(label)}</span><b>${money(n)}</b></div>`;
 el('seeBill').textContent=$(mode===2?22:left<0?27:left?26:28)+' · '+money(mode===2?sales:Math.abs(left))+' ↓';
 bill.innerHTML=`<div class="shopTotal ${left<0?'loss':''}"><span>${$(mode===2?22:left<0?27:left?26:28)}</span><strong>${money(mode===2?sales:Math.abs(left))}</strong></div>
 ${mode===2?'':line(23,sales)}${line(24,goods)}${line(25,other)}${mode===2?line(58,left):''}
 ${sales||goods+other?`<div class="visualShop" aria-hidden="true"><svg viewBox="0 0 300 14" width="100%"><rect width="300" height="14" fill="${left<0?'#ff937d':'#87d7ff'}"/><rect width="${300*(left<0?sales:goods+other)/Math.max(sales,goods+other)}" height="14" fill="#f8be76"/></svg></div>
 <div class="legendShop"><span>${left<0?$(23):lang?'कुल खर्च':'Total costs'} · ${money(left<0?sales:goods+other)}</span><span class="${left<0?'shortShop':''}">${left<0?$(27):$(26)} · ${money(Math.abs(left))}</span></div>`:''}
 <p>${mode===2?$(49):$(29)+' <b>'+money(minimum)+'</b> '+$(30)}</p>
 <small>${$(31)}</small>
 ${mode!==2&&price>0?`<div class="tryShop"><b>${lang?'अगर ग्राहक छूट माँगे?':'What if the buyer asks for a discount?'}</b>
 <div>${[5,10,20].map(r=>`<button data-cut="${r}" aria-pressed="false">${r}%</button>`).join('')}</div><div id="compareShop"></div></div>`:''}`;
 if(!sample&&sales>0&&(mode!==2||sales<=1e9)){
   const quote=document.createElement('button')
   quote.textContent=lang?'इस दाम पर कोटेशन बनाएँ →':'Use this price in a quote →'
   quote.onclick=()=>{
     try{
       sessionStorage.setItem('everqube.price',JSON.stringify({unit:currency,rate:((mode===2?sales:price)/100).toFixed(2),qty:mode===2?'1':q}))
     }catch{location.assign(quotePath);return}
     location.assign(quotePath+'#counter')
   }
   const actions=document.createElement('div')
   actions.className='tryShop'
   actions.append(quote)
   bill.append(actions)
 }
 bill.querySelectorAll('[data-cut]').forEach(b=>b.onclick=()=>{
   const per=Math.round(price*(100-Number(b.dataset.cut))/100),result=per*count-goods-other;
   bill.querySelectorAll('[data-cut]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
   el('compareShop').textContent=money(per)+' '+$(30)+' '+$(result<0?27:result?26:28)+' · '+money(Math.abs(result))
 });
}
render(presets[0][0])
})();
