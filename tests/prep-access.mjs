import assert from 'node:assert/strict'
import {onRequest} from '../server/prep.mjs'
const origin='https://everqube.com', token='Bearer '+'a'.repeat(64)
let reads=0, grant={}
const env={PREP_RELEASE:'approved-v1', PREP_CONTENT:{get:async key=>{
 reads++
 assert.equal(key,'prep:v1:java:100')
 return {number:100,topic:'java',kind:'demo',title:'test',question:'?',short:'a',detail:'b',follow:'c'}
}},PREP_ACCESS:{fetch:async(_,options)=>Response.json({product:'prep-v1',action:JSON.parse(options.body).action,mode:'live',captured:true,active:true,refunded:false,disputeClear:true,expiry:Math.floor(Date.now()/1000)+60,...grant})}}
async function run(status,action='question',auth=token,config=env,url=origin,number=100){
 const request=new Request(url+'/api/prep',{method:'POST',headers:{origin,authorization:auth,'Content-Type':'application/json'},body:JSON.stringify({action,topic:'java',number})})
 const r=await onRequest({request,env:config})
 assert.equal(r.status,status)
 assert.match(r.headers.get('cache-control'),/no-store/)
 const result=await r.json()
 if(status!==200)assert.deepEqual(result,{})
 return result
}
await run(503,'question',token,{})
await run(503,'question',token,env,'https://preview.example')
await run(401,'question','')
await run(400,'question',token,env,origin,101)
for(grant of [{active:false},{captured:false},{disputeClear:false},{disputeClear:null},{refunded:true},{expiry:1},{mode:'test'},{product:'seller'},{action:'wrong'}]){
 for(const type of ['notes','resume','question'])await run(403,type)
}
grant={}
for(const type of ['notes','resume'])assert.match((await run(200,type)).sheet,/doctype/)
assert.equal(reads,0)
assert.equal((await run(200)).row.number,100)
assert.equal(reads,1)
console.log('Pass restrictions and both document formats checked with isolated fixtures')
