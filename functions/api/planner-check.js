// Short-lived deployment check. Never returns order records or provider error bodies.
export async function onRequest({env,request}){
 const response=s=>new Response(s,{headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
 if(request.method!=='GET'||request.url!=='https://everqube.com/api/planner-check')return new Response(null,{status:404});
 const id=env.RAZORPAY_LIVE_KEY_ID,secret=env.RAZORPAY_LIVE_KEY_SECRET;
 if(!/^rzp_live_[a-zA-Z0-9]+$/.test(id)||!secret||secret.trim()!==secret)return response('Configuration incomplete');
 try{
 const {n}=await env.PLANNER_DB.prepare("SELECT COUNT(*) n FROM sqlite_schema WHERE name IN ('planner_orders','one_open_pass','planner_exports')").first();
 if(n!==3)return response('Storage incomplete');
 const k=new Request(request.url);
 const cache=caches.default;
 const hit=await cache.match(k);
 if(hit)return response(await hit.text());
 const result=await fetch('https://api.razorpay.com/v1/orders?count=1&from=1577836800&to=1577836801',{headers:{Authorization:'Basic '+btoa(id+':'+secret)},redirect:'error'});
 const ok=result.status===200&&Array.isArray((await result.json()).items);
 const status=ok?'Storage and gateway verified':'Gateway response '+result.status;
 await cache.put(k,new Response(status,{headers:{'Cache-Control':'public,max-age=600'}}));
 return response(status);
 }catch{return response('Check unavailable')}
}
