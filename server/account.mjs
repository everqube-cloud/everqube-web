import {handlePlanner} from './planner-handler.mjs';
const base='https://vmmgrxnnjcczbeywdwrl.supabase.co';
const apikey='sb_publishable_OQfRFXN49CXMQGqenOJGIg_1vgu-RUJ'; // publishable only, all database calls use the customer's JWT and RLS
const origin='https://everqube.com', callback=origin+'/api/account';
const headers={'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','X-Robots-Tag':'noindex'};
const reply=(status,data={})=>Response.json(data,{status,headers});
const cookie=(r,key,value,seconds)=>r.headers.append('Set-Cookie','__Host-eq-'+key+'='+value+'; Max-Age='+seconds+'; Secure; HttpOnly; SameSite=Lax; Path=/');
const redirect=path=>new Response(null,{status:303,headers:{...headers,Location:origin+path}});
const bytes=s=>new TextEncoder().encode(s);
const hash=s=>crypto.subtle.digest('SHA-256',bytes(s));
const hex=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');
async function api(path,token,body,method=body?'POST':'GET'){
 const h={apikey,'Content-Type':'application/json'};
 if(token)h.Authorization='Bearer '+token;
 if(path.startsWith('/rest/'))h.Prefer='resolution=merge-duplicates,return=representation';
 const r=await fetch(base+path,{method,headers:h,body:body?JSON.stringify(body):undefined,redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!r.ok)throw new Error(r.status===429?'limited':r.status===401?'auth':'provider');
 return r.status===204?null:r.json();
}
const prefs='/rest/v1/seller_preferences';
const verified=u=>u?.email_confirmed_at&&u.email&&!u.is_anonymous&&/^[0-9a-f-]{36}$/.test(u.id);
async function signIn(session,r){
 if(!verified(session.user)||!session.access_token||!(session.expires_in>0))throw Error('auth');
 cookie(r,'access',session.access_token,Math.min(3600,session.expires_in));
 cookie(r,'proof','',0);
 return r;
}
async function read(req){
 const reader=req.body?.getReader();if(!reader)return null;
 let size=0,s='';const decoder=new TextDecoder();
 while(true){
  const {done,value}=await reader.read();if(done)break;
  size+=value.length;if(size>100000){void reader.cancel();return null}
  s+=decoder.decode(value,{stream:true});
 }
 return JSON.parse(s+decoder.decode());
}
export async function account({request,env},release){
 const url=new URL(request.url),db=env.PLANNER_DB;
 if(url.origin!==origin||!db||env.SELLER_ACCOUNTS!=='v1')return reply(503);
 const get=k=>request.headers.get('cookie')?.split(/; */).find(v=>v.startsWith('__Host-eq-'+k+'='))?.split('=')[1];
 const token=get('access');
 const google=env.SELLER_GOOGLE==='on',mail=env.SELLER_EMAIL==='on';
 try{
  if(request.method==='GET'){
   const proof=get('proof'),code=url.searchParams.get('code');
   if(!proof||!code||code.length>512)return redirect('/account/?retry');
   const session=await api('/auth/v1/token?grant_type=pkce',null,{auth_code:code,code_verifier:proof});
   return await signIn(session,redirect('/account/'));
  }
  if(request.method!=='POST'||request.headers.get('Origin')!==origin||request.headers.get('Content-Type')!=='application/json')return reply(403);
  const b=await read(request).catch(()=>null);
  if(typeof b?.action!=='string')return reply(400);
  const action=b.action;
  if(action==='logout'){
   if(token)await api('/auth/v1/logout?scope=local',token,null,'POST').catch(()=>{});
   const r=reply(200);cookie(r,'access','',0);cookie(r,'proof','',0);return r;
  }
  if(['google','email','password'].includes(action)){
   if((action==='google'&&!google)||(action==='email'&&!mail))return reply(403);
   const slot=Math.floor(Date.now()/600000);
   const bucket=hex(await hash('login:'+slot+':'+request.headers.get('cf-connecting-ip')));
   const limit=await db.prepare('INSERT INTO pass_limits(bucket,hits,until_time) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 WHERE hits<10 RETURNING hits').bind(bucket,(slot+1)*600).first();
   if(!limit)return reply(429);
   if(limit.hits===1)await db.prepare('DELETE FROM pass_limits WHERE until_time<=?').bind(slot*600).run();
   if(action!=='google'&&(typeof b.email!=='string'||b.email.length>254||!/^\S+@\S+\.\S+$/.test(b.email)))return reply(400);
   if(action==='password'){
    if(typeof b.password!=='string'||!b.password||b.password.length>512)return reply(400);
    const session=await api('/auth/v1/token?grant_type=password',null,{email:b.email,password:b.password}).catch(()=>null);
    return session?await signIn(session,reply(200)):reply(401);
   }
   const proof=hex(crypto.getRandomValues(new Uint8Array(32)));
   const challenge=btoa(String.fromCharCode(...new Uint8Array(await hash(proof)))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
   const pkce={code_challenge:challenge,code_challenge_method:'s256'};
   const auth=base+'/auth/v1/authorize?'+new URLSearchParams({...pkce,provider:'google',redirect_to:callback});
   if(action==='email')await api('/auth/v1/otp?redirect_to='+encodeURIComponent(callback),null,{...pkce,email:b.email,create_user:true});
   const r=reply(200,action==='google'?{url:auth}:{});cookie(r,'proof',proof,900);return r;
  }
  if(!token)return action==='me'?reply(200,{mail,google}):reply(401);
  const user=await api('/auth/v1/user',token);
  if(!verified(user))return reply(401);
  const uid=user.id;
  const filter='?user_id=eq.'+uid;
  if(action==='save'){
   if(typeof b.name!=='string'||!b.name.trim()||b.name.length>48||!['INR','USD','CAD','GBP','EUR','ZAR'].includes(b.currency)||!Number.isInteger(b.margin)||b.margin<0||b.margin>99)return reply(400);
   const rows=await api(prefs,token,{user_id:uid,display_name:b.name.trim(),currency:b.currency,margin:b.margin});
   return reply(rows?.[0]?.user_id===uid?200:409);
  }
  if(action==='remove'){
   await api(prefs+filter,token,null,'DELETE');
   await db.prepare('DELETE FROM seller_pass_links WHERE owner=?').bind(uid).run();
   return reply(200);
  }
  const link=()=>db.prepare('SELECT p.account,p.order_id FROM seller_pass_links l JOIN pass_orders p ON p.order_id=l.order_id WHERE l.owner=?').bind(uid).first();
  if(action==='me'){
   const rows=await api(prefs+filter+'&select=display_name,currency,margin',token);
   const result={email:user.email,profile:rows[0],linked:!!await link()};
   if(uid===env.SELLER_ADMIN_UUID&&user.app_metadata?.provider==='google'){
    result.stats=await db.prepare("SELECT count(*) AS linked, count(CASE WHEN state='active' THEN 1 END) AS marked_active FROM seller_pass_links JOIN pass_orders USING(order_id)").first();
   }
   return reply(200,result);
  }
  if(action==='unlink'){
   await db.prepare('DELETE FROM seller_pass_links WHERE owner=?').bind(uid).run();
   return reply(200);
  }
  if(!['link','restore','export'].includes(action))return reply(400);
  const linking=action==='link';
  if(linking&&(typeof b.code!=='string'||!/^[a-f0-9]{64}$/.test(b.code)))return reply(400);
  const bound=linking?null:await link();
  if(!linking&&!bound)return reply(404);
  const payload=linking?{action:'restore',code:b.code}:action==='export'?{action,input:b.input}:{action};
  const internal=new Request(origin+'/api/planner',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','cf-connecting-ip':request.headers.get('cf-connecting-ip')||'unknown'},body:JSON.stringify(payload)});
  const checked=await handlePlanner({env,request:internal},release,bound);
  if(!linking||!checked.ok)return checked;
  const accountHash=hex(await hash('planner-v1:'+b.code));
  const row=await db.prepare("INSERT INTO seller_pass_links(owner,order_id) SELECT ?,order_id FROM pass_orders WHERE account=? AND state='active' AND payment IS NOT NULL ON CONFLICT DO NOTHING RETURNING order_id").bind(uid,accountHash).first();
  return reply(row?200:409);
 }catch(e){
  if(request.method==='GET')return redirect('/account/?retry');
  return reply(e.message==='limited'?429:e.message==='auth'?401:503);
 }
}
