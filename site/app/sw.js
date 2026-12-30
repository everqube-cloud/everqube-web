const prefix='everqube-seller-app-', version=prefix+'16';
const root=self.registration.scope;
const photos=Array.from({length:6},(_,i)=>new URL('shop-'+i+'.webp',root).href);
photos.push(...['us.webp','in.webp','manrope.woff2','seller.css'].map(name=>new URL('/look/'+name,root).href));
const assets=['./','manifest.webmanifest','icon192.png','icon512.png'].map(path=>new URL(path,root).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})));
 await Promise.allSettled(photos.map(photo=>cache.add(new Request(photo,{cache:'reload'}))));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 url.search='';url.hash='';
 if(event.request.method!=='GET'||(!assets.includes(url.href)&&!photos.includes(url.href)))return;
 event.respondWith((async()=>{
   const cached=await (await caches.open(version)).match(url.href);
   return cached||fetch(event.request);
 })());
});
