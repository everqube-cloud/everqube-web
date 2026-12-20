const assert=require('node:assert/strict'),quote=require('../site/tools/wholesale/quote.js');
const base={units:'50',offer:'350',fixed:'1000',cost:'250',fee:'0',target:'25'};
const calc=o=>quote({...base,...o});
assert.equal(calc().floor,36000n);
assert.equal(calc().minimum,80n);
assert.equal(calc().net,4000000000n);
assert(calc({units:'80'}).meets);
assert(!calc({units:'79'}).meets);
assert.equal(calc({offer:'250'}).minimum,null);
assert.equal(calc({cost:'350',target:'0',fixed:'0'}).minimum,1n);
for(const o of [{fee:'75'},{target:'-1'},{units:'1.5'},{cost:'1.234'},{offer:'0'}])assert.throws(()=>calc(o));
for(let i=1;i<=2500;i++){
 const data={units:String(i),cost:String(i%71),fee:String(i%12),target:String(i%45),fixed:String(i%713)};
 const {floor,minimum}=calc(data),total=BigInt(i*(i%71)+i%713)*10000n,share=BigInt(100-i%12-i%45);
 assert(floor*BigInt(i)*share>=total);
 assert((floor-1n)*BigInt(i)*share<total);
 assert(calc({...data,units:String(minimum)}).meets);
 if(minimum>1n)assert(!calc({...data,units:String(minimum-1n)}).meets);
}
console.log('Wholesale price and quantity bounds passed 2500 cases');
