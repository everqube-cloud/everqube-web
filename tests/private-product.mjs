import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deliverMarginAudit} from '../server/margin-audit.mjs';
const origin='https://everqube.com';
const request=new Request(origin+'/download',{method:'POST',headers:{Origin:origin}});
const grant={product:'margin-audit-v1',mode:'live',captured:true,refunded:false,revoked:false,
  orderMatched:true,sessionVerified:true,expiresAt:Date.now()+60000};
let reads=0, value=null;
const env={ENABLE_PAID_DELIVERY:'yes',EVERQUBE_PRODUCTS:{get:async key=>{
  assert.equal(key,'margin-audit/v1.0.zip.b64');reads++;return value;
}}};
const run=(patch={},config=env,req=request)=>deliverMarginAudit(req,config,async()=>({...grant,...patch}));
assert.equal((await deliverMarginAudit(request,env)).status,404);
assert.equal((await run({}, {...env,ENABLE_PAID_DELIVERY:'no'})).status,404);
assert.equal((await run({},env,new Request('https://razorpay-test.everqube-web.pages.dev/download',{method:'POST',headers:{Origin:origin}}))).status,404);
for(const patch of [{mode:'test'},{captured:false},{refunded:true},{revoked:true},{sessionVerified:false},
  {orderMatched:false},{expiresAt:0},{product:'other'}])assert.equal((await run(patch)).status,403);
assert.equal(reads,0);
assert.equal((await run()).status,503);
value='A'.repeat(5528);assert.equal((await run()).status,503);
if(process.argv[2]){
 const zip=readFileSync(process.argv[2]);value=zip.toString('base64');
 const response=await run();
 assert.equal(response.status,200);
 assert.match(response.headers.get('Cache-Control'),/no-store/);
 assert.deepEqual(Buffer.from(await response.arrayBuffer()),zip);
 console.log('Verified original archive delivery with a simulated authorizer');
}
console.log('Access and corruption tests passed');
