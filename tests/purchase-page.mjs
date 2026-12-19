import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const storage=new Map();
async function page(name,hash='',origin='https://everqube.com'){
 const els={};
 const document={getElementById:id=>els[id]??={hidden:true}};
 const location={origin,hash,search:'?mail=pending'};
 const history={replaceState:()=>{location.hash=''}};
 const sessionStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)};
 const script=readFileSync(new URL('../site/'+name+'/index.html',import.meta.url),'utf8').split('<script>')[1].split('</script>')[0];
 vm.runInNewContext(script,{document,location,history,sessionStorage,URLSearchParams,fetch:async()=>({status:403,ok:false})});
 await new Promise(r=>setImmediate(r));
 return {els,location}
}
await page('checkout');
const first=await page('purchase','#fake');
assert.equal(first.location.hash,'');
assert.equal(first.els.download.hidden,false);
assert.match(first.els.mail.textContent,/could not confirm/);
const second=await page('purchase');
await second.els.download.onclick();
assert.match(second.els.status.textContent,/expired/);
assert((await page('purchase','#fake','https://razorpay-test.everqube-web.pages.dev')).els.download.hidden);
console.log('Session recovery, pending email, invalid links, preview isolation passed');
