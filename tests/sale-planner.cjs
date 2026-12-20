const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync('site/sale-planner/'+f,'utf8');
const engine=read('engine.js'),sample=read('sample.csv').trim();
const plan=vm.runInNewContext(engine+';SalePlanner.plan',{TextEncoder});
const header='sku,price,cost,fee_percent,minutes\n';
const run=(s,...a)=>plan(header+s,...(a.length?a:['0','20','15']));
for(let i=1;i<=10000;i++){
 const row=run('A,100,'+(i/100).toFixed(2)+',10,0')[0];
 const expected=(BigInt(i)*100n+74n)/75n;
 assert.equal(row.floor,expected);
 assert.equal(row.max,expected>10000n?null:10000n-expected)
}
for(const s of ['B,1,1,0,0\nB,2,1,0,0','A,10,-1,0,0','B,5,2,101,2','=cmd,3,1,4,5','A,12,2,1,0.5','A,0,1,1,1','B,1.003,0,0,0','"unclosed,10,0,0,1'])assert.throws(()=>run(s));
assert.equal(run('"A, red",10,1,85,0')[0].floor,null);
assert.equal(run('A,0.01,0,0,0')[0].status,'Zero price');
assert.equal(run('A,10,1,0,1','1','0','0')[0].floor,102n);
assert.equal(run('A,10,1,0,0\nB,100,75,0,0')[0].sku,'B');
const bulk=Array.from({length:1000},(_,i)=>i+',5,2,1,0').join('\n');
assert.equal(run(bulk).length,1000);assert.throws(()=>run(bulk+'\nX,5,2,1,0'));
const html=read('index.html');
assert(html.includes(sample));assert(!html.includes('/checkout/'));
const node=()=>({children:[],replaceChildren(){this.children=[]},append(t){this.children.push(t)},focus(){}});
const els=Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],node()]));
for(const [k,v] of Object.entries({source:sample,unit:'USD',discount:'20',margin:'15',rate:'18'}))els[k].value=els[k].defaultValue=v;
const document={getElementById:k=>els[k],createElement:node};
vm.runInNewContext(engine+'\n'+read('planner.js'),{document,TextEncoder});
const {source,rows,total,count,loss,reset,clear,file,report,error,unit,title}=els;
assert.equal(rows.children.length,5);assert.equal(total.textContent,'626.60');assert.equal(loss.textContent,'18.00');assert.equal(count.textContent,'2 / 5');
for(const currency of ['GBP','CAD','EUR','ZAR','USD']){
 unit.value=currency;unit.oninput();assert(report.hidden);els.run.onclick();assert(title.textContent.startsWith(currency));assert.equal(total.textContent,'626.60')
}
source.value=header+'Pin,10,9,10,0';els.run.onclick();
assert.match(els.tip.textContent,/Review 1 item before/);
reset.onclick();assert.match(els.tip.textContent,/Review 3 items before/);
async function testFiles(){
 file.files=[{size:500,text:async()=>sample.replace('Soy','Wax')}];
 await file.onchange();assert.equal(rows.children.length,3);assert.equal(rows.children[0].children[0].textContent,'Canvas tote');
 file.files=[{size:1000001}];await file.onchange();assert.match(error.textContent,/1 MB/);assert(report.hidden);
 let finish;
 file.files=[{size:10,text:()=>new Promise(r=>finish=r)}];
 const slow=file.onchange();clear.onclick();finish(sample);await slow;assert.equal(source.value,'');assert(report.hidden);
 reset.onclick();assert(!report.hidden);source.oninput();assert(report.hidden);
 console.log('Sale Planner passed 10,000 price cases, CSV limits, 5 currencies and simulated UI / file races')
}
testFiles().catch(e=>{console.error(e);process.exitCode=1})
