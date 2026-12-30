const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const root='https://example.org/app/';
async function verify(missing){
 const events={},map=new Map(),deleted=[];
 const add=async r=>{const path=new URL(r.url).pathname;if(missing&&path.endsWith('.webp'))throw Error('unavailable');map.set(r.url,fs.readFileSync('site'+path+(path.endsWith('/')?'index.html':'')))};
 const cache={add,addAll:rs=>Promise.all(rs.map(add)),match:url=>map.get(url)};
 const caches={open:async()=>cache,keys:async()=>['other','everqube-seller-app-1'],delete:async n=>deleted.push(n)};
 const self={registration:{scope:root},clients:{claim(){}},skipWaiting(){},addEventListener:(k,f)=>events[k]=f};
 vm.runInNewContext(fs.readFileSync('site/app/sw.js','utf8'),{caches,self,URL,Request,fetch:()=>{throw Error('offline')}});
 for(const action of ['install','activate'])await new Promise((resolve,reject)=>events[action]({waitUntil:p=>p.then(resolve,reject)}));
 assert.deepEqual(deleted,['everqube-seller-app-1']);
 let result;
 const read=async url=>{result=null;events.fetch({request:new Request(url),respondWith:p=>result=p});return await result};
 for(const file of ['../look/seller.css','../look/manrope.woff2','?src=test','icon192.png','icon512.png','manifest.webmanifest',...(missing?[]:['shop-0.webp','shop-5.webp','../look/in.webp','../look/us.webp'])])assert((await read(root+file)).length>0);
 for(const path of ['api/purchase','api/planner','pro/','purchase/','checkout/'])assert.equal(await read('https://example.org/'+path),null);
 assert.equal(await read(new Request(root,{method:'POST'})),null);
}
Promise.all([verify(true),verify(false)]).then(()=>console.log('Offline cache with and without photo, old cache cleanup and API exclusion passed'));
