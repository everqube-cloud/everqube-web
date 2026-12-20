const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync('site/sale-planner/'+p,'utf8');
const node=()=>({children:[],dataset:{},value:'',replaceChildren(){this.children=[]},append(...v){this.children.push(...v)},focus(){},setAttribute(){},querySelector(){return null}});
const els=Object.fromEntries([...read('index.html').matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],node()]));
const document={getElementById:k=>els[k],createElement:node};
const context={document,location:{search:'?market=in'},URLSearchParams,TextEncoder};
vm.runInNewContext(['engine.js','compare.js','planner.js'].map(read).join('\n')+'\nshowPriceList=(shop,items)=>{globalThis.publicList=items}',context);
const {source,names,choices,options,total,preview}=els;
assert.equal(source.value,read('india.csv').trim());
assert.equal(els.unit.value,'INR');
assert.equal(els.count.textContent,'1 / 3');
for(const [idx,value] of [[1,'1,275.00'],[2,'600.00'],[0,'1,950.00']]){
 choices.children[idx].onclick();
 assert.equal(total.textContent,value);
 assert.equal(options.hidden,idx!==0)
}
preview.onclick();assert(!context.publicList);
names.children[0].children[1].value='Amber jar';
preview.onclick();
assert.equal(JSON.stringify(context.publicList),'[["Amber jar","INR 450.00"]]');
source.value='sku,price,cost,fee_percent,minutes\n'+Array.from({length:4},(_,i)=>'Private'+i+',500,100,10,10').join('\n');
els.run.onclick();
assert.equal(names.children.length,3);assert.equal(els.report.dataset.bulk,'yes');
source.oninput();assert(els.report.hidden);
els.reset.onclick();assert.equal(els.unit.value,'INR');
for(const t of ['cod-profit','discount','selling-price','roas','break-even','reorder']){
 assert(fs.readFileSync('site/tools/'+t+'/index.html','utf8').includes('href="/sale-planner/?market=in"'))
}
console.log('India discount scenarios, public data isolation, bulk preview, reset and six links passed');
