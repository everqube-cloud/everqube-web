const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('site/calc.js','utf8');
function run(id,x){
 const form={id,checkValidity:()=>true,addEventListener(){}},rows=[],nodes={picker:{},currency:{},answer:{},rows:{replaceChildren(){},append(el){rows.push(el.text)}}};
 if(id==='reorder'){delete nodes.picker;delete nodes.currency}
 const document={querySelector:()=>form,getElementById:id=>nodes[id],querySelectorAll:()=>[],createElement:()=>({append(t,n){this.text=n.textContent}})};
 vm.runInNewContext(src,{URLSearchParams,location:{search:''},navigator:{language:'en-US'},document,FormData:class{constructor(){return Object.entries(x)}}});
 return [nodes.answer.textContent,...rows].map(t=>t.replace(/\s+/g,' '));
}
assert.deepEqual(run('break-even',{fixed:.07,price:.03,cost:.02,qty:7}),['7','USD 0.01','USD 0.00']);
assert.equal(run('break-even',{fixed:100,price:10,cost:10,qty:7})[0],'Not feasible');
assert.deepEqual(run('discount',{price:1000,rate:15,cost:600,qty:100}),['USD 850.00','USD 150.00','USD 250.00','160']);
assert.equal(run('discount',{price:100,rate:100,cost:60,qty:10})[3],'Not feasible');
assert.deepEqual(run('reorder',{daily:.14,lead:100,buffer:0,stock:14}),['14','14','0','Reorder now']);
assert.equal(run('reorder',{daily:.141,lead:100,buffer:0,stock:16})[3],'Stock sufficient');
console.log('Six standalone calculator boundary cases passed');
