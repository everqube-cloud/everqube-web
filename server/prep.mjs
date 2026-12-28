const topics=new Set('java python js ts csharp cpp go linux aws dsa sql react spring salesforce git docker qa design'.split(' '));
const reply=(status,data={})=>Response.json(data,{status,headers:{'cache-control':'private, no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex'}});
const sheet='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\';style-src \'unsafe-inline\';base-uri \'none\'"><title>Prepared document</title><style>body{max-width:720px;margin:3em auto;padding:0 5%;font:16px/1.55 Arial,sans-serif;color:#172d3a;overflow-wrap:anywhere}p{white-space:pre-wrap}h3{color:#056a5b;border-bottom:1px solid #adc7c7}h2,h3,h4{break-after:avoid}svg{display:none}.trace{display:flex;gap:10px;flex-wrap:wrap}.sketch{padding:8px;background:#eff4ee;border:1px solid #bec9bf}.sketch+.sketch:before{content:"→ "}[data-layout=grad] h2{color:#116454;text-align:center;border-bottom:3px double #116454;padding-bottom:8px}[data-layout=grad] h3{color:#116454;font-family:Georgia,serif}[data-layout=engineer] h2{border-left:6px solid #5347d7;padding-left:12px;color:#342d90}[data-layout=engineer] h3{font:700 15px monospace;letter-spacing:1px;text-transform:uppercase;color:#342d90}[data-layout=lead]{font-family:Georgia,serif}[data-layout=lead] h2{color:#742f20;border-top:4px solid #9f563a;padding-top:12px}[data-layout=lead] h3{color:#742f20;border-color:#be917c}@media print{body{margin:0;padding:0;font-size:11pt}}</style><body>';
export async function onRequest({request,env}){
 const origin='https://everqube.com';
 // A separate reviewer must approve the gate and provision the paid-pass service.
 const enabled=new URL(request.url).origin===origin&&env.PREP_RELEASE==='approved-v1'&&!!env.PREP_CONTENT&&!!env.PREP_ACCESS;
 if(request.method==='GET')return reply(200,{enabled});
 if(request.method!=='POST')return reply(405);
 if(!enabled)return reply(503);
 if(request.headers.get('origin')!==origin||request.headers.get('content-type')!=='application/json')return reply(403);
 const auth=request.headers.get('authorization')||'';
 if(!/^Bearer [a-f0-9]{64}$/.test(auth))return reply(401);
 try{
  const {action,topic,number}=await request.json();
  if(!['resume','notes','question'].includes(action))return reply(400);
  if(action==='question'&&(!topics.has(topic)||!Number.isInteger(number)||number<1||number>100))return reply(400);
  // Private service binding checks live capture, disputes, refunds and expiry on each request.
  const verified=await env.PREP_ACCESS.fetch('https://prep.internal/verify',{method:'POST',redirect:'error',headers:{authorization:auth,'content-type':'application/json'},body:JSON.stringify({product:'prep-v1',action})});
  if(verified.status!==200)return reply(403);
  const g=await verified.json();
  if(g.product!=='prep-v1'||g.action!==action||g.mode!=='live'||g.captured!==true||g.refunded!==false||g.disputeClear!==true||g.active!==true||!Number.isSafeInteger(g.expiry)||g.expiry<=Date.now()/1000)return reply(403);
  if(action!=='question')return reply(200,{sheet});
  const row=await env.PREP_CONTENT.get('prep:v1:'+topic+':'+number,'json');
  if(row?.topic!==topic||row?.number!==number||!['kind','title','question','short','detail','follow'].every(k=>typeof row[k]==='string'))return reply(503);
  return reply(200,{row});
 }catch{return reply(503)}
}
