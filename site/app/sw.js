const prefix='everqube-seller-app-', version=prefix+'11';
const root=self.registration.scope;
const photo=new URL('studio.webp',root).href;
const assets=['./','manifest.webmanifest','icon192.png','icon512.png'].map(path=>new URL(path,root).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})));
 try{await cache.add(new Request(photo,{cache:'reload'}))}catch{}
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 url.search='';
 if(event.request.method!=='GET'||(!assets.includes(url.href)&&url.href!==photo))return;
 event.respondWith((async()=>{
   const cached=await (await caches.open(version)).match(url.href);
   return cached||fetch(event.request);
 })());
});
