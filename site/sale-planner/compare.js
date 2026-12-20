'use strict';
function compareCampaign(rows,sample,money,fmt){
 const currency=el('unit').value;
 el('report').dataset.bulk=rows.length>3?'yes':'no';
 const choices=el('choices');
 choices.replaceChildren();
 const selected=Number(el('discount').value);
 for(const d of [...new Set([10,15,20,selected])].sort((a,b)=>a-b)){
  const plan=d===selected?rows:SalePlanner.plan(el('source').value,el('rate').value,String(d),el('margin').value);
  const button=document.createElement('button');
  button.type='button';
  button.setAttribute('aria-pressed',String(d===selected));
  const label=document.createElement('strong'),count=document.createElement('span'),amount=document.createElement('span');
  label.textContent=d+'% off';
  count.textContent=plan.filter(r=>r.status==='Meets target').length+' of '+plan.length+' meet target';
  amount.textContent=currency+' '+fmt(plan.reduce((s,r)=>s+r.net,0n))+' contribution';
  button.append(label,count,amount);
  button.onclick=()=>{
   if(d===selected)return;
   el('discount').value=String(d);
   render();
   choices.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  };
  choices.append(button);
 }
 const visible=sample?rows:rows.slice(0,3);
 const eligible=visible.filter(r=>r.status==='Meets target');
 const names=el('names');
 names.replaceChildren();
 el('notice').textContent='';
 el('options').hidden=!eligible.length;
 el('eligible').textContent=eligible.length?'Enter customer-facing names for the qualifying rows shown above. Changing the calculation clears these names.':'None of the displayed products qualify. Review the minimum prices or try a smaller discount.';
 const fields=eligible.map(r=>{
  const label=document.createElement('label'),input=document.createElement('input');
  input.required=true;input.maxLength=80;
  input.placeholder='Public product name';
  label.append(r.sku+' · '+currency+' '+money(r.sale),input);
  names.append(label);
  return input;
 });
 el('preview').onclick=()=>{
  if(!fields.length||el('report').hidden)return;
  const missing=fields.find(input=>!input.value.trim());
  if(missing){el('notice').textContent='Enter a public name for each item.';missing.focus();return}
  const items=fields.map((field,i)=>[field.value.trim(),currency+' '+money(eligible[i].sale)]);
  if(new Set(items.map(([name])=>name.toLowerCase())).size!==items.length){
   el('notice').textContent='Use distinct product names.';return
  }
  el('notice').textContent='';
  showPriceList(el('shop').value.trim(),items);
 };
}

// Only public fields enter this document. No seller report or source CSV is copied.
function showPriceList(shop,items){
 const tab=window.open('about:blank','_blank');
 if(!tab){el('notice').textContent='Allow a new tab to preview the price list.';return}
 tab.opener=null;
 const doc=tab.document;
 doc.title='Price list';doc.documentElement.lang='en';
 const css=doc.createElement('link');
 css.rel='stylesheet';css.href=new URL('./list.css',location.href).href;
 const viewport=doc.createElement('meta');
 viewport.name='viewport';viewport.content='width=device-width, initial-scale=1';
 doc.head.append(css,viewport);
 function add(parent,tag,value){
  const node=doc.createElement(tag);node.textContent=value;parent.append(node);return node;
 }
 const print=add(doc.body,'button','Print / Save PDF');
 print.onclick=()=>tab.print();
 add(doc.body,'h1',shop||'Price list');
 if(shop)add(doc.body,'p','Price list');
 const table=doc.createElement('table');
 doc.body.append(table);
 const header=table.createTHead().insertRow();
 add(header,'th','Product');add(header,'th','Price');
 const body=table.createTBody();
 for(const [name,price] of items){
  const row=body.insertRow();add(row,'td',name);add(row,'td',price);
 }
}
