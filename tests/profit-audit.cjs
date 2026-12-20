const {parse,audit}=require('../site/profit-audit/engine.js');
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const dir='site/profit-audit/',html=fs.readFileSync(dir+'index.html','utf8');
const sample=fs.readFileSync(dir+'sample.csv','utf8').trim(),header='sku,price,cost,fee_percent\n';
const run=(s,g='25')=>audit(parse(header+s),g);
test('Sample equals download, correct order and weighted amounts',()=>{
 assert(html.includes('>'+sample+'</textarea>'));
 const r=audit(parse(sample),'25');assert.deepEqual([r.bad,r.low,r.loss,r.sales,r.net],[2,1,3250000000n,154200000000n,21200000000n]);
 assert.deepEqual(r.rows.slice(0,3).map(x=>x.sku),['Ceramic mug','Travel pouch','Gift box']);assert.equal(r.rows[0].minimum,52381n);
});
test('No units means one each, exact target is included',()=>{
 const r=run('A,20,13,10');assert(!r.weighted);assert.equal(r.rows[0].total,5000000n);assert.equal(r.low,0);
 assert.equal(run('A,20,13,10','25.01').low,1);
});
test('UTF-8 BOM, CRLF, alternate column order, commas and quotes',()=>{
 const x=parse('\uFEFFPRICE,SKU,COST,FEE_PERCENT\r\n20,"नमस्ते, ""A""",13,10');assert.equal(x[0].sku,'नमस्ते, "A"')
});
test('Reject duplicates, unsafe codes, malformed input and extra columns',()=>{
 for(const s of ['A,20,13,10\nA,30,11,3','@formula,1,1,0','bad,0,1,0','a,2,-1,0','a,1,1,100.01','x,1,1,','"a,1,1,1','a,1,1,1,junk','x,1,1.001,2'])assert.throws(()=>run(s));
 assert.throws(()=>parse('sku,price,cost,fee_percent,email\nA,1,0,1,x'));
 for(const u of [0,1.1,1000001])assert.throws(()=>parse('sku,price,cost,fee_percent,units\nA,1,0,1,'+u));
 for(const g of ['100','-1','NaN','25.555',''])assert.throws(()=>run('X,10,5,1',g))
});
test('Exact price for 10,000 cost and fee pairs meets target with no spare cent',()=>{
 for(let i=1;i<=10000;i++){
  const fee=i%75,row=run('X,10,'+(i/100).toFixed(2)+','+fee).rows[0],price=Number(row.minimum);
  assert(price*(75-fee)>=100*i&&(price-1)*(75-fee)<100*i)
 }
});
test('Impossible price and zero cost boundaries',()=>{
 assert.equal(run('X,10,1,75').rows[0].minimum,null);
 assert.equal(run('X,10,0,75').rows[0].minimum,1n);
 assert.equal(run('X,10,0,100').rows[0].minimum,null);
 assert.equal(run('X,10,0,100','0').bad,0)
});
test('1000 rows, exact high totals, byte cap and row cap',()=>{
 const rows=Array.from({length:1000},(_,i)=>i+',100000000,1,1,1000000').join('\n');
 const text='sku,price,cost,fee_percent,units\n'+rows;
 assert.equal(audit(parse(text),'1').sales,10n**23n);assert.throws(()=>parse(text+'\nextra,1,1,1,1'));assert.throws(()=>parse('a'.repeat(1000001)))
});
function mock(){
 const element=()=>({children:[],style:{},value:'',append(x){this.children.push(x)},replaceChildren(){this.children=[]},focus(){},click(){this.onclick()}});
 const nodes=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],element()]));
 const table=element(),events={};nodes.data.value=nodes.data.defaultValue=sample;nodes.goal.value='25';
 for(const k of ['labels','bar'])nodes[k].children=[element(),element(),element()];
 const document={getElementById:k=>nodes[k],querySelector:()=>table,createElement:element};
 const window={addEventListener:(k,f)=>events[k]=f,matchMedia:()=>({matches:false})};
 vm.runInNewContext(fs.readFileSync(dir+'audit.js','utf8'),{ProfitAudit:{parse,audit},document,window,TextDecoder});return {nodes,table,events}
}
test('Preview limits, text-only SKU, invalidation, reset and clear',()=>{
 const {nodes:n,table:t,events}=mock();assert.equal(n.loss.textContent,'3,250.00');assert.equal(t.children.length,3);
 n.data.value=header+'<b>name</b>,10,12,0';n.data.oninput();assert(n.preview.hidden);n.analyze.click();assert.equal(t.children[0].children[0].textContent,'<b>name</b>');
 n.goal.value='100';n.analyze.click();assert(n.preview.hidden);assert(n.notice.textContent);n.reset.click();assert.equal(n.net.textContent,'21,200.00');
 n.clear.click();assert.equal(n.data.value,'');assert.equal(t.children.length,0);assert.equal(n.loss.textContent,'');
 n.reset.click();events.pagehide();assert.equal(n.data.value,'')
});
test('File loading, bad UTF-8, oversize, stale asynchronous reads',async()=>{
 const {nodes:n}=mock();
 function send(content,size=50){n.file.files=[{name:'test.csv',size,arrayBuffer:async()=>content}];return n.file.onchange()}
 await send(new TextEncoder().encode(header+'a,20,13,10'));assert.equal(n.net.textContent,'5.00');
 await send(new Uint8Array([255]));assert(n.notice.textContent.includes('UTF-8'));assert(n.preview.hidden);
 await send(null,1000001);assert(n.notice.textContent.includes('1 MB'));
 const pending=send(new TextEncoder().encode(sample));n.clear.click();await pending;assert.equal(n.data.value,'');assert(n.preview.hidden)
});
test('Public example report matches every calculated sample row',()=>{
 const report=fs.readFileSync(dir+'example-report.csv','utf8').trim().split('\n').slice(1);
 const rows=audit(parse(sample),'25').rows;
 assert.equal(report.length,rows.length);
 rows.forEach((r,i)=>{
  assert.deepEqual(report[i].split(','),[r.sku,String(r.q),(Number(r.p)/100).toFixed(2),r.margin.toFixed(2),(Number(r.total)/1e6).toFixed(2),(Number(r.minimum)/100).toFixed(2),r.total<0n?'Loss':r.gap>0n?'Below target':'Meets target'])
 })
});
