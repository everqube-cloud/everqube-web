const origin='https://everqube.com';
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const encoder=new TextEncoder();
const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
const send=(status,body={},extra={})=>Response.json(body,{status,headers:{...headers,...extra}});
export async function run({request,env},allowed){
 if(request.url!==origin+'/preprod/session'||request.method!=='POST'||request.headers.get('origin')!==origin||request.headers.get('content-type')!=='application/json')return send(403);
 if(Number(request.headers.get('content-length')||0)>512)return send(413);
 const input=await request.json().catch(()=>null);
 if(!input||typeof input.action!=='string')return send(400);
 const cookie=request.headers.get('cookie')?.match(/(?:^|; *)__Secure-eqpilot=([a-f0-9]{64})(?:;|$)/)?.[1];
 const token=cookie||hex(crypto.getRandomValues(new Uint8Array(32)));
 const fingerprint=hex(await crypto.subtle.digest('SHA-256',encoder.encode('eq-internal-v1:'+token)));
 const verified=cookie&&fingerprint===allowed;
 if(input.action==='connect')return send(200,{fingerprint,enabled:!!verified},cookie?{}:{'Set-Cookie':'__Secure-eqpilot='+token+'; Secure; HttpOnly; SameSite=Strict; Path=/preprod/; Max-Age=172800'});
 if(!verified)return send(403);
 return send(403);
}
