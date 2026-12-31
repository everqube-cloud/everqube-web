const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = f => fs.readFileSync('site/prepare/'+f,'utf8');
const {bank,catalog,roles,icons} = vm.runInNewContext(read('bank.js')+'\n'+read('prep.js').split('const esc=')[0].replace(/^const main=.*$/m,'')+'\n;({bank,catalog,roles,icons})');
assert.equal(catalog.length,icons.length);
assert.equal(new Set(catalog.map(t=>t[0])).size,catalog.length);
const unique = new Set();
for(const [id,,, ...subjects] of catalog){
 assert.equal(subjects.length,3);
 assert.equal(bank[id].length,3);
 for (const set of bank[id]){
  assert.equal(set.length,4);assert.equal(set[0].length,2);
  for(const q of set.slice(1)){
   assert.equal(q.length,5);assert(q.every(s=>s.trim()));
   assert.equal(new Set(q.slice(1,4)).size,3);
   assert(!unique.has(q[0]),q[0]); unique.add(q[0]);
  }
 }
}
for(const [,track] of roles){
 assert.equal(new Set(track).size,4);assert(track.every(id=>bank[id]));
}
console.log(catalog.length+' topics, '+unique.size+' distinct questions, '+roles.length+' mock combinations');
