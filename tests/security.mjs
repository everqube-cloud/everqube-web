import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import vm from 'node:vm';
const read=p=>readFileSync('site/'+p,'utf8');
assert.match(read('_headers'),/frame-ancestors 'none'/);
for(const page of ['app','pro','checkout','purchase','contact','seller-ai']){
 const html=read(page+'/index.html');
 const policy=html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
 const src=policy.match(/script-src ([^;]+)/)[1];
 assert(!src.includes('unsafe'));
 assert.equal(src.includes('checkout.razorpay.com'),['pro','checkout'].includes(page));
 for(const [,body] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)){
  assert(src.includes("'sha256-"+createHash('sha256').update(body).digest('base64')+"'"),page+' script hash needs updating');
 }
}
const app=read('app/index.html');
let now=0,locks=0;
const ctx={secret:true,Date:{now:()=>now},lock:()=>locks++};
vm.runInNewContext(app.slice(app.indexOf('let lastActivity='),app.indexOf('for(const kind of')),ctx);
now=240000;ctx.checkIdle({});now+=299999;ctx.checkIdle();assert.equal(locks,0);
now++;ctx.checkIdle({});assert.equal(locks,1);
console.log('Sensitive page script policies, framing and dashboard idle lock passed');
