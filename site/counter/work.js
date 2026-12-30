(() => {
'use strict'
const $ = id => document.getElementById(id)
const val = id => $(id).value.trim()
const quote = !!$('paper')
const rows = () => [...$('lines').children]
const key = 'everqube.products.v1'
const money = n => new Intl.NumberFormat(val('unit')==='INR'?'en-IN':'en-US',
  {style:'currency', currency:val('unit')}).format(n/100)
function cents(s) {
  if (!/^\d{1,8}(\.\d{1,2})?$/.test(s) || Number(s)>1e7) return NaN
  return Math.round(Number(s)*100)
}
function node(parent, tag, text) {
  const el=document.createElement(tag)
  el.textContent=text
  parent.append(el)
  return el
}
let picture, imageVersion=0, message='', valid=false
function products(){
  const items=JSON.parse(localStorage.getItem(key)||'[]')
  if(!Array.isArray(items)||items.length>100||items.some(i=>!i||typeof i.name!=='string'||!i.name.trim()||i.name.length>48||typeof i.rate!=='string'||!(cents(i.rate)>0)||typeof i.unit!=='string')) throw Error()
  return items
}
function change(fn){
  try {
    const list=fn(products())
    if(list.length>100) return $('notice').textContent='Catalog full. Remove an item first.'
    localStorage.setItem(key,JSON.stringify(list))
    catalog()
    $('notice').textContent='Catalog updated on this device.'
  } catch { $('notice').textContent='Cannot save changes in this browser.' }
}
function catalog(){
  const box=$('catalog')
  box.replaceChildren()
  try {
    for(const i of products().filter(i=>i.unit===val('unit'))){
      const row=node(box,'div','')
      node(row,'button',i.name+' · '+money(cents(i.rate))).onclick=()=>{
        const blank=rows().find(r=>!r.querySelector('.name').value&&!r.querySelector('.rate').value)
        if(quote&&!blank) return add(i)
        const r=blank||rows()[0]
        r.querySelector('.name').value=i.name
        r.querySelector('.rate').value=i.rate
        update()
      }
      node(row,'button','Delete').onclick=()=>change(list=>list.filter(p=>p.name!==i.name||p.unit!==i.unit))
    }
    if(!box.children.length) box.textContent='No saved products in '+val('unit')+'.'
  } catch { box.textContent='Saved products unavailable. You can still edit.' }
}
function add(item={}){
  if(rows().length>=20) return $('notice').textContent='Maximum 20 products per quote.'
  const r=node($('lines'),'div','')
  r.className='item'
  function input(name,title,value,mode){
    const el=node(node(r,'label',title),'input','')
    el.className=name
    el.value=value
    el.maxLength=mode?12:48
    if(mode) el.inputMode=mode
    return el
  }
  const name=input('name','Product name',item.name||'')
  const rate=input('rate','Unit price',item.rate||'','decimal')
  if(quote){
    input('qty','Quantity',item.qty||'1','numeric')
    input('off','Discount %','0','decimal')
    input('gst','Tax %','','decimal')
  }
  node(r,'button','Save product').onclick=()=>{
    const i={name:name.value.trim(),rate:rate.value.trim(),unit:val('unit')}
    if(!i.name||!(cents(i.rate)>0)) return $('notice').textContent='Enter a name and positive price first.'
    change(list=>list.filter(p=>p.name!==i.name||p.unit!==i.unit).concat(i))
  }
  if(quote) node(r,'button','Remove').onclick=()=>{r.remove();if(!rows().length)add();else update()}
  update()
}
function update(){
  const unit=val('unit'), india=unit==='INR'
  const phone=val('phone').replace(/[\s()-]/g,'')
  const shop=val('shopName')
  $('pass').href=['INR','USD'].includes(unit)?'/pro/?currency='+unit+'&days=30':india?'/in/pricing/':'/pricing/'
  $('pass').textContent=india?'30-day planner pass · ₹199 →':unit==='USD'?'30-day planner pass · US$3.99 →':'See planner pricing →'
  let error=''
  if(quote) {
    for(const o of $('tax').options) o.hidden=india?o.value==='Tax':o.value.includes('GST')
    if($('tax').selectedOptions[0].hidden) $('tax').value=''
    if(!val('ref')||!val('buyer')||!val('until')||!$('until').validity.valid) error='Add a customer, quote number and valid expiry date.'
  }
  const items=rows().map(r=>{
    const get=s=>r.querySelector('.'+s).value.trim()
    const name=get('name'),rate=cents(get('rate'))
    const qty=quote?get('qty'):'1', off=quote?cents(get('off')):0
    const taxable=quote&&val('tax')
    if(quote) r.querySelector('.gst').parentElement.hidden=!taxable
    const tax=taxable?cents(get('gst')):0
    if(!name||!(rate>0)||!/^\d{1,5}$/.test(qty)||+qty<1||+qty>10000||!(off<=10000)||!(tax<=10000)){
      error='Check each name, positive price, quantity (1–10,000) and percentage (0–100). Use at most two decimal places.'
      return null
    }
    // Integer minor units, round discounts per line before applying tax.
    const percent=(n,bps)=>Number((BigInt(n)*BigInt(bps)+5000n)/10000n)
    const base=rate*qty-percent(rate*qty,off)
    return {name,rate,qty,off,tax,base,fee:percent(base,tax)}
  })
  if(phone&&!/^\+?[1-9]\d{7,14}$/.test(phone)) error='Check the number and include the country code.'
  if(!shop) error='Start by entering a business name.'
  if(quote){
    const paper=$('paper')
    paper.replaceChildren()
    node(paper,'small','QUOTATION  /  '+val('ref')+'  ·  '+unit)
    node(paper,'h2',shop||'Your shop')
    if(phone) node(paper,'div',val('phone'))
    node(paper,'p','For '+(val('buyer')||'your customer')+' · Valid through '+val('until'))
    let net=0,fee=0
    for(const i of items.filter(Boolean)){
      net+=i.base
      fee+=i.fee
      const row=node(paper,'section','')
      node(row,'strong',i.name)
      node(row,'div',i.qty+' × '+money(i.rate)+(i.off?' − '+i.off/100+'%':'')+' = '+money(i.base))
      if(val('tax')) node(row,'div',val('tax')+' '+i.tax/100+'% · '+money(i.fee))
    }
    if(!error){
      if(val('tax')){
        node(paper,'p','After discounts · '+money(net))
        if(val('tax')==='CGST + SGST'){
          node(paper,'div','CGST · '+money(Math.floor(fee/2)))
          node(paper,'div','SGST · '+money(Math.ceil(fee/2)))
        }else node(paper,'div',val('tax')+' · '+money(fee))
      }
      node(paper,'h2','Total '+money(net+fee))
      node(paper,'p',val('note'))
      node(paper,'small','Estimate only · Not a tax invoice · Everqube')
    }else node(paper,'p','Incomplete quote')
    message=paper.innerText
    if(phone) message+='\nConfirm order on WhatsApp\nhttps://wa.me/'+phone.replace('+','')+'?text='+encodeURIComponent('Please confirm quote '+val('ref')+' for '+unit+' '+money(net+fee))
    $('share').disabled=!!error||encodeURIComponent(message).length>3500
    if(!error&&$('share').disabled) $('error').textContent='Long quote. Save a PDF to share instead.'
    else $('error').textContent=error
  }else{
    draw(items[0])
    if($('photoStatus').textContent) error=$('photoStatus').textContent
    $('error').textContent=error
  }
  valid=!error
  $('export').disabled=!valid
}
function draw(item){
  const ctx=document.querySelector('canvas').getContext('2d')
  const [ink,pop]=$('theme').selectedIndex?['#084d40','#b2ffdc']:['#142251','#ffbf57']
  function box(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
  function text(s,y,size,color){
    ctx.fillStyle=color
    ctx.textAlign='center'
    ctx.font='bold '+size+'px sans-serif'
    ctx.fillText(s,540,y,942)
  }
  box(ink,0,0,1080,1350)
  text(val('shopName')||'Your shop',87,54,'white')
  box(pop,42,140,996,598)
  if(picture){
    const scale=Math.max(996/picture.width,598/picture.height)
    const w=996/scale,h=598/scale
    ctx.drawImage(picture,(picture.width-w)/2,(picture.height-h)/2,w,h,42,140,996,598)
  }else{
    ctx.save()
    ctx.translate(540,440)
    for(let i=0;i<28;i++){ctx.rotate(Math.PI/14);box(ink,196,-7,65,14)}
    ctx.rotate(-0.18)
    box(ink,-129,-65,258,187)
    box(ink,-150,-112,300,38)
    box(pop,-18,-112,36,234)
    ctx.restore()
  }
  text(val('headline')||'Weekend special',840,69,pop)
  text(item?.name||'Your product',955,82,'white')
  text(item?val('unit')+' '+money(item.rate):'Your price',1100,122,'white')
  text(val('note'),1190,46,'white')
  box(pop,0,1235,1080,115)
  text(val('phone')||val('shopName'),1312,54,ink)
}
if(quote){
  const d=new Date()
  d.setMinutes(d.getMinutes()-d.getTimezoneOffset())
  $('until').min=d.toISOString().slice(0,10)
  d.setUTCDate(d.getUTCDate()+7)
  $('until').value=d.toISOString().slice(0,10)
  $('ref').value='Q-'+crypto.randomUUID().slice(0,8).toUpperCase()
  $('add').onclick=()=>add()
  $('share').onclick=()=>{if(valid)window.open('https://wa.me/?text='+encodeURIComponent(message),'_blank','noopener,noreferrer')}
}else{
  $('remove').onclick=()=>{
    imageVersion++
    picture=null
    $('photo').value=''
    $('photoStatus').textContent=''
    $('remove').hidden=true
    update()
  }
  $('photo').onchange=async()=>{
    const file=$('photo').files[0]
    if(!file) return $('remove').click()
    const token=++imageVersion
    $('remove').hidden=false
    $('photoStatus').textContent='Reading photo…'
    picture=null
    update()
    const url=URL.createObjectURL(file)
    try{
      if(!['image/png','image/jpeg'].includes(file.type)||file.size>5000000) throw Error()
      const img=new Image()
      img.src=url
      await img.decode()
      if(token!==imageVersion)return
      if(img.width*img.height>24000000)throw Error()
      picture=img
      $('photoStatus').textContent=''
    }catch{
      if(token===imageVersion)$('photoStatus').textContent='Choose a JPG or PNG under 5 MB and 24 megapixels, or remove it.'
    }finally{URL.revokeObjectURL(url);update()}
  }
}
$('export').onclick=()=>{
  if(!valid)return
  if(quote)return window.print()
  const a=document.createElement('a')
  a.href=document.querySelector('canvas').toDataURL()
  a.download='everqube-flyer.png'
  a.click()
}
$('editor').oninput=update
$('unit').onchange=()=>{catalog();update()}
$('example').onclick=()=>{
  if(!confirm('Replace the current draft with sample details? Saved products are kept.'))return
  $('shopName').value='Orchard Gifts'
  $('phone').value=''
  $('note').value='Pickup at the shop'
  $('lines').replaceChildren()
  if(quote){
    $('buyer').value='Maple Café'
    $('tax').value=''
  }else{
    $('remove').click()
    $('headline').value='Fresh this weekend'
  }
  add({name:'Fruit basket',rate:val('unit')==='INR'?'450':'12',qty:'3'})
}
// Region controls the default experience. Changing a document currency never creates an order.
const india=new URLSearchParams(location.search).get('market')==='in'
$('portrait').src=india?'/look/in.webp':'/look/us.webp'
$('unit').value=india?'INR':'USD'
for(const link of document.querySelectorAll('a[href]')){
  if(['/sale-planner/','/app/'].includes(link.pathname)) link.search=india?'?market=in':'?market=us'
  if(india&&link.pathname==='/') link.pathname='/in/'
  if(india&&['/quotes/','/studio/'].includes(link.pathname)) link.search='?market=in'
}
let seed={}
try{
  const data=JSON.parse(sessionStorage.getItem('everqube.price'))
  if(quote&&data){
    sessionStorage.removeItem('everqube.price')
    if(location.hash==='#counter'&&[...$('unit').options].some(o=>o.value===data.unit)&&cents(data.rate)>0){
      $('unit').value=data.unit
      seed={rate:data.rate,qty:data.qty}
    }
  }
}catch{}
catalog()
add(seed)
})()

