// Short-lived deployment check. Never returns order records or provider error bodies.
export async function onRequest({env,request}){
 const response=s=>new Response(s,{headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
 if(request.method!=='GET'||request.url!=='https://everqube.com/api/planner-check')return new Response(null,{status:404});
 const id=env.RAZORPAY_LIVE_KEY_ID,secret=env.RAZORPAY_LIVE_KEY_SECRET;
 if(!/^rzp_live_[a-zA-Z0-9]+$/.test(id)||!secret||secret.trim()!==secret)return response('Configuration incomplete');
 let step='database'; try{
 const {n}=await env.PLANNER_DB.prepare('SELECT 3 AS n FROM (SELECT 1) LEFT JOIN planner_orders ON 0 LEFT JOIN planner_exports ON 0').first();
 if(n!==3)return response('Storage incomplete');
 step='cache';
 const k=new Request(request.url);
 const cache=caches.default;
 const hit=await cache.match(k);
 if(hit)return response(await hit.text());
 step='encoding'; const auth=btoa(id+':'+secret);step='gateway';
 const result=await fetch('https://api.razorpay.com/v1/orders?count=1&skip=0',{headers:{Authorization:'Basic '+auth},redirect:'manual'});
 step='format';
 const ok=result.status===200&&Array.isArray((await result.json()).items);
 const status=ok?'Storage and gateway verified':'Gateway response '+result.status;
 await cache.put(k,new Response(status,{headers:{'Cache-Control':'public,max-age=600'}})).catch(()=>{});
 return response(status);
 }catch(e){return response('Check unavailable '+step+' '+(e.name==='TypeError'?'transport':'other'))}
}
