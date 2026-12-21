import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import vm from 'node:vm';
import {render} from '../server/pro-report.mjs';
const read=p=>readFileSync('site/'+p,'utf8');
const ctx={TextEncoder,el:id=>({value:({source:read('sale-planner/sample.csv'),unit:'USD',discount:'20',rate:'18',margin:'15'})[id]})};
vm.runInNewContext(read('sale-planner/engine.js')+'\n'+read('pro/report.js'),ctx);
const {input,names}=ctx.prepareReport(),table=render(input);
for(const row of table.slice(1))row[0]=names[Number(row[0])];
const sample=ctx.serialize(table);
assert.equal(table.length,6);
assert.equal(table.filter(row=>row.at(-1)==='Meets target').length,2);
assert.equal(table.find(row=>row[0]==='Canvas tote')[9],'-18.00');
assert.equal(table.find(row=>row[0]==='Soy candle')[8],'13.87');
if(process.argv.includes('--generate'))writeFileSync('site/pricing/sample-report.csv',sample);
assert.equal(read('pricing/sample-report.csv').replaceAll('\r\n','\n'),sample.replaceAll('\r\n','\n'));
for(const page of ['index.html','sale-planner/index.html','pricing/index.html'])assert(read(page).includes('/pricing/sample-report.csv'));
for(const market of ['sale','india']){
 const fields={topic:{},note:{},compose:{},copy:{},feedback:{}};
 const context={document:{querySelector:id=>fields[id.slice(1)]},location:{search:'?topic='+market}};
 vm.runInNewContext(read('contact/index.html').split('<script>')[1].split('</script>')[0],context);
 assert.equal(fields.topic.value,'Sale Planner launch request');
 assert.match(fields.note.value,market==='sale'?/international/:/India/);
 assert.equal(context.location.href,undefined);
}
console.log('Commercial preview matches Pro output. Both regional notification drafts require user action.');
